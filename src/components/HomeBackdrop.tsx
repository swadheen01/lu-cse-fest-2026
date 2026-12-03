import type { ReactNode } from 'react';
import { Atom, Ball, Crosshair, MiniPad, RunLayer, type Run } from './SegmentBackdrop';

/**
 * Homepage hero background: a mix of every segment's motifs (code, football,
 * crosshair, gamepad, atom) drifting from side to side in two depth layers,
 * shifting with the cursor. Faded out behind the centred hero text.
 */
const token = (t: string, color: string, rem: number, opacity: number): ReactNode => (
  <span className="block font-mono font-bold whitespace-nowrap" style={{ color, fontSize: `${rem}rem`, opacity }}>{t}</span>
);

const FAR: Run[] = [
  { y: 10, dur: 46, phase: 0.05, node: token('#include <bits/stdc++.h>', '#38BDF8', 0.8, 0.16) },
  { y: 24, dur: 40, phase: 0.55, rev: true, node: token('O(n log n)', '#F5A623', 0.85, 0.16) },
  { y: 40, dur: 52, phase: 0.3, node: token('dp[i][j] = max(…)', '#38BDF8', 0.8, 0.14) },
  { y: 58, dur: 44, phase: 0.75, rev: true, node: token('while (t--)', '#F5A623', 0.85, 0.15) },
  { y: 74, dur: 50, phase: 0.15, node: token('vector<int> adj[N];', '#38BDF8', 0.8, 0.14) },
  { y: 90, dur: 42, phase: 0.62, rev: true, node: token('return 0;', '#E8431A', 0.85, 0.15) },
];

const NEAR: Run[] = [
  { y: 16, dur: 26, phase: 0.2, node: token('C++', '#F5A623', 1.3, 0.24) },
  { y: 30, dur: 22, phase: 0.7, rev: true, node: <span className="block opacity-40"><Ball size={46} color="#10B981" /></span> },
  { y: 48, dur: 30, phase: 0.45, node: token('Python', '#38BDF8', 1.2, 0.22) },
  { y: 64, dur: 24, phase: 0.05, rev: true, node: <span className="block opacity-40"><Crosshair size={42} color="#E8431A" /></span> },
  { y: 80, dur: 28, phase: 0.85, node: <span className="block opacity-35"><MiniPad size={58} color="#A855F7" /></span> },
  { y: 36, dur: 34, phase: 0.95, node: <span className="block opacity-35"><Atom size={40} color="#38BDF8" /></span> },
  { y: 86, dur: 25, phase: 0.35, rev: true, node: token('Java', '#F5A623', 1.15, 0.22) },
];

export default function HomeBackdrop() {
  const mask = 'radial-gradient(ellipse 38% 46% at 50% 52%, transparent 30%, #000 85%)';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <RunLayer runs={FAR} depth={-14} />
      <RunLayer runs={NEAR} depth={-36} />
    </div>
  );
}
