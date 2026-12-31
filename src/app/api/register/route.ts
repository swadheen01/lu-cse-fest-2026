import { loadSiteContent } from '@/lib/content/store';
import { revalidateTag } from 'next/cache';
import { appendRegistration, sheetsConfigured, teamsTag } from '@/lib/sheets';
import { NO_INSTITUTION_SLUGS, teamKey } from '@/lib/data';

/**
 * POST /api/register — receives a registration from any segment form and
 * appends it as a row in the segment's tab of the Google Sheet.
 * Body: { record: {...}, fields?: { "Column": "value" }, website?: "" (honeypot) }
 */
export const dynamic = 'force-dynamic';

// Best-effort per-instance rate limit (10 submissions / 10 min / IP)
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

const SKIP_KEYS = new Set(['id', 'slug', 'segment', 'teamName', 'university', 'status', 'entryFee', 'regDeadline', 'contestDate', 'submittedAt']);
const label = (k: string) => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
const clip = (v: unknown, n = 300) => (v === null || v === undefined ? '' : String(v).slice(0, n));

/** Flatten nested form records into readable sheet columns (e.g. "Contestants 2 Email"). */
function flatten(value: unknown, prefix: string, out: Record<string, string>) {
  if (Object.keys(out).length > 120) return;
  if (Array.isArray(value)) {
    value.slice(0, 10).forEach((v, i) => flatten(v, `${prefix} ${i + 1}`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (!prefix && SKIP_KEYS.has(k)) continue;
      flatten(v, prefix ? `${prefix} ${label(k)}` : label(k), out);
    }
  } else if (prefix) {
    out[prefix.slice(0, 80)] = clip(value);
  }
}

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > 64_000) {
    return Response.json({ ok: false, error: 'Submission too large.' }, { status: 413 });
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: 'Too many submissions. Please try again in a few minutes.' }, { status: 429 });
  }

  let body: { record?: Record<string, unknown>; fields?: Record<string, unknown>; website?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // honeypot: silently ignore bots

  // Team IDs are not used any more — drop any id the browser sends
  const { id: _ignoredId, ...record } = body.record ?? {};
  void _ignoredId;
  const slug = clip(record.slug, 60);
  const teamName = clip(record.teamName, 120).trim();
  const institution = clip(record.university ?? record.institution, 160).trim();

  const content = await loadSiteContent();
  const segment = content.segments.find((s) => s.slug === slug);
  if (!segment) return Response.json({ ok: false, error: 'Unknown segment.' }, { status: 400 });
  if (segment.registrationMode !== 'online' || segment.registrationStatus !== 'open') {
    return Response.json({ ok: false, error: `Online registration for ${segment.shortTitle} is not open.` }, { status: 403 });
  }
  // IUPC has two phases: pre-registration (sheet "iupc") and final registration (own sheet "iupc-final")
  const iupcFinal = slug === 'iupc' && record.phase === 'final';
  if (iupcFinal && content.iupc.activePhase !== 'registration') {
    return Response.json({ ok: false, error: 'IUPC final registration has not started yet.' }, { status: 403 });
  }
  if (slug === 'iupc' && !iupcFinal && content.iupc.activePhase !== 'prereg') {
    return Response.json({ ok: false, error: 'IUPC pre-registration is closed.' }, { status: 403 });
  }
  // FIFA, eFootball and Free Fire forms ask no institution
  const noInstitution = NO_INSTITUTION_SLUGS.includes(slug);
  if (!teamName || (!institution && !noInstitution)) {
    return Response.json({ ok: false, error: 'Missing team name or institution.' }, { status: 400 });
  }
  // Once the selected team list is published, only those teams can do final registration
  const sel = content.iupc.selected;
  if (iupcFinal && sel.published && sel.rows.length && !sel.rows.some((r) => teamKey(r.team, r.university) === teamKey(teamName, institution))) {
    return Response.json({ ok: false, error: `"${teamName}" from ${institution} is not on the selected team list. Pick your listed team name in step 1 (a new team name goes in "Team Name (edit if needed)"), or contact the organisers.` }, { status: 403 });
  }

  // Status is decided by the server, never by the browser
  const hasPayment = !!(record.payment && typeof record.payment === 'object' && (record.payment as Record<string, unknown>).trxId);
  const status = iupcFinal ? 'Payment Pending' : slug === 'iupc' ? 'Pre-Registered' : hasPayment ? 'Payment Pending' : 'Registered';
  const sheet = iupcFinal ? 'iupc-final' : slug;

  const extra: Record<string, string> = {};
  if (body.fields && typeof body.fields === 'object') {
    for (const [k, v] of Object.entries(body.fields).slice(0, 120)) extra[clip(k, 80)] = clip(v);
  } else {
    flatten(record, '', extra);
  }
  // Segment payments use the column names Admin → Payments reads, plus the number they paid to
  if (hasPayment && slug !== 'iupc') {
    const pay = record.payment as Record<string, unknown>;
    delete extra['Payment Sender'];
    delete extra['Payment Trx Id'];
    extra['Payment Method'] = extra['Payment Method'] || clip(pay.method, 20) || 'bKash';
    extra['Sender Number'] = extra['Sender Number'] || clip(pay.sender, 30);
    extra['Transaction ID'] = (extra['Transaction ID'] || clip(pay.trxId, 40)).toUpperCase();
    extra['Paid To'] = segment.paymentNumber;
  }

  const row: Record<string, string> = {
    'Submitted At': new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' }),
    'Status': status,
    'Team Name': teamName,
    'Institution': institution,
    'Fee': clip(record.entryFee, 80),
    ...extra,
  };
  // IUPC final: the team may rename itself; Team Name stays the listed name (payments and bKash numbers match on it)
  const newTeamName = iupcFinal ? clip(record.newTeamName, 60).trim() : '';
  if (newTeamName && newTeamName !== teamName) row['New Team Name'] = newTeamName;

  if (!sheetsConfigured()) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[register] Google Sheets not configured — submission NOT stored:', row);
      return Response.json({ ok: true, status, stored: 'none (dev mode, sheets not configured)' });
    }
    return Response.json({ ok: false, error: 'Registration storage is not configured. Please contact the organisers.' }, { status: 503 });
  }

  try {
    const result = await appendRegistration(sheet, row);
    if (!result.ok) {
      if (result.error === 'duplicate') {
        return Response.json({ ok: false, error: `"${teamName}"${institution ? ` from ${institution}` : ''} is already registered for ${iupcFinal ? 'IUPC final registration' : segment.shortTitle}.` }, { status: 409 });
      }
      console.error('[register] sheets error:', result.error);
      return Response.json({ ok: false, error: 'Could not save your registration. Please try again.' }, { status: 502 });
    }
  } catch (err) {
    console.error('[register] sheets request failed:', err);
    return Response.json({ ok: false, error: 'Could not reach the registration server. Please try again.' }, { status: 502 });
  }

  // New team shows up in the public list on the next request
  revalidateTag(teamsTag(sheet), { expire: 0 });
  return Response.json({ ok: true, status });
}
