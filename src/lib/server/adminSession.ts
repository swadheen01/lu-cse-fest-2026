import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Server-side admin session (single committee account).
 *
 * Login is checked here on the server, which then sets a signed, HttpOnly
 * cookie. /api/admin/* write routes accept that cookie, so a signed-in admin
 * can publish without typing an API key. The cookie is signed with the
 * ADMIN_API_KEY Worker secret, so nobody can forge it.
 */

const ADMIN_EMAIL = 'admin@lucsefest.com';
// SHA-256 of `lu-cse-fest::<password>` — the password itself is kept by the committee.
const ADMIN_PASSWORD_HASH = '348793ead2d300dec5b3edc7e7c134435fe2e28d64f0a08f32b99c4ec53f629b';

export const ADMIN_COOKIE = 'lu_admin';
export const ADMIN_SESSION_SECONDS = 8 * 60 * 60;

export const ADMIN_PROFILE = {
  id: 'demo-admin',
  name: 'LUCC Admin',
  email: ADMIN_EMAIL,
  role: 'super_admin' as const,
  committee: 'Executive Committee',
  createdAt: '2026-12-01T00:00:00.000Z',
};

function secret(): string | null {
  const key = process.env.ADMIN_API_KEY;
  if (key) return key;
  return process.env.NODE_ENV === 'development' ? 'dev-only-admin-secret' : null;
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkAdminLogin(emailRaw: string, password: string): boolean {
  const email = emailRaw.trim().toLowerCase();
  const hash = createHash('sha256').update(`lu-cse-fest::${password}`).digest('hex');
  return safeEqual(email, ADMIN_EMAIL) && safeEqual(hash, ADMIN_PASSWORD_HASH);
}

function sign(payload: string, key: string) {
  return createHmac('sha256', key).update(payload).digest('base64url');
}

/** Returns the cookie value for a new session, or null if no signing secret is configured. */
export function createAdminToken(): string | null {
  const key = secret();
  if (!key) return null;
  const payload = Buffer.from(JSON.stringify({ e: ADMIN_EMAIL, x: Date.now() + ADMIN_SESSION_SECONDS * 1000 })).toString('base64url');
  return `${payload}.${sign(payload, key)}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  const key = secret();
  if (!key || !token) return false;
  const [payload, mac] = token.split('.');
  if (!payload || !mac || !safeEqual(mac, sign(payload, key))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { e?: string; x?: number };
    return data.e === ADMIN_EMAIL && typeof data.x === 'number' && data.x > Date.now();
  } catch {
    return false;
  }
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie') ?? '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

export function sessionCookie(value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === 'development' ? '' : '; Secure';
  return `${ADMIN_COOKIE}=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}
