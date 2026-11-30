'use client';

/**
 * Client helper used by every registration form.
 * Sends the registration to /api/register (→ Google Sheet), then keeps a local
 * copy so the participant's /dashboard works in this browser.
 * On failure it shows a toast and returns { ok: false }.
 */

export const TOAST_EVENT = 'lu-toast';

export type SubmitResult = { ok: true; id: string } | { ok: false; error: string };

let inFlight = false;

export function toast(message: string, kind: 'error' | 'success' = 'error') {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { message, kind } }));
}

export async function submitRegistration(
  record: Record<string, unknown> & { id: string },
  fields?: Record<string, string>,
  honeypot = '',
): Promise<SubmitResult> {
  if (inFlight) return { ok: false, error: 'Submission already in progress.' };
  inFlight = true;
  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ record, fields, website: honeypot }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; status?: string };
    if (!res.ok || !data.ok) {
      const error = data.error ?? `Registration failed (HTTP ${res.status}).`;
      toast(error);
      return { ok: false, error };
    }
    try {
      localStorage.setItem(`team_${record.id}`, JSON.stringify(record));
    } catch {
      /* storage unavailable */
    }
    return { ok: true, id: record.id };
  } catch {
    const error = 'Network error — please check your connection and try again.';
    toast(error);
    return { ok: false, error };
  } finally {
    inFlight = false;
  }
}
