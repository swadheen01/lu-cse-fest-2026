'use client';

/**
 * ── Admin auth (single committee account) ──────────────────────────────────
 * The password is checked on the server (/api/admin/login), which sets a
 * signed HttpOnly cookie used by the publish API. The browser keeps only a
 * small session record (name/role) in localStorage to render the admin UI.
 * Sign-up is closed: one admin account for now.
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

export interface AdminSession {
  user: AdminUser;
  expiresAt: number;
}

const SESSION_KEY = 'lu-admin-session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const SESSION_EVENT = 'lu-admin-session-change';

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  executive: 'Executive Committee',
  volunteer_lead: 'Volunteer Lead',
};

function setSession(user: AdminUser) {
  const session: AdminSession = { user, expiresAt: Date.now() + SESSION_TTL_MS };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export type AuthResult = { ok: true; user: AdminUser } | { ok: false; error: string };

export async function loginAdmin(email: string, password: string): Promise<AuthResult> {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as { user?: AdminUser; error?: string };
    if (!res.ok || !data.user) return { ok: false, error: data.error ?? 'Sign in failed.' };
    setSession(data.user);
    return { ok: true, user: data.user };
  } catch {
    return { ok: false, error: 'Network error — please try again.' };
  }
}

export function logoutAdmin() {
  void fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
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
