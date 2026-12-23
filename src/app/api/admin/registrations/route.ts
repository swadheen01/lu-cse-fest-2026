import { ADMIN_COOKIE, readCookie, verifyAdminToken } from '@/lib/server/adminSession';
import { loadSiteContent } from '@/lib/content/store';
import { revalidateTag } from 'next/cache';
import { listRows, setRowStatus, sheetsConfigured, teamsTag } from '@/lib/sheets';

/**
 * Admin only — real registrations from the Google Sheets (Admin → Teams / Payments).
 * GET  → rows of every segment sheet + "iupc-final" + bKash assignments.
 * POST { sheet, row, team, institution, status } → writes the Status cell in the sheet.
 */
export const dynamic = 'force-dynamic';

const STATUSES = ['Pre-Registered', 'Shortlisted', 'Registered', 'Payment Pending', 'Confirmed', 'Rejected'];
const unauthorized = () => Response.json({ error: 'Session expired — sign out and sign in again.' }, { status: 401 });
const errMsg = (err: unknown) =>
  err instanceof Error && err.message === 'script_out_of_date'
    ? 'Apps Script is out of date — paste the latest Code.gs and deploy a new version.'
    : err instanceof Error ? err.message : 'Google Sheets error.';

export async function GET(request: Request) {
  if (!verifyAdminToken(readCookie(request, ADMIN_COOKIE))) return unauthorized();
  if (!sheetsConfigured()) return Response.json({ error: 'Google Sheets is not configured on this server.' }, { status: 503 });
  const content = await loadSiteContent();
  const sheets = [...content.segments.map((s) => s.slug), 'iupc-final'];
  try {
    const data = await listRows(sheets);
    return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return Response.json({ error: errMsg(err) }, { status: 502 });
  }
}

export async function POST(request: Request) {
  if (!verifyAdminToken(readCookie(request, ADMIN_COOKIE))) return unauthorized();
  if (!sheetsConfigured()) return Response.json({ error: 'Google Sheets is not configured on this server.' }, { status: 503 });
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const str = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');
  const sheet = str(b.sheet, 60).replace(/[^a-z0-9-]/gi, '');
  const status = str(b.status, 40);
  if (!sheet || !STATUSES.includes(status)) return Response.json({ error: 'Bad request.' }, { status: 400 });
  try {
    await setRowStatus({ sheet, row: Number(b.row) || 0, team: str(b.team, 160), institution: str(b.institution, 200), status });
    revalidateTag(teamsTag(sheet), { expire: 0 }); // public lists (e.g. Paid on /iupc) update at once
    return Response.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error && err.message === 'not_found' ? 'Row not found — the sheet changed. Refresh and try again.' : errMsg(err);
    return Response.json({ error: msg }, { status: 502 });
  }
}
