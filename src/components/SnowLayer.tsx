'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Winter vibe: a few six-armed snowflakes (❄) drifting down the site, plus a
 * frost burst on every click / tap — ice cracks, a frost ring, spinning mini
 * snowflakes and a few sparkles.
 *
 * One fixed <canvas> that never takes pointer events. The snowflake shape is
 * drawn once into a small sprite and reused, so each frame is just a handful
 * of drawImage calls. Few flakes on purpose (light touch, not a blizzard),
 * DPR capped at 1.5, stops while the tab is hidden, off for reduced motion and
 * on /admin.
 */

type Flake = { x: number; y: number; size: number; vy: number; sway: number; phase: number; rot: number; vr: number; a: number };
type Mini = { x: number; y: number; vx: number; vy: number; size: number; rot: number; vr: number; life: number; max: number };
type Crack = { x: number; y: number; pts: number[]; life: number; max: number };
type Ring = { x: number; y: number; life: number; max: number };
type Spark = { x: number; y: number; size: number; delay: number; life: number; max: number };

const SPRITE = 64; // sprite size in CSS px (drawn at device resolution)

/** Six-armed snowflake with side branches, like ❄ */
function makeSprite(color: string, dpr: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = Math.round(SPRITE * dpr);
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  g.translate(SPRITE / 2, SPRITE / 2);
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.shadowColor = color;
  g.shadowBlur = 3;
  const R = SPRITE * 0.42;
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i * Math.PI) / 3);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -R);
    g.stroke();
    g.lineWidth = 2.4;
    for (const [at, len] of [[0.42, 0.26], [0.7, 0.2]] as const) {
      g.beginPath();
      g.moveTo(0, -R * at);
      g.lineTo(-R * len, -R * (at + len * 0.9));
      g.moveTo(0, -R * at);
      g.lineTo(R * len, -R * (at + len * 0.9));
      g.stroke();
    }
    g.restore();
  }
  g.beginPath();
  g.fillStyle = color;
  g.arc(0, 0, 2.6, 0, Math.PI * 2);
  g.fill();
  return c;
}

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
    const sprites = {
      dark: makeSprite('#FFFFFF', dpr),
      darkIce: makeSprite('#CFEFFF', dpr),
      light: makeSprite('#7FA6D6', dpr),
      lightIce: makeSprite('#4A8FD1', dpr),
    };

    let w = 0, h = 0;
    const flakes: Flake[] = [];
    const minis: Mini[] = [];
    const cracks: Crack[] = [];
    const rings: Ring[] = [];
    const sparks: Spark[] = [];

    const makeFlake = (y?: number): Flake => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      size: 9 + Math.random() * 13, // px across
      vy: 16 + Math.random() * 22, // px per second — slow, calm fall
      sway: 10 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.8,
      a: 0.35 + Math.random() * 0.35,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // A light touch: ~12 on phones, up to ~24 on big screens
      const target = Math.round(Math.min(w < 768 ? 12 : 24, (w * h) / 45000));
      if (flakes.length > target) flakes.length = target;
      while (flakes.length < target) flakes.push(makeFlake());
    };

    const burst = (x: number, y: number) => {
      // Ice cracks: jagged lines radiating out
      const nCracks = 5 + Math.floor(Math.random() * 3);
      for (let i = 0; i < nCracks; i++) {
        const ang = (i / nCracks) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        const len = 22 + Math.random() * 26;
        const pts = [0, 0];
        let cx = 0, cy = 0, a = ang;
        for (let s = 1; s <= 4; s++) {
          a += (Math.random() - 0.5) * 0.7;
          cx += Math.cos(a) * (len / 4);
          cy += Math.sin(a) * (len / 4);
          pts.push(cx, cy);
        }
        cracks.push({ x, y, pts, life: 0, max: 0.7 });
      }
      rings.push({ x, y, life: 0, max: 0.6 });
      // Mini snowflakes spinning outward
      const nMini = 7 + Math.floor(Math.random() * 3);
      for (let i = 0; i < nMini; i++) {
        const ang = (i / nMini) * Math.PI * 2 + Math.random() * 0.5;
        const sp = 70 + Math.random() * 110;
        minis.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 30, size: 7 + Math.random() * 7, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 9, life: 0, max: 0.9 + Math.random() * 0.5 });
      }
      // Twinkles around the hit point
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const d = 14 + Math.random() * 26;
        sparks.push({ x: x + Math.cos(ang) * d, y: y + Math.sin(ang) * d, size: 4 + Math.random() * 4, delay: Math.random() * 0.15, life: 0, max: 0.45 });
      }
      if (minis.length > 80) minis.splice(0, minis.length - 80);
      if (cracks.length > 40) cracks.splice(0, cracks.length - 40);
      if (rings.length > 8) rings.splice(0, rings.length - 8);
      if (sparks.length > 40) sparks.splice(0, sparks.length - 40);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      burst(e.clientX, e.clientY);
    };

    const drawSprite = (img: HTMLCanvasElement, x: number, y: number, size: number, rot: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
    };

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const light = root.classList.contains('light') || root.getAttribute('data-theme') === 'light';
      const flakeImg = light ? sprites.light : sprites.dark;
      const iceImg = light ? sprites.lightIce : sprites.darkIce;
      const ice = light ? '74, 143, 209' : '207, 239, 255';

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Snowfall
      for (const f of flakes) {
        f.phase += dt * 0.8;
        f.y += f.vy * dt;
        f.x += Math.sin(f.phase) * f.sway * dt;
        f.rot += f.vr * dt;
        if (f.y > h + 20) Object.assign(f, makeFlake(-20));
        if (f.x < -20) f.x = w + 20;
        else if (f.x > w + 20) f.x = -20;
        drawSprite(flakeImg, f.x, f.y, f.size, f.rot, f.a);
      }

      // Click: frost ring
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        const t = r.life / r.max;
        if (t >= 1) { rings.splice(i, 1); continue; }
        const ease = 1 - (1 - t) * (1 - t);
        ctx.globalAlpha = (1 - t) * 0.7;
        ctx.strokeStyle = `rgb(${ice})`;
        ctx.lineWidth = 2.2 * (1 - t) + 0.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 8 + ease * 46, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Click: ice cracks (grow fast, then fade)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = cracks.length - 1; i >= 0; i--) {
        const c = cracks[i];
        c.life += dt;
        const t = c.life / c.max;
        if (t >= 1) { cracks.splice(i, 1); continue; }
        const grow = Math.min(1, c.life / 0.12);
        const segs = (c.pts.length / 2 - 1) * grow;
        ctx.globalAlpha = t < 0.35 ? 0.95 : (1 - t) / 0.65 * 0.95;
        ctx.strokeStyle = `rgb(${ice})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        for (let s = 1; s <= Math.ceil(segs); s++) {
          const k = Math.min(1, segs - (s - 1));
          const px = c.pts[(s - 1) * 2], py = c.pts[(s - 1) * 2 + 1];
          const nx = c.pts[s * 2], ny = c.pts[s * 2 + 1];
          ctx.lineTo(c.x + px + (nx - px) * k, c.y + py + (ny - py) * k);
        }
        ctx.stroke();
      }

      // Click: sparkles (4-point twinkle)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        const t = (s.life - s.delay) / s.max;
        if (t >= 1) { sparks.splice(i, 1); continue; }
        if (t < 0) continue;
        const k = Math.sin(t * Math.PI);
        const len = s.size * k;
        ctx.globalAlpha = k;
        ctx.strokeStyle = light ? `rgb(${ice})` : '#FFFFFF';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.x - len, s.y); ctx.lineTo(s.x + len, s.y);
        ctx.moveTo(s.x, s.y - len); ctx.lineTo(s.x, s.y + len);
        ctx.stroke();
      }

      // Click: mini snowflakes spinning out, then drifting down
      for (let i = minis.length - 1; i >= 0; i--) {
        const m = minis[i];
        m.life += dt;
        const t = m.life / m.max;
        if (t >= 1) { minis.splice(i, 1); continue; }
        m.vx *= 1 - 2.4 * dt;
        m.vy = m.vy * (1 - 2.4 * dt) + 60 * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.rot += m.vr * dt;
        m.vr *= 1 - 1.5 * dt;
        const scale = t < 0.15 ? t / 0.15 : 1;
        drawSprite(iceImg, m.x, m.y, m.size * scale, m.rot, (1 - t) * 0.95);
      }

      ctx.globalAlpha = 1;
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
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [off]);

  if (off) return null;
  return <canvas ref={ref} aria-hidden="true" className="snow-layer pointer-events-none fixed inset-0 z-[45]" />;
}
