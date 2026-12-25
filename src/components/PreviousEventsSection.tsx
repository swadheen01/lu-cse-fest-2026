'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Eye, X } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';

interface PastEvent {
  id: string;
  title: string;
  category: string;
  categoryColor: string;
  image: string;
}

// Real LUCC event photos (assets/Previous_events → scripts/make-event-photos.mjs → public/events)
const PAST_EVENTS: PastEvent[] = [
  {
    id: 'divisional-iupc',
    title: 'Divisional Inter-University Programming Contest (IUPC)',
    category: 'Programming',
    categoryColor: '#F5A623',
    image: '/events/divisional-iupc.webp',
  },
  {
    id: 'national-hackathon-2025',
    title: 'LUCC Presents National Hackathon 2025',
    category: 'Hackathon',
    categoryColor: '#38BDF8',
    image: '/events/national-hackathon-2025.webp',
  },
  {
    id: 'divisional-pubg',
    title: 'Divisional PUBG Tournament',
    category: 'E-Sports',
    categoryColor: '#A855F7',
    image: '/events/divisional-pubg.webp',
  },
  {
    id: 'ict-quiz',
    title: 'Divisional College-Level ICT Quiz Competition',
    category: 'Quiz',
    categoryColor: '#10B981',
    image: '/events/ict-quiz.webp',
  },
  {
    id: 'tech-seminar',
    title: 'Tech Seminar',
    category: 'Seminar',
    categoryColor: '#2D63D4',
    image: '/events/tech-seminar.webp',
  },
  {
    id: 'tech-storm-outdoor',
    title: 'Tech Storm Outdoor Games',
    category: 'Outdoor Games',
    categoryColor: '#E8431A',
    image: '/events/tech-storm-outdoor.webp',
  },
];

const N = PAST_EVENTS.length;
const AUTOPLAY_MS = 4200;

const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Shortest signed distance of card i from the (fractional) position. */
const wrapOffset = (i: number, pos: number) => {
  let o = mod(i - pos, N);
  if (o > N / 2) o -= N;
  return o;
};

export default function PreviousEventsSection() {
  // ── Render state (changes only when the snapped card changes) ──
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);

  // ── Physics state (mutated every frame, never triggers re-render) ──
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const kick = useRef<() => void>(() => {});
  const onScreen = useRef(true);
  const pos = useRef(0);
  const target = useRef(0);
  const vel = useRef(0);
  const drag = useRef({ active: false, locked: false, startX: 0, startY: 0, lastX: 0, lastT: 0, moved: 0, tap: false, downIndex: -1, pointerId: -1 });
  const spacing = useRef(300);
  const reducedMotion = useRef(false);

  const autoplayOn = !hovering && lightbox === null;

  // ── Layout: write transforms directly to the DOM for 60fps smoothness ──
  const layout = useCallback(() => {
    const p = pos.current;
    const sp = spacing.current;
    for (let i = 0; i < N; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const o = wrapOffset(i, p);
      const a = Math.abs(o);
      const x = o * sp * (1 - Math.min(a, 2.5) * 0.08);
      const rotY = Math.max(-55, Math.min(55, o * -24));
      const z = -Math.min(a, 3) * 140;
      const scale = 1 - Math.min(a, 2.5) * 0.06;
      const opacity = a > 2.4 ? Math.max(0, 1 - (a - 2.4) * 3) : 1;
      card.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), -50%, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(100 - Math.round(a * 10));
      // Dim side cards with a composited overlay (animating `filter` forced a full repaint every frame)
      const dim = dimRefs.current[i];
      if (dim) dim.style.opacity = (Math.min(a, 2) * 0.24).toFixed(3);
      card.style.pointerEvents = a > 2.2 ? 'none' : 'auto';
      card.dataset.active = a < 0.5 ? 'true' : 'false';
      // Parallax: photo drifts opposite to card movement for depth
      const img = imgRefs.current[i];
      if (img) img.style.transform = `translate3d(${(o * -38).toFixed(2)}px,0,0) scale(1.18)`;
    }
  }, []);

  // ── Animation loop: critically-damped glide to target ──
  // Layout effect so cards are positioned before first paint (no stacked flash).
  useLayoutEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const measure = () => {
      const w = stageRef.current?.clientWidth ?? 1200;
      spacing.current = w < 640 ? w * 0.62 : w < 1024 ? w * 0.36 : Math.min(w * 0.27, 340);
      layout();
    };
    measure();
    window.addEventListener('resize', measure);

    // The loop runs only while something moves (glide, drag); it sleeps when settled.
    let raf = 0;
    let last = 0;
    let lastActive = -1;
    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      let moving = drag.current.active;
      if (!drag.current.active) {
        const diff = target.current - pos.current;
        if (Math.abs(diff) > 0.0004) {
          const k = reducedMotion.current ? 1 : 1 - Math.exp(-dt / 140);
          pos.current += diff * k;
          moving = true;
        } else {
          pos.current = target.current;
        }
      }
      layout();
      const snapped = mod(Math.round(pos.current), N);
      if (snapped !== lastActive) {
        lastActive = snapped;
        setActive(snapped);
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    kick.current = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    kick.current();

    // Pause autoplay while the section is off screen
    const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; }, { rootMargin: '100px' });
    if (stageRef.current) io.observe(stageRef.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [layout]);

  // ── Navigation helpers ──
  const step = useCallback((d: number) => {
    target.current = Math.round(target.current) + d;
    kick.current();
  }, []);

  const goTo = useCallback((idx: number) => {
    const cur = Math.round(target.current);
    let d = idx - mod(cur, N);
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    target.current = cur + d;
    kick.current();
  }, []);

  // ── Autoplay ──
  useEffect(() => {
    if (!autoplayOn || reducedMotion.current) return;
    const t = setInterval(() => {
      if (onScreen.current && !document.hidden) step(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [autoplayOn, step, active]);

  // ── Pointer (mouse + touch + pen) drag with momentum ──
  // Touch: the reel moves only after a clear sideways swipe; a vertical swipe is left to the
  // page scroll (touch-action: pan-y), and opening a photo happens on `click`, which the browser
  // does not fire when the touch became a scroll — so scrolling past never opens/jumps a card.
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const cardEl = (e.target as HTMLElement).closest<HTMLElement>('[data-index]');
    const mouse = e.pointerType === 'mouse';
    drag.current = {
      active: true,
      locked: mouse,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastT: performance.now(),
      moved: 0,
      tap: false,
      downIndex: cardEl ? Number(cardEl.dataset.index) : -1,
      pointerId: e.pointerId,
    };
    vel.current = 0;
    if (mouse) stageRef.current?.setPointerCapture(e.pointerId);
    kick.current();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    const adx = Math.abs(e.clientX - d.startX);
    const ady = Math.abs(e.clientY - d.startY);
    d.moved = Math.max(d.moved, adx, ady);
    if (!d.locked) {
      if (ady > 8 && ady >= adx) {
        // Vertical swipe: hand it to the page scroll
        d.active = false;
        pos.current = target.current;
        kick.current();
        return;
      }
      if (adx < 10 || adx < ady * 1.2) return;
      d.locked = true;
      d.lastX = e.clientX;
      d.lastT = performance.now();
      return;
    }
    const now = performance.now();
    const dx = e.clientX - d.lastX;
    const dt = Math.max(1, now - d.lastT);
    const dp = -dx / spacing.current;
    pos.current += dp;
    // Smoothed velocity in cards/ms
    vel.current = vel.current * 0.75 + (dp / dt) * 0.25;
    d.lastX = e.clientX;
    d.lastT = now;
  };

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    d.active = false;
    if (stageRef.current?.hasPointerCapture?.(e.pointerId)) stageRef.current.releasePointerCapture(e.pointerId);

    kick.current();
    if (e.type === 'pointercancel' || !d.locked || d.moved < 6) {
      // Not a swipe: settle back. A real tap is handled by onClick.
      pos.current = target.current;
      d.tap = e.type !== 'pointercancel' && d.moved < 6;
      return;
    }
    // Momentum projection (max 2 cards of fling), then snap
    const fling = Math.max(-2, Math.min(2, vel.current * 260));
    target.current = Math.round(pos.current + fling);
  };

  const onStageClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const d = drag.current;
    if (!d.tap || d.downIndex < 0) return;
    d.tap = false;
    if (d.downIndex === mod(Math.round(target.current), N)) setLightbox(d.downIndex);
    else goTo(d.downIndex);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'Enter') setLightbox(active);
  };

  const current = PAST_EVENTS[active];

  return (
    <section
      id="previous-events"
      className="relative py-20 sm:py-24 px-4 bg-[#0B0D17] overflow-hidden select-none"
    >
      {/* Ambient glow tinted by the active event */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[560px] rounded-full blur-[170px] opacity-20 transition-[background] duration-700"
        style={{ background: `radial-gradient(circle, ${current.categoryColor} 0%, #1E4BAE 55%, transparent 100%)` }}
      />

      <div className="relative max-w-7xl mx-auto">
        {/* ── Header ── */}
        <SectionHeading
          index="03"
          eyebrow="Club Heritage & Gallery"
          title={<>Some Previous Events of <span className="lux-gold">LUCC</span></>}
          className="mb-8 sm:mb-10"
        />

        {/* ── 3D Curved Reel ── */}
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Previous LUCC events"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClick={onStageClick}
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovering(true); }}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHovering(false); }}
          className="pe-stage relative h-[440px] sm:h-[500px] outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623]/60 rounded-3xl"
          style={{ perspective: '1400px', touchAction: 'pan-y' }}
        >
          <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
            {PAST_EVENTS.map((event, i) => (
              <div
                key={event.id}
                ref={(el) => { cardRefs.current[i] = el; }}
                data-index={i}
                aria-hidden={i !== active}
                className="pe-card group absolute top-1/2 left-1/2 w-[262px] sm:w-[320px] md:w-[350px] h-[380px] sm:h-[440px] rounded-[28px] overflow-hidden will-change-transform"
                style={{ ['--pe-accent' as string]: event.categoryColor }}
              >
                {/* Parallax photo layer */}
                {/* Blurred copy fills the card; the whole photo sits on top (never cropped) */}
                <Image
                  src={event.image}
                  alt=""
                  aria-hidden="true"
                  fill
                  draggable={false}
                  className="object-cover pointer-events-none scale-125 blur-2xl saturate-150 brightness-75"
                  sizes="200px"
                />
                <div ref={(el) => { imgRefs.current[i] = el; }} className="absolute inset-0 will-change-transform">
                  <Image
                    src={event.image}
                    alt={event.title}
                    fill
                    draggable={false}
                    className="object-contain object-[50%_38%] pointer-events-none drop-shadow-[0_16px_28px_rgba(0,0,0,0.5)]"
                    sizes="(max-width: 640px) 320px, 420px"
                    priority={i < 3}
                  />
                </div>

                {/* Shade + accent sheen */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/10 pointer-events-none" />
                <div className="pe-sheen absolute inset-0 pointer-events-none" />

                {/* Film-frame index */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 border border-[#ffffff33] text-[10px] sm:text-[11px] font-mono font-bold tracking-wider uppercase text-[#F8FAFC]">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: event.categoryColor, boxShadow: `0 0 10px ${event.categoryColor}` }} />
                    {event.category}
                  </span>
                </div>

                {/* Caption */}
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                  <h3 className="text-lg sm:text-[1.35rem] font-black text-[#F8FAFC] font-display leading-snug drop-shadow-md">
                    {event.title}
                  </h3>
                  <span className="pe-reveal shrink-0 w-9 h-9 rounded-full grid place-items-center text-[#F8FAFC] bg-black/45 border border-[#ffffff33]" aria-hidden="true">
                    <Eye size={16} />
                  </span>
                </div>

                {/* Side-card dimmer (opacity set in layout()) */}
                <div ref={(el) => { dimRefs.current[i] = el; }} className="absolute inset-0 bg-black pointer-events-none" style={{ opacity: 0 }} />
              </div>
            ))}
          </div>

          {/* Arrows */}
          <button
            onClick={() => step(-1)}
            className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 z-[200] w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#ffffff33] bg-black/75 hover:bg-[#F5A623] text-[#F8FAFC] hover:text-[#0D0F1A] flex items-center justify-center transition-[background-color,color,transform] shadow-[0_6px_25px_rgba(0,0,0,0.5)] hover:scale-110 active:scale-95"
            aria-label="Previous event"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={() => step(1)}
            className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 z-[200] w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#ffffff33] bg-black/75 hover:bg-[#F5A623] text-[#F8FAFC] hover:text-[#0D0F1A] flex items-center justify-center transition-[background-color,color,transform] shadow-[0_6px_25px_rgba(0,0,0,0.5)] hover:scale-110 active:scale-95"
            aria-label="Next event"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>

      {lightbox !== null && (
        <Lightbox
          index={lightbox}
          onClose={() => setLightbox(null)}
          onChange={(i) => { setLightbox(i); goTo(i); }}
        />
      )}
    </section>
  );
}

// ── Full-screen lightbox with keyboard + swipe navigation ────────────────────
function Lightbox({ index, onClose, onChange }: { index: number; onClose: () => void; onChange: (i: number) => void }) {
  const ev = PAST_EVENTS[index];
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange(mod(index + 1, N));
      if (e.key === 'ArrowLeft') onChange(mod(index - 1, N));
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, onClose, onChange]);

  return (
    <div
      className="pe-fade fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-2xl p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={ev.title}
    >
      <div
        key={ev.id}
        className="pe-zoom relative max-w-5xl w-full rounded-3xl overflow-hidden border border-[#ffffff26] bg-[#0D0F1A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) onChange(mod(index + (dx < 0 ? 1 : -1), N));
          touchX.current = null;
        }}
      >
        <div className="relative aspect-[16/10] w-full bg-black">
          <Image src={ev.image} alt={ev.title} fill className="object-contain" sizes="(max-width: 1200px) 100vw, 1100px" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/70 border border-[#ffffff33] text-[#F8FAFC] flex items-center justify-center hover:bg-[#E8431A] transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
          <button
            onClick={() => onChange(mod(index - 1, N))}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-[#ffffff33] text-[#F8FAFC] flex items-center justify-center hover:bg-[#F5A623] hover:text-[#0D0F1A] transition-colors"
            aria-label="Previous photo"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => onChange(mod(index + 1, N))}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-[#ffffff33] text-[#F8FAFC] flex items-center justify-center hover:bg-[#F5A623] hover:text-[#0D0F1A] transition-colors"
            aria-label="Next photo"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="p-5 sm:p-7 border-t border-[#ffffff1a]" style={{ background: 'linear-gradient(180deg,#111827,#0D0F1A)' }}>
          <span
            className="inline-block mb-2 text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full"
            style={{ backgroundColor: `${ev.categoryColor}25`, color: ev.categoryColor, border: `1px solid ${ev.categoryColor}50` }}
          >
            {ev.category}
          </span>
          <h3 className="text-xl sm:text-3xl font-black text-[#F8FAFC] font-display">{ev.title}</h3>
        </div>
      </div>
    </div>
  );
}
