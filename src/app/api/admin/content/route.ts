import { timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { loadSiteContent, writeSiteContent } from '@/lib/content/store';
import { CONTENT_TAG } from '@/lib/sheets';

/**
 * Admin content API.
 *  GET  → current site content (public data, no auth)
 *  PUT  → replace site content (requires `x-admin-key` header)
 *
 * Auth: set ADMIN_API_KEY in the server environment (.env.local).
 * If it is unset, writes are allowed ONLY under `next dev` for convenience,
 * and refused in production. Replace with Supabase Auth + RLS later.
 */

export const dynamic = 'force-dynamic';

function authorize(request: Request): { ok: true } | { ok: false; status: number; error: string } {
  const configured = process.env.ADMIN_API_KEY;
  if (!configured) {
    if (process.env.NODE_ENV === 'development') return { ok: true };
    return { ok: false, status: 503, error: 'ADMIN_API_KEY is not configured on the server.' };
  }
  const provided = request.headers.get('x-admin-key') ?? '';
  const a = Buffer.from(provided);
  const b = Buffer.from(configured);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: 'Invalid admin key.' };
  }
  return { ok: true };
}

export async function GET() {
  const content = await loadSiteContent();
  return Response.json(content, { headers: { 'Cache-Control': 'no-store' } });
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
