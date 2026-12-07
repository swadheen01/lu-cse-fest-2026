'use client';

import { useEffect } from 'react';

/**
 * Publishes the cursor position as CSS variables --px, --py ∈ [-1, 1]
 * (0 = viewport centre) on each on-screen `.sb-depth` layer, which translates
 * by these × its depth. Writing them on <html> made the whole page restyle on
 * every mouse move; now only the visible background layers update.
 * Mouse/pen only; disabled for reduced motion. One rAF-throttled listener.
 */
export default function PointerParallax() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const visible = new Set<HTMLElement>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) visible.add(el);
        else visible.delete(el);
      }
    });
    const watched = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll('.sb-depth').forEach((el) => {
        if (!watched.has(el)) { watched.add(el); io.observe(el); }
      });
    };
    scan();
    // Pick up layers added by client navigation
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (!pending) pending = window.setTimeout(() => { pending = 0; scan(); }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    let raf = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = (e.clientX / window.innerWidth) * 2 - 1;
      y = (e.clientY / window.innerHeight) * 2 - 1;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const px = x.toFixed(2);
        const py = y.toFixed(2);
        visible.forEach((el) => {
          if (!el.isConnected) { visible.delete(el); return; }
          el.style.setProperty('--px', px);
          el.style.setProperty('--py', py);
        });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
      clearTimeout(pending);
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
