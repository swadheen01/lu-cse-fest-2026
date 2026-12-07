'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Eye, X } from 'lucide-react';

/** Campus photos (built by scripts/make-campus-slides.mjs). Photo (f) first. */
/** Whole (uncropped) photos — shown in full in the slider and the viewer. */
const SLIDES = Array.from({ length: 7 }, (_, i) => `/campus/photo-${i + 1}.webp`);
const INTERVAL = 5000;
const FRAME_RATIO = 4 / 3; // keep in sync with .cs-frame aspect-ratio

/**
 * Homepage hero photo slider in a frosted-glass shell: crossfading campus photos
 * with a slow zoom, story-style progress, glass controls, swipe, and a full-screen
 * viewer (click the photo or "View"). Styles: `.cs-*` / `.lb-*` in globals.css.
 */
export default function CampusSlider({ name }: { name: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [viewer, setViewer] = useState(false);
  const [zoom, setZoom] = useState<Record<number, boolean>>({});
  // Photos that would leave gaps in the 4:3 frame (e.g. portrait) are zoomed to fill it.
  // Called from onLoad and from the ref (images loaded before hydration never fire onLoad).
  const measure = useCallback((i: number, img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.naturalWidth) return;
    const gap = img.naturalWidth / img.naturalHeight < FRAME_RATIO * 0.9;
    setZoom((z) => (z[i] === gap ? z : { ...z, [i]: gap }));
  }, []);
  const touchX = useRef<number | null>(null);
  const moved = useRef(false);

  const go = useCallback((i: number) => {
    setActive(((i % SLIDES.length) + SLIDES.length) % SLIDES.length);
    setCycle((c) => c + 1);
  }, []);

  // Autoplay (stops while hovered or while the viewer is open)
  useEffect(() => {
    if (paused || viewer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => go(active + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [active, paused, viewer, cycle, go]);

  // Viewer: keyboard + scroll lock
  useEffect(() => {
    if (!viewer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewer(false);
      else if (e.key === 'ArrowRight') go(active + 1);
      else if (e.key === 'ArrowLeft') go(active - 1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [viewer, active, go]);

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; moved.current = false; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) { moved.current = true; go(active + (dx < 0 ? 1 : -1)); }
      touchX.current = null;
    },
  };

  return (
    <div className="cs-wrap relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="cs-glow" aria-hidden="true" />
      <div className="cs-shell">
        <div
          className="cs-frame relative overflow-hidden"
          role="region"
          aria-roledescription="carousel"
          aria-label={`${name} campus photos`}
          {...swipe}
        >
          <button
            type="button"
            className="absolute inset-0 z-[1] cursor-zoom-in"
            aria-label="View photo full screen"
            onClick={() => { if (!moved.current) setViewer(true); moved.current = false; }}
          >
            {SLIDES.map((src, i) => (
              <span key={src} className={`cs-slide ${i === active ? 'is-active' : ''}`} aria-hidden={i !== active}>
                {/* blurred copy fills the frame, the whole photo sits on top */}
                <img src={src} alt="" aria-hidden="true" decoding="async" loading={i < 2 ? 'eager' : 'lazy'} className="cs-fill" />
                <img
                  src={src}
                  alt={i === active ? `${name} campus` : ''}
                  decoding="async"
                  loading={i < 2 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  ref={(el) => measure(i, el)}
                  onLoad={(e) => measure(i, e.currentTarget)}
                  className={`cs-img ${zoom[i] ? 'is-zoom' : ''}`}
                />
              </span>
            ))}
            <span className="cs-shade" aria-hidden="true" />
          </button>

          {/* Single timing bar (refills per photo — no count shown on purpose) */}
          <div className="cs-seg absolute top-3.5 left-4 right-4 sm:top-4 sm:left-5 sm:right-5 z-[2]" aria-hidden="true">
            <span
              key={`a${cycle}`}
              className={`cs-seg-fill is-run ${paused || viewer ? 'is-paused' : ''}`}
              style={{ animationDuration: `${INTERVAL}ms` }}
            />
          </div>

          {/* View photo (top-right) */}
          <button type="button" onClick={() => setViewer(true)} className="cs-glass cs-view absolute top-8 right-4 sm:top-9 sm:right-5 z-[2]" aria-label="View photo" title="View photo">
            <Eye size={18} />
          </button>

          {/* University name (bottom-left corner) */}
          <span className="cs-glass cs-name absolute bottom-4 left-4 sm:bottom-5 sm:left-5 z-[2]">{name}</span>

          {/* Controls (bottom-right) */}
          <div className="cs-glass cs-ctrl absolute bottom-4 right-4 sm:bottom-5 sm:right-5 z-[2]">
            <button type="button" onClick={() => go(active - 1)} aria-label="Previous photo"><ChevronLeft size={17} /></button>
            <span className="w-px h-4 bg-white/25" aria-hidden="true" />
            <button type="button" onClick={() => go(active + 1)} aria-label="Next photo"><ChevronRight size={17} /></button>
          </div>
        </div>
      </div>

      {viewer && typeof document !== 'undefined' && createPortal(
        <div className="lb-overlay" role="dialog" aria-modal="true" aria-label={`${name} photo viewer`} onClick={() => setViewer(false)}>
          <div className="lb-stage" onClick={(e) => e.stopPropagation()} {...swipe}>
            <img key={active} src={SLIDES[active]} alt={`${name} campus`} className="lb-img" />
          </div>
          <button type="button" className="lb-btn lb-close" onClick={() => setViewer(false)} aria-label="Close viewer"><X size={20} /></button>
          <button type="button" className="lb-btn lb-prev" onClick={(e) => { e.stopPropagation(); go(active - 1); }} aria-label="Previous photo"><ChevronLeft size={22} /></button>
          <button type="button" className="lb-btn lb-next" onClick={(e) => { e.stopPropagation(); go(active + 1); }} aria-label="Next photo"><ChevronRight size={22} /></button>
          <span className="lb-count">{name}</span>
        </div>,
        document.body,
      )}
    </div>
  );
}
