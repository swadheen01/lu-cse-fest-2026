'use client';

import { useEffect } from 'react';

/**
 * Shared fallback for app/error.tsx and app/global-error.tsx.
 *
 * After a new deploy, a tab opened earlier still references the previous
 * build's JS chunks, which no longer exist — the next client navigation then
 * crashes ("This page couldn't load") until the user reloads. We detect that
 * case and reload once automatically (guarded so it can never loop).
 */
const STALE = /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|Failed to load chunk|error loading dynamically imported module|Failed to fetch/i;
const GUARD = 'lu-auto-reload';

export function useAutoRecover(error: Error) {
  useEffect(() => {
    if (!STALE.test(`${error?.name} ${error?.message}`)) return;
    try {
      const last = Number(sessionStorage.getItem(GUARD) || 0);
      if (Date.now() - last < 15_000) return; // already tried just now
      sessionStorage.setItem(GUARD, String(Date.now()));
    } catch { /* storage blocked: still reload once */ }
    window.location.reload();
  }, [error]);
}

export function ErrorScreen({ error, reset }: { error: Error; reset?: () => void }) {
  useAutoRecover(error);
  return (
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', padding: '6rem 1.25rem', textAlign: 'center' }}>
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '.5rem' }}>Something went wrong</h1>
        <p style={{ opacity: 0.75, marginBottom: '1.5rem' }}>Please reload the page.</p>
        <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
          <button
            onClick={() => window.location.reload()}
            style={{ padding: '.7rem 1.4rem', borderRadius: 12, fontWeight: 700, background: 'linear-gradient(135deg,#F5A623,#E8431A)', color: '#0D0F1A', border: 0, cursor: 'pointer' }}
          >
            Reload
          </button>
          {reset && (
            <button onClick={reset} style={{ padding: '.7rem 1.4rem', borderRadius: 12, fontWeight: 700, background: 'transparent', color: 'inherit', border: '1px solid rgba(148,163,184,.4)', cursor: 'pointer' }}>
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
