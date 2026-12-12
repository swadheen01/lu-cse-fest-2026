'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Winter vibe: light snowfall over the whole site plus an "ice shatter"
 * burst (shards, a crack ring and a puff of snow) on every click / tap.
 *
 * One fixed <canvas> that never takes pointer events. Cheap on purpose:
 * capped particle counts (fewer on phones), DPR capped at 1.5, stops while the
 * tab is hidden, off for prefers-reduced-motion and on /admin.
 */

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number };
type Shard = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; len: number; life: number; max: number };
type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number };
type Ring = { x: number; y: number; life: number; max: number };

export default function SnowLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const off = pathname?.startsWith('/admin');

  useEffect(() => {
    if (off) return;
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const root = document.documentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0;
    const flakes: Flake[] = [];
    const shards: Shard[] = [];
    const puffs: Puff[] = [];
    const rings: Ring[] = [];

    const makeFlake = (y?: number): Flake => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 0.8 + Math.random() * 2.2,
      vy: 18 + Math.random() * 34, // px per second
      sway: 8 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.5,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(w < 768 ? 45 : 95, (w * h) / 15000));
      if (flakes.length > target) flakes.length = target;
      while (flakes.length < target) flakes.push(makeFlake());
    };

    const burst = (x: number, y: number) => {
      const n = 9 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + Math.random() * 0.5;
        const sp = 140 + Math.random() * 220;
        shards.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 40, rot: ang, vr: (Math.random() - 0.5) * 10, len: 5 + Math.random() * 9, life: 0, max: 0.55 + Math.random() * 0.35 });
      }
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 120;
        puffs.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, r: 1 + Math.random() * 2.2, life: 0, max: 0.9 + Math.random() * 0.7 });
      }
      rings.push({ x, y, life: 0, max: 0.45 });
      if (shards.length > 160) shards.splice(0, shards.length - 160);
      if (puffs.length > 240) puffs.splice(0, puffs.length - 240);
      if (rings.length > 12) rings.splice(0, rings.length - 12);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      burst(e.clientX, e.clientY);
    };

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const light = root.classList.contains('light') || root.getAttribute('data-theme') === 'light';
      // Snow white on dark; cool ice-blue on the ivory light theme so it stays visible
      const snow = light ? '120, 160, 210' : '255, 255, 255';
      const ice = light ? '70, 140, 210' : '200, 235, 255';

      ctx.clearRect(0, 0, w, h);

      // Snowfall
      for (const f of flakes) {
        f.phase += dt * 0.9;
        f.y += f.vy * dt;
        f.x += Math.sin(f.phase) * f.sway * dt;
        if (f.y > h + 6) Object.assign(f, makeFlake(-6));
        if (f.x < -6) f.x = w + 6;
        else if (f.x > w + 6) f.x = -6;
        ctx.fillStyle = `rgba(${snow}, ${f.a * (light ? 0.8 : 0.7)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crack rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        const t = r.life / r.max;
        if (t >= 1) { rings.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(${ice}, ${(1 - t) * 0.8})`;
        ctx.lineWidth = 1.6 * (1 - t) + 0.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 6 + t * 34, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ice shards
      ctx.lineCap = 'round';
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.life += dt;
        const t = s.life / s.max;
        if (t >= 1) { shards.splice(i, 1); continue; }
        s.vx *= 1 - 2.6 * dt;
        s.vy = s.vy * (1 - 2.6 * dt) + 520 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vr * dt;
        const dx = Math.cos(s.rot) * s.len * 0.5;
        const dy = Math.sin(s.rot) * s.len * 0.5;
        ctx.strokeStyle = `rgba(${ice}, ${1 - t})`;
        ctx.lineWidth = 2.2 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.moveTo(s.x - dx, s.y - dy);
        ctx.lineTo(s.x + dx, s.y + dy);
        ctx.stroke();
      }

      // Snow puff
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life += dt;
        const t = p.life / p.max;
        if (t >= 1) { puffs.splice(i, 1); continue; }
        p.vx *= 1 - 1.8 * dt;
        p.vy = p.vy * (1 - 1.8 * dt) + 90 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.fillStyle = `rgba(${snow}, ${(1 - t) * 0.9})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    };

    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVis = () => (document.hidden ? stop() : start());

    resize();
    start();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', onVis);
      ctx.clearRect(0, 0, w, h);
    };
  }, [off]);

  if (off) return null;
  return <canvas ref={ref} aria-hidden="true" className="snow-layer pointer-events-none fixed inset-0 z-[45]" />;
}
