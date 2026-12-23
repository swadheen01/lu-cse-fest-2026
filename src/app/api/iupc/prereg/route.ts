import { loadSiteContent } from '@/lib/content/store';
import { getPrereg, sheetsConfigured } from '@/lib/sheets';
import { teamKey } from '@/lib/data';

/**
 * POST /api/iupc/prereg — IUPC final registration form loads a team's pre-registration.
 * Body: { team, university, email } — email must be the team leader's (Member 1) email.
 * Only while final registration is open; rate-limited per IP.
 */
export const dynamic = 'force-dynamic';

const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 15;
}
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) return Response.json({ error: 'Too many tries. Please wait a few minutes.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const team = clip(body.team, 120);
  const university = clip(body.university, 160);
  const email = clip(body.email, 120);
  if (!team || !university || !email) return Response.json({ error: 'Enter team name, university and team leader email.' }, { status: 400 });

  const content = await loadSiteContent();
  const iupc = content.segments.find((s) => s.slug === 'iupc');
  if (content.iupc.activePhase !== 'registration' || iupc?.registrationStatus !== 'open') {
    return Response.json({ error: 'Final registration is not open.' }, { status: 403 });
  }
  const sel = content.iupc.selected;
  if (sel.published && sel.rows.length && !sel.rows.some((r) => teamKey(r.team, r.university) === teamKey(team, university))) {
    return Response.json({ found: false, error: 'This team is not on the selected team list.' }, { status: 403 });
  }
  if (!sheetsConfigured()) return Response.json({ error: 'Not available right now.' }, { status: 503 });

  try {
    const found = await getPrereg(team, university, email);
    if (!found) {
      return Response.json(
        { found: false, error: 'No pre-registration matches this team name, university and team leader email. Use exactly what you gave in pre-registration. Still not found? Contact the organisers.' },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return Response.json({ found: true, team: found.team, bkash: found.bkash, bkashFull: found.bkashFull }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[iupc/prereg]', err);
    return Response.json({ error: 'Could not load your pre-registration right now. Please try again in a minute.' }, { status: 502 });
  }
}
