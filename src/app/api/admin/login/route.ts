import { ADMIN_PROFILE, ADMIN_SESSION_SECONDS, checkAdminLogin, createAdminToken, sessionCookie } from '@/lib/server/adminSession';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const email = typeof body.email === 'string' ? body.email.slice(0, 200) : '';
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';

  if (!checkAdminLogin(email, password)) {
    // Slow down password guessing
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: 'Incorrect email or password.' }, { status: 401 });
  }
  const token = createAdminToken();
  if (!token) return Response.json({ error: 'Admin login is not configured on the server.' }, { status: 503 });

  return Response.json(
    { user: ADMIN_PROFILE },
    { headers: { 'Set-Cookie': sessionCookie(token, ADMIN_SESSION_SECONDS), 'Cache-Control': 'no-store' } },
  );
}
