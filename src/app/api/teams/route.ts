import { getSiteContent } from '@/lib/content/store';
import { listTeams, sheetsConfigured } from '@/lib/sheets';

/**
 * GET /api/teams?segment=iupc — public registered-team list from the Google Sheet.
 * Returns nothing unless the admin has switched on "Publish registered team list"
 * for that segment (Admin → Site Content → Segments).
 * Only Team ID / Team Name / Institution / Status / Submitted At are exposed.
 */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('segment') ?? '';
  const content = await getSiteContent();
  const segment = content.segments.find((s) => s.slug === slug);
  if (!segment) return Response.json({ error: 'Unknown segment.' }, { status: 400 });

  if (!segment.showTeams) {
    return Response.json({ hidden: true, teams: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }
  if (!sheetsConfigured()) {
    return Response.json({ configured: false, teams: [] });
  }
  try {
    const teams = await listTeams(slug);
    return Response.json({ configured: true, teams }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[teams] sheets error:', err);
    return Response.json({ configured: true, teams: [], error: 'Could not load teams right now.' }, { status: 502 });
  }
}
