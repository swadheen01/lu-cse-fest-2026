import { ADMIN_COOKIE, readCookie, verifyAdminToken } from '@/lib/server/adminSession';
import { segmentSheetUrl, sheetsConfigured } from '@/lib/sheets';

/**
 * GET /api/admin/sheet-url?segment=<slug> — signed-in admin only.
 * Returns the link to that segment's own Google Sheet (created on first use by Code.gs).
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!verifyAdminToken(readCookie(request, ADMIN_COOKIE))) {
    return Response.json({ error: 'Session expired — sign out and sign in again.' }, { status: 401 });
  }
  const segment = (new URL(request.url).searchParams.get('segment') ?? '').replace(/[^a-z0-9-]/gi, '').slice(0, 60);
  if (!segment) return Response.json({ error: 'Missing segment.' }, { status: 400 });
  if (!sheetsConfigured()) return Response.json({ error: 'Google Sheets is not configured.' }, { status: 503 });
  try {
    const url = await segmentSheetUrl(segment);
    return Response.json({ url }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Could not open the sheet.' }, { status: 502 });
  }
}
