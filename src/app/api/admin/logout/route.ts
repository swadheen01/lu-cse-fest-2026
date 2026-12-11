import { sessionCookie } from '@/lib/server/adminSession';

export const dynamic = 'force-dynamic';

export async function POST() {
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': sessionCookie('', 0) } });
}
