'use client';

import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, type ComponentProps, type FocusEvent, type MouseEvent, type TouchEvent } from 'react';

/**
 * Drop-in replacement for next/link used across the site.
 *
 * Why: next/link prefetches every link that scrolls into view. On Cloudflare
 * Workers each prefetch is a Worker request, so one homepage visit cost ~17
 * requests (the page + 16 prefetches) and the free plan's 100,000/day ran out.
 * Here prefetching only happens when the visitor shows intent — mouse hover,
 * touching the link, or keyboard focus — so clicks still open fast, but a page
 * view costs about one request.
 */
type Props = ComponentProps<typeof NextLink>;

export default function Link({ prefetch, href, onMouseEnter, onMouseLeave, onTouchStart, onFocus, ...rest }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const hoverTimer = useRef(0);

  const warm = () => {
    if (prefetch === false || typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')) return;
    const path = href.split('#')[0].split('?')[0] || '/';
    if (path === pathname || path.startsWith('/api/')) return; // same page (e.g. "/#contact" on home) or API
    router.prefetch(href);
  };

  return (
    <NextLink
      {...rest}
      href={href}
      prefetch={false}
      // Mouse: only after a short real hover (sweeping across the navbar costs nothing)
      onMouseEnter={(e: MouseEvent<HTMLAnchorElement>) => { clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(warm, 150); onMouseEnter?.(e); }}
      onMouseLeave={(e: MouseEvent<HTMLAnchorElement>) => { clearTimeout(hoverTimer.current); onMouseLeave?.(e); }}
      onTouchStart={(e: TouchEvent<HTMLAnchorElement>) => { warm(); onTouchStart?.(e); }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => { warm(); onFocus?.(e); }}
    />
  );
}
