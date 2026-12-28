import { getSiteContent } from '@/lib/content/store';
import { listTeams, sheetsConfigured } from '@/lib/sheets';
import { teamKey } from '@/lib/data';

/**
 * GET /api/iupc/payments — payment state of the published selected IUPC teams.
 * Reads only Team Name / Institution / Status of the "iupc-final" sheet (cached 30 min,
 * refreshed on each final registration and admin status change).
 * Returns { payments: { "<team|university>": "paid" | "pending" } } — every other selected team is unpaid.
 */
export async function GET() {
  const content = await getSiteContent();
  const sel = content.iupc.selected;
  if (!sel.published || !sel.rows.length) return Response.json({ payments: {} });
  if (!sheetsConfigured()) return Response.json({ payments: {} });
  try {
    const wanted = new Set(sel.rows.map((r) => teamKey(r.team, r.university)));
    const payments: Record<string, 'paid' | 'pending'> = {};
    for (const t of await listTeams('iupc-final')) {
      const key = teamKey(t.teamName, t.institution);
      if (!wanted.has(key)) continue;
      const s = t.status.toLowerCase();
      if (/confirm|verified|paid/.test(s)) payments[key] = 'paid';
      else if (/pending/.test(s) && payments[key] !== 'paid') payments[key] = 'pending';
    }
    return Response.json({ payments }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[iupc/payments]', err);
    return Response.json({ payments: {}, error: 'Could not load payment status right now.' }, { status: 502 });
  }
}
