'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Camera, Trophy, X, Play, Pause, Maximize2 } from 'lucide-react';

interface PastEvent {
  id: string;
  title: string;
  category: string;
  categoryColor: string;
  edition: string;
  prizeOrMetric: string;
  image: string;
  summary: string;
}

const PAST_EVENTS: PastEvent[] = [
  {
    id: 'intra-iupc',
    title: 'LU Intra-University Programming Contest',
    category: 'Competitive Programming',
    categoryColor: '#F5A623',
    edition: 'Annual Championship',
    prizeOrMetric: '40+ Teams · DOMjudge',
    image: '/events/event-1.jpg',
    summary:
      'The premier collegiate algorithmic arena where student coders battle through intensive 5-hour competitive problem sets.',
  },
  {
    id: 'tech-carnival',
    title: 'LU Tech Carnival & Project Exhibition',
    category: 'Innovation & Hardware',
    categoryColor: '#38BDF8',
    edition: 'Inter-Departmental',
    prizeOrMetric: '35+ Prototypes · 500+ Attendees',
    image: '/events/event-2.jpg',
    summary:
      'A sprawling exhibition of creative software engineering, IoT automation prototypes, and autonomous robotics projects.',
  },
  {
    id: 'cp-bootcamp',
    title: 'Competitive Programming Bootcamp',
    category: 'Skill Development',
    categoryColor: '#10B981',
    edition: 'Skill Sprint',
    prizeOrMetric: '150+ Students Trained',
    image: '/events/event-3.jpg',
    summary:
      'Intensive training camp covering dynamic programming, graph algorithms, and data structures guided by veteran club mentors.',
  },
  {
    id: 'gaming-brawl',
    title: 'LUCC Gaming Brawl & Esports Arena',
    category: 'Esports Championship',
    categoryColor: '#A855F7',
    edition: 'Campus Tournament',
    prizeOrMetric: '32 Squads · High Voltage',
    image: '/events/event-4.jpg',
    summary:
      'High-adrenaline campus esports arena with custom tournament lobbies across PUBG Mobile, FIFA console, and PC titles.',
  },
  {
    id: 'ctf-meet',
    title: 'Cyber Security Hackathon & CTF Meet',
    category: 'Cyber Security',
    categoryColor: '#E8431A',
    edition: 'Special Edition',
    prizeOrMetric: '25+ Teams · Forensics',
    image: '/events/event-5.jpg',
    summary:
      'Capture The Flag challenges encompassing binary exploitation, cryptography, reverse engineering, and web vulnerability analysis.',
  },
  {
    id: 'cse-gala',
    title: 'CSE Freshers’ Reception & Annual Tech Gala',
    category: 'Campus Tradition',
    categoryColor: '#F5A623',
    edition: 'Club Milestone',
    prizeOrMetric: '1,000+ Students & Faculty',
    image: '/events/event-6.jpg',
    summary:
      'The grandest annual gathering honoring national contest achievers, welcoming fresh minds, and uniting the computing community.',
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
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);

  // ── Physics state (mutated every frame, never triggers re-render) ──
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pos = useRef(0);
  const target = useRef(0);
  const vel = useRef(0);
  const drag = useRef({ active: false, startX: 0, lastX: 0, lastT: 0, moved: 0, downIndex: -1, pointerId: -1 });
  const spacing = useRef(300);
  const reducedMotion = useRef(false);

  const autoplayOn = !paused && !hovering && lightbox === null;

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
      card.style.filter = `brightness(${(1 - Math.min(a, 2) * 0.22).toFixed(3)}) saturate(${(1 - Math.min(a, 2) * 0.25).toFixed(3)})`;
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

    let raf = 0;
    let last = performance.now();
    let lastActive = -1;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!drag.current.active) {
        const diff = target.current - pos.current;
        if (Math.abs(diff) > 0.0004) {
          const k = reducedMotion.current ? 1 : 1 - Math.exp(-dt / 140);
          pos.current += diff * k;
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
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [layout]);

  // ── Navigation helpers ──
  const step = useCallback((d: number) => {
    target.current = Math.round(target.current) + d;
  }, []);

  const goTo = useCallback((idx: number) => {
    const cur = Math.round(target.current);
    let d = idx - mod(cur, N);
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    target.current = cur + d;
  }, []);

  // ── Autoplay ──
  useEffect(() => {
    if (!autoplayOn || reducedMotion.current) return;
    const t = setInterval(() => step(1), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [autoplayOn, step, active]);

  // ── Pointer (mouse + touch + pen) drag with momentum ──
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const cardEl = (e.target as HTMLElement).closest<HTMLElement>('[data-index]');
    drag.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastT: performance.now(),
      moved: 0,
      downIndex: cardEl ? Number(cardEl.dataset.index) : -1,
      pointerId: e.pointerId,
    };
    vel.current = 0;
    stageRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - d.lastX;
    const dt = Math.max(1, now - d.lastT);
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.startX));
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
    stageRef.current?.releasePointerCapture?.(e.pointerId);

    if (d.moved < 6) {
      // Treat as a tap / click
      pos.current = target.current;
      if (d.downIndex >= 0) {
        if (d.downIndex === mod(Math.round(target.current), N)) setLightbox(d.downIndex);
        else goTo(d.downIndex);
      }
      return;
    }
    // Momentum projection (max 2 cards of fling), then snap
    const fling = Math.max(-2, Math.min(2, vel.current * 260));
    target.current = Math.round(pos.current + fling);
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
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#F5A623]/35 bg-[#161D2E]/80 backdrop-blur-md text-[#F5A623] text-xs font-mono font-bold uppercase tracking-wider mb-3 shadow-sm">
            <Camera size={13} /> Club Heritage &amp; Gallery
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white font-display tracking-tight">
            Some Previous Events of <span className="text-[#F5A623]">LUCC</span>
          </h2>
          <div className="mx-auto mt-3 h-0.5 w-16 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
          <p className="mt-3 text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Drag, swipe or use arrow keys to glide through the reel. Tap the centre photo to open it.
          </p>
        </div>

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
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          className="pe-stage relative h-[440px] sm:h-[500px] outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623]/60 rounded-3xl"
          style={{ perspective: '1400px', touchAction: 'pan-y' }}
        >
          <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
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
                <div ref={(el) => { imgRefs.current[i] = el; }} className="absolute inset-0 will-change-transform">
                  <Image
                    src={event.image}
                    alt={event.title}
                    fill
                    draggable={false}
                    className="object-cover pointer-events-none"
                    sizes="(max-width: 640px) 320px, 420px"
                    priority={i < 3}
                  />
                </div>

                {/* Shade + accent sheen */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/10 pointer-events-none" />
                <div className="pe-sheen absolute inset-0 pointer-events-none" />

                {/* Film-frame index */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-xl border border-[#ffffff33] text-[10px] sm:text-[11px] font-mono font-bold tracking-wider uppercase text-[#F8FAFC]">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: event.categoryColor, boxShadow: `0 0 10px ${event.categoryColor}` }} />
                    {event.category}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#F8FAFCcc] tracking-widest">
                    {String(i + 1).padStart(2, '0')}/{String(N).padStart(2, '0')}
                  </span>
                </div>

                {/* Caption */}
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                  <span className="block text-[10px] font-mono uppercase tracking-[0.2em] mb-1.5" style={{ color: event.categoryColor }}>
                    {event.edition}
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black text-[#F8FAFC] font-display leading-snug drop-shadow-md">
                    {event.title}
                  </h3>
                  <p className="pe-reveal text-xs text-[#CBD5E1] leading-relaxed mt-2 line-clamp-2">
                    {event.summary}
                  </p>
                  <div className="pe-reveal mt-3 pt-3 border-t border-[#ffffff1f] flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-mono text-[#E2E8F0] truncate">
                      <Trophy size={13} className="text-[#F5A623] shrink-0" /> {event.prizeOrMetric}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#F8FAFC] px-2.5 py-1 rounded-full bg-[#ffffff1f] border border-[#ffffff33]">
                      <Maximize2 size={11} /> View
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Arrows */}
          <button
            onClick={() => step(-1)}
            className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 z-[200] w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#ffffff33] bg-black/60 hover:bg-[#F5A623] text-[#F8FAFC] hover:text-[#0D0F1A] flex items-center justify-center transition-all backdrop-blur-xl shadow-[0_6px_25px_rgba(0,0,0,0.5)] hover:scale-110 active:scale-95"
            aria-label="Previous event"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={() => step(1)}
            className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 z-[200] w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#ffffff33] bg-black/60 hover:bg-[#F5A623] text-[#F8FAFC] hover:text-[#0D0F1A] flex items-center justify-center transition-all backdrop-blur-xl shadow-[0_6px_25px_rgba(0,0,0,0.5)] hover:scale-110 active:scale-95"
            aria-label="Next event"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {/* ── Filmstrip + Progress ── */}
        <div className="mt-6 sm:mt-8 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar max-w-full px-1 py-1">
            {PAST_EVENTS.map((evt, idx) => {
              const sel = idx === active;
              return (
                <button
                  key={evt.id}
                  onClick={() => goTo(idx)}
                  aria-label={`Show ${evt.title}`}
                  aria-current={sel}
                  className={`relative shrink-0 rounded-xl overflow-hidden transition-all duration-500 ${
                    sel ? 'w-20 sm:w-24 h-12 sm:h-14 opacity-100' : 'w-12 sm:w-14 h-12 sm:h-14 opacity-45 hover:opacity-80'
                  }`}
                  style={{ boxShadow: sel ? `0 0 0 2px ${evt.categoryColor}, 0 0 18px ${evt.categoryColor}66` : 'none' }}
                >
                  <Image src={evt.image} alt="" fill className="object-cover" sizes="96px" />
                  {sel && (
                    <span className="absolute left-0 bottom-0 h-[3px] w-full bg-black/40">
                      <span
                        key={`${active}-${autoplayOn}`}
                        className="pe-progress block h-full"
                        style={{
                          background: evt.categoryColor,
                          animationDuration: `${AUTOPLAY_MS}ms`,
                          animationPlayState: autoplayOn ? 'running' : 'paused',
                        }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
            <button
              onClick={() => setPaused((p) => !p)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#161D2E]/80 border border-slate-700 hover:border-[#F5A623] text-slate-300 transition-colors"
              aria-label={paused ? 'Resume autoplay' : 'Pause autoplay'}
            >
              {paused ? <Play size={11} /> : <Pause size={11} className="text-[#F5A623]" />}
              {paused ? 'Paused' : 'Auto-gliding'}
            </button>
            <span aria-live="polite" className="text-slate-500">
              {String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')} · {current.title}
            </span>
          </div>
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
          <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/60 text-[11px] font-mono text-[#F8FAFC]">
            {index + 1} / {N}
          </span>
        </div>

        <div className="p-5 sm:p-7 border-t border-[#ffffff1a]" style={{ background: 'linear-gradient(180deg,#111827,#0D0F1A)' }}>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className="text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full"
              style={{ backgroundColor: `${ev.categoryColor}25`, color: ev.categoryColor, border: `1px solid ${ev.categoryColor}50` }}
            >
              {ev.category}
            </span>
            <span className="text-xs font-mono text-[#94A3B8]">{ev.edition}</span>
          </div>
          <h3 className="text-xl sm:text-3xl font-black text-[#F8FAFC] font-display mb-2">{ev.title}</h3>
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed mb-4">{ev.summary}</p>
          <span className="inline-flex items-center gap-2 text-xs font-mono text-[#F5A623] bg-[#F5A623]/10 px-3 py-1 rounded-lg border border-[#F5A623]/30">
            <Trophy size={14} /> {ev.prizeOrMetric}
          </span>
        </div>
      </div>
    </div>
  );
}
