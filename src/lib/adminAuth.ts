'use client';

/**
 * ── TEMPORARY client-side admin auth ─────────────────────────────────────────
 * This is a front-end stand-in so the Admin UI can be built and demoed before
 * the backend exists. It stores accounts in localStorage and is NOT secure.
 *
 * When the backend lands (Supabase per CLAUDE.md §8), replace the bodies of
 * `registerAdmin`, `loginAdmin`, `logoutAdmin` and `getAdminSession` with
 * Supabase Auth calls, and protect /admin routes server-side with `proxy.ts`.
 * The function signatures are designed so pages don't need to change.
 */

import { useSyncExternalStore } from 'react';

export type AdminRole = 'super_admin' | 'executive' | 'volunteer_lead';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  committee?: string;
  createdAt: string;
}

interface StoredAdmin extends AdminUser {
  passwordHash: string;
}

export interface AdminSession {
  user: AdminUser;
  expiresAt: number;
}

const ACCOUNTS_KEY = 'lu-admin-accounts';
const SESSION_KEY = 'lu-admin-session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const SESSION_EVENT = 'lu-admin-session-change';

/** Invite code required to create an admin account (placeholder until backend). */
export const ADMIN_INVITE_CODE = 'LUCC-ADMIN-2027';

/** Built-in committee account. Only the password hash ships in the bundle —
 *  the password itself is kept by the committee, never shown on the site. */
const DEFAULT_ADMIN = {
  email: 'admin@lucsefest.com',
  passwordHash: '348793ead2d300dec5b3edc7e7c134435fe2e28d64f0a08f32b99c4ec53f629b',
};

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  executive: 'Executive Committee',
  volunteer_lead: 'Volunteer Lead',
};

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`lu-cse-fest::${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readAccounts(): StoredAdmin[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]') as StoredAdmin[];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAdmin[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

async function ensureDemoAccount() {
  const accounts = readAccounts();
  if (accounts.some((a) => a.email === DEFAULT_ADMIN.email)) return;
  accounts.push({
    id: 'demo-admin',
    name: 'LUCC Admin',
    email: DEFAULT_ADMIN.email,
    role: 'super_admin',
    committee: 'Executive Committee',
    createdAt: new Date().toISOString(),
    passwordHash: DEFAULT_ADMIN.passwordHash,
  });
  writeAccounts(accounts);
}

function setSession(user: AdminUser) {
  const session: AdminSession = { user, expiresAt: Date.now() + SESSION_TTL_MS };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export type AuthResult = { ok: true; user: AdminUser } | { ok: false; error: string };

export async function registerAdmin(input: {
  name: string;
  email: string;
  password: string;
  role: AdminRole;
  committee?: string;
  inviteCode: string;
}): Promise<AuthResult> {
  await ensureDemoAccount();
  if (input.inviteCode.trim() !== ADMIN_INVITE_CODE) {
    return { ok: false, error: 'Invalid invite code. Ask the Executive Committee for a valid code.' };
  }
  if (input.password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }
  const email = input.email.trim().toLowerCase();
  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email)) {
    return { ok: false, error: 'An admin account with this email already exists.' };
  }
  const user: AdminUser = {
    id: `adm_${Date.now().toString(36)}`,
    name: input.name.trim(),
    email,
    role: input.role,
    committee: input.committee,
    createdAt: new Date().toISOString(),
  };
  accounts.push({ ...user, passwordHash: await hashPassword(input.password) });
  writeAccounts(accounts);
  setSession(user);
  return { ok: true, user };
}

export async function loginAdmin(emailRaw: string, password: string): Promise<AuthResult> {
  await ensureDemoAccount();
  const email = emailRaw.trim().toLowerCase();
  const account = readAccounts().find((a) => a.email === email);
  if (!account || account.passwordHash !== (await hashPassword(password))) {
    return { ok: false, error: 'Incorrect email or password.' };
  }
  const { passwordHash: _omit, ...user } = account;
  void _omit;
  setSession(user);
  return { ok: true, user };
}

export function logoutAdmin() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function getAdminSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    if (session.expiresAt < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

// ── React hook: subscribe to session changes (login/logout, other tabs) ─────
function subscribe(cb: () => void) {
  window.addEventListener(SESSION_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(SESSION_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

const getSnapshot = () => {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
};

/** 'loading' during SSR/hydration, then the session or null. */
export function useAdminSession(): AdminSession | null | 'loading' {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => '__ssr__');
  if (raw === '__ssr__') return 'loading';
  if (!raw) return null;
  return getAdminSession();
}
