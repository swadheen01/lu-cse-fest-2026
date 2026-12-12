'use client';

import { useEffect } from 'react';

/**
 * Printing: switch to the light theme just for the print (dark text on white,
 * light-theme logos), then restore the visitor's theme. Layout rules for paper
 * live in the `@media print` block of globals.css.
 */
export default function PrintMode() {
  useEffect(() => {
    const root = document.documentElement;
    let saved: string | null = null;
    const before = () => {
      if (saved !== null) return;
      saved = root.getAttribute('data-theme') || 'dark';
      root.setAttribute('data-theme', 'light');
      root.classList.add('light');
      root.classList.remove('dark');
    };
    const after = () => {
      if (saved === null) return;
      const t = saved;
      saved = null;
      root.setAttribute('data-theme', t);
      root.classList.toggle('light', t === 'light');
      root.classList.toggle('dark', t !== 'light');
    };
    const mq = window.matchMedia('print');
    const onMq = (e: MediaQueryListEvent) => (e.matches ? before() : after());
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    mq.addEventListener?.('change', onMq);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
      mq.removeEventListener?.('change', onMq);
    };
  }, []);
  return null;
}
