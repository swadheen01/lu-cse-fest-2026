'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Marks page sections that are off screen with `data-off`; globals.css pauses
 * every looping animation inside them, so the browser only animates what you
 * can see (smoother scrolling, less battery).
 */
export default function OffscreenPause() {
  const pathname = usePathname();

  // While the page is being scrolled, decorative loops hold still (html.is-scrolling),
  // so the browser spends every frame on the scroll itself. They resume 150 ms after it stops.
  useEffect(() => {
    const root = document.documentElement;
    let t = 0;
    const onScroll = () => {
      if (!t) root.classList.add('is-scrolling');
      else clearTimeout(t);
      t = window.setTimeout(() => { t = 0; root.classList.remove('is-scrolling'); }, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(t);
      root.classList.remove('is-scrolling');
    };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute('data-off');
          else e.target.setAttribute('data-off', '');
        }
      },
      { rootMargin: '150px 0px' },
    );
    const t = window.setTimeout(() => {
      document.querySelectorAll('main section, main > div > section, footer').forEach((el) => io.observe(el));
    }, 300);
    return () => {
      clearTimeout(t);
      io.disconnect();
      document.querySelectorAll('[data-off]').forEach((el) => el.removeAttribute('data-off'));
    };
  }, [pathname]);
  return null;
}
