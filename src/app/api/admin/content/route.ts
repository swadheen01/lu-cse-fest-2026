import { timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { loadSiteContent, writeSiteContent } from '@/lib/content/store';
import { CONTENT_TAG } from '@/lib/sheets';
import { publicContent } from '@/lib/data';
import { ADMIN_COOKIE, readCookie, verifyAdminToken } from '@/lib/server/adminSession';

/**
 * Admin content API.
 *  GET  → current site content (no auth; an unpublished IUPC slot list only for the admin)
 *  PUT  → replace site content (signed-in admin cookie, or `x-admin-key` header)
 *
 * Auth: the admin login (/api/admin/login) sets a signed HttpOnly cookie.
 * ADMIN_API_KEY (Worker secret / .env.local) signs that cookie and also works
 * directly as an `x-admin-key` header for scripts.
 * If it is unset, writes are allowed ONLY under `next dev` for convenience,
 * and refused in production. Replace with Supabase Auth + RLS later.
 */

export const dynamic = 'force-dynamic';

function authorize(request: Request): { ok: true } | { ok: false; status: number; error: string } {
  if (verifyAdminToken(readCookie(request, ADMIN_COOKIE))) return { ok: true };
  const configured = process.env.ADMIN_API_KEY;
  if (!configured) {
    if (process.env.NODE_ENV === 'development') return { ok: true };
    return { ok: false, status: 503, error: 'ADMIN_API_KEY is not configured on the server.' };
  }
  const provided = request.headers.get('x-admin-key') ?? '';
  if (!provided) return { ok: false, status: 401, error: 'Session expired — sign out and sign in again.' };
  const a = Buffer.from(provided);
  const b = Buffer.from(configured);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: 'Invalid admin key.' };
  }
  return { ok: true };
}

export async function GET(request: Request) {
  const content = await loadSiteContent();
  // Unpublished IUPC slot list only for the signed-in admin
  return Response.json(authorize(request).ok ? content : publicContent(content), { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(request: Request) {
  const auth = authorize(request);
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > 512_000) return Response.json({ error: 'Payload too large.' }, { status: 413 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  try {
    const saved = await writeSiteContent(body);
    // Drop the cached content and re-render every page on its next visit
    revalidateTag(CONTENT_TAG, { expire: 0 });
    revalidatePath('/', 'layout');
    return Response.json(saved);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return Response.json({ error: `Could not save content: ${message}` }, { status: 500 });
  }
}
