import type { CSSProperties, ReactNode } from 'react';
import type { Segment } from '@/lib/data';

/**
 * Decorative, segment-themed background art (original vector artwork, no
 * third-party characters or logos). Place inside a `relative` container and
 * put the real content above it (`relative z-[1]`).
 *
 * Motion (pure CSS, server-safe):
 *  - "runners" drift from one side to the other (some rows reversed), in a
 *    near and a far layer;
 *  - every layer shifts with the cursor (parallax) via the --px / --py
 *    variables set on <html> by <PointerParallax />.
 *
 *   code      → programming-language names running across (IUPC)
 *   shooter   → tactical helmet + sweeping crosshairs & tracers (PUBG)
 *   football  → pitch markings + rolling balls (FIFA / eFootball)
 *   research  → network graph + drifting atoms & data packets (poster)
 *   festival  → drifting confetti (Festival Arena)
 *   gaming    → gamepad + controller glyphs (any other e-sport)
 */
export type BackdropTheme = 'code' | 'shooter' | 'football' | 'research' | 'festival' | 'gaming';

export function backdropTheme(s: Pick<Segment, 'slug' | 'category'>): BackdropTheme {
  const slug = s.slug.toLowerCase();
  if (slug === 'iupc' || /programming|code|hackathon|ctf/.test(slug)) return 'code';
  if (/pubg|free-?fire|cod|valorant|battle/.test(slug)) return 'shooter';
  if (/fifa|football|soccer/.test(slug)) return 'football';
  if (/poster|research|project|paper/.test(slug)) return 'research';
  if (s.category === 'national') return 'code';
  if (s.category === 'divisional') return 'research';
  if (s.category === 'esports') return 'gaming';
  return 'festival';
}

interface Props {
  segment: Pick<Segment, 'slug' | 'category' | 'accent'>;
  /** card: subtle art in a corner · hero: page header (art sized to height, softer) */
  variant?: 'card' | 'hero';
  /** Where the readable content sits: art fades out there. */
  focus?: 'left' | 'center';
  className?: string;
}

// ── Motion building blocks ───────────────────────────────────────────────────

/** One drifting item. `y` = vertical position (%), `dur` = seconds per crossing, `phase` = 0..1 start offset. */
export interface Run {
  y: number;
  dur: number;
  phase: number;
  rev?: boolean;
  node: ReactNode;
}

/** A parallax layer (moves with the cursor by `depth` px) holding drifting runners. */
export function RunLayer({ runs, depth, className = '' }: { runs: Run[]; depth: number; className?: string }) {
  return (
    <div className={`sb-depth absolute inset-0 ${className}`} style={{ ['--d' as string]: `${depth}px` }}>
      {runs.map((r, i) => (
        <span
          key={i}
          className={`sb-run${r.rev ? ' sb-rev' : ''}`}
          style={{ top: `${r.y}%`, animationDuration: `${r.dur}s`, animationDelay: `${-r.phase * r.dur}s` }}
        >
          <span className="sb-run-item">{r.node}</span>
        </span>
      ))}
    </div>
  );
}

/** Static art that only follows the cursor. */
function Depth({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <div className="sb-depth absolute inset-0" style={{ ['--d' as string]: `${depth}px` }}>
      {children}
    </div>
  );
}

// ── Small icons used by the runners ─────────────────────────────────────────

export function Ball({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="-36 -36 72 72" className="sb-spin block" fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round">
      <circle r="33" fill={color} fillOpacity=".12" />
      <path d="M0-12 11.4-3.7 7.1 9.7H-7.1L-11.4-3.7Z" fill={color} fillOpacity=".45" />
      <path d="M0-12V-33M11.4-3.7 31-10M7.1 9.7 19 26.5M-7.1 9.7-19 26.5M-11.4-3.7-31-10" />
    </svg>
  );
}

export function Crosshair({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" className="block" fill="none" stroke={color} strokeWidth="2">
      <circle r="18" />
      <circle r="2.6" fill={color} />
      <path d="M0-28v12M0 16v12M-28 0h12M16 0h12" />
    </svg>
  );
}

function Tracer({ width, color }: { width: number; color: string }) {
  return <span className="block h-[2px] rounded-full" style={{ width, background: `linear-gradient(90deg, transparent, ${color})` }} />;
}

export function Atom({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" className="sb-spin-slow block" fill="none" stroke={color} strokeWidth="1.8">
      <ellipse rx="26" ry="9" />
      <ellipse rx="26" ry="9" transform="rotate(60)" />
      <ellipse rx="26" ry="9" transform="rotate(120)" />
      <circle r="4" fill={color} />
    </svg>
  );
}

export function MiniPad({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 170 105" className="block" fill="none" stroke={color} strokeWidth="5" strokeLinejoin="round">
      <path d="M30 4h110c22 0 30 18 32 40l2 30c2 22-18 34-32 18l-18-20H46L28 92C14 108-6 96-4 74l2-30C0 22 8 4 30 4z" fill={color} fillOpacity=".12" />
      <path d="M44 34v28M30 48h28" strokeLinecap="round" />
      <circle cx="122" cy="40" r="6" fill={color} />
      <circle cx="138" cy="56" r="6" fill={color} />
    </svg>
  );
}

function Confetti({ w, h, color, round }: { w: number; h: number; color: string; round?: boolean }) {
  return <span className="sb-spin block" style={{ width: w, height: h, background: color, borderRadius: round ? 9999 : 2 }} />;
}

const word = (t: string, color: string, rem: number, opacity: number) => (
  <span className="block font-mono font-bold whitespace-nowrap" style={{ color, fontSize: `${rem}rem`, opacity }}>{t}</span>
);

// ── Theme art ───────────────────────────────────────────────────────────────

const LANGS = ['C++', 'Python', 'Java', 'Kotlin', 'C', '#include', 'O(n log n)', 'Rust', 'Go', '{ }', 'JavaScript', 'dp[i][j]', 'while(t--)', 'BFS', 'vector<int>', 'return 0;'];

function CodeArt({ accent, hero }: { accent: string; hero: boolean }) {
  const palette = [accent, '#38BDF8', '#F5A623'];
  const rows = hero ? 9 : 6;
  const far: Run[] = [];
  const near: Run[] = [];
  for (let i = 0; i < rows; i++) {
    const y = 6 + (i * 88) / (rows - 1);
    // far: small, slow, faint
    far.push({ y, dur: 34 + (i % 3) * 6, phase: (i * 0.37) % 1, rev: i % 2 === 1, node: word(LANGS[(i * 3) % LANGS.length], palette[(i + 1) % 3], (hero ? 0.8 : 0.62), hero ? 0.14 : 0.1) });
    // near: larger, faster
    near.push({ y: y + 4, dur: 20 + (i % 4) * 4, phase: (i * 0.61 + 0.2) % 1, rev: i % 2 === 0, node: word(LANGS[(i * 3 + 1) % LANGS.length], palette[i % 3], (hero ? 1.15 : 0.85), hero ? 0.24 : 0.17) });
  }
  return (
    <>
      <RunLayer runs={far} depth={-10} />
      <RunLayer runs={near} depth={-26} />
    </>
  );
}

function ShooterArt({ accent, fit, hero }: { accent: string; fit?: string; hero: boolean }) {
  const runs: Run[] = [
    { y: 22, dur: 9, phase: 0.1, node: <Crosshair size={hero ? 54 : 40} color={accent} /> },
    { y: 70, dur: 12, phase: 0.6, rev: true, node: <Crosshair size={hero ? 40 : 30} color={accent} /> },
    { y: 38, dur: 2.6, phase: 0.2, node: <Tracer width={hero ? 120 : 80} color={accent} /> },
    { y: 58, dur: 3.2, phase: 0.7, node: <Tracer width={hero ? 90 : 60} color="#F5A623" /> },
    { y: 84, dur: 2.9, phase: 0.45, node: <Tracer width={hero ? 110 : 70} color={accent} /> },
  ];
  return (
    <>
      <Depth depth={-8}>
        {/* topographic contour lines: own <svg> so the sway is a GPU transform, not an SVG repaint */}
        <svg className="sb-sway absolute inset-0 w-full h-full" viewBox="0 0 400 260" preserveAspectRatio={fit ?? 'xMaxYMid slice'} fill="none" aria-hidden="true">
          <g stroke={accent} strokeOpacity=".14" strokeWidth="1">
            <path d="M-10 210c60-30 110 10 170-14s90-60 150-40 80 10 100 0" />
            <path d="M-10 236c70-26 120 6 180-12s100-46 150-30 70 8 90 0" />
            <path d="M-10 184c50-34 100 12 160-16s80-70 140-52 90 12 120 2" />
          </g>
        </svg>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 260" preserveAspectRatio={fit ?? 'xMaxYMid slice'} fill="none" aria-hidden="true">
          {/* tactical helmet (original silhouette) */}
          <g transform="translate(212 34)" stroke={accent} strokeLinejoin="round">
            <path
              d="M14 128C14 62 58 18 110 18s96 44 96 110v14c0 6-5 10-11 10h-23v-24c0-8-6-13-14-13H62c-8 0-14 5-14 13v24H25c-6 0-11-4-11-10z"
              fill={accent}
              fillOpacity=".13"
              strokeOpacity=".45"
              strokeWidth="2"
            />
            <path d="M30 92c50-22 110-22 160 0l-4 18c-46-18-106-18-152 0z" fill={accent} fillOpacity=".2" strokeOpacity=".4" strokeWidth="1.6" />
            <ellipse cx="82" cy="96" rx="20" ry="9" fill="#0D0F1A" fillOpacity=".35" strokeOpacity=".45" />
            <ellipse cx="138" cy="96" rx="20" ry="9" fill="#0D0F1A" fillOpacity=".35" strokeOpacity=".45" />
            <rect x="98" y="34" width="24" height="14" rx="3" fill={accent} fillOpacity=".22" strokeOpacity=".45" strokeWidth="1.4" />
            <path d="M22 124h30M168 124h30" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
            <circle cx="40" cy="138" r="2.6" fill={accent} fillOpacity=".5" stroke="none" />
            <circle cx="180" cy="138" r="2.6" fill={accent} fillOpacity=".5" stroke="none" />
            <path d="M48 152c10 34 34 52 62 52s52-18 62-52" strokeOpacity=".3" strokeWidth="2" strokeDasharray="5 5" />
          </g>
        </svg>
      </Depth>
      <RunLayer runs={runs} depth={-24} className="opacity-45" />
    </>
  );
}

function FootballArt({ accent, fit, hero }: { accent: string; fit?: string; hero: boolean }) {
  const runs: Run[] = [
    { y: 30, dur: 8, phase: 0.15, node: <Ball size={hero ? 64 : 46} color={accent} /> },
    { y: 74, dur: 11, phase: 0.55, rev: true, node: <Ball size={hero ? 42 : 30} color={accent} /> },
    { y: 52, dur: 15, phase: 0.85, node: <Ball size={hero ? 28 : 22} color="#F5A623" /> },
  ];
  return (
    <>
      <Depth depth={-8}>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 260" preserveAspectRatio={fit ?? 'xMidYMid slice'} fill="none" aria-hidden="true">
          <g stroke={accent} strokeOpacity=".22" strokeWidth="1.5">
            <rect x="14" y="14" width="372" height="232" rx="4" />
            <path d="M200 14v232" />
            <circle cx="200" cy="130" r="38" />
            <circle cx="200" cy="130" r="2.5" fill={accent} fillOpacity=".4" />
            <rect x="14" y="72" width="54" height="116" />
            <rect x="14" y="104" width="20" height="52" />
            <rect x="332" y="72" width="54" height="116" />
            <rect x="366" y="104" width="20" height="52" />
            <path d="M68 108a26 26 0 0 1 0 44M332 108a26 26 0 0 0 0 44" />
          </g>
        </svg>
      </Depth>
      <RunLayer runs={runs} depth={-26} className="opacity-70" />
    </>
  );
}

function ResearchArt({ accent, fit, hero }: { accent: string; fit?: string; hero: boolean }) {
  const nodes: [number, number][] = [[250, 60], [310, 40], [350, 100], [290, 130], [230, 150], [330, 190], [380, 150]];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [3, 5], [2, 6], [5, 6]];
  const dot = (c: string, s: number) => <span className="block rounded-full" style={{ width: s, height: s, background: c, boxShadow: `0 0 10px ${c}` }} />;
  const runs: Run[] = [
    { y: 18, dur: 18, phase: 0.2, node: <Atom size={hero ? 52 : 38} color={accent} /> },
    { y: 66, dur: 24, phase: 0.7, rev: true, node: <Atom size={hero ? 40 : 30} color="#38BDF8" /> },
    { y: 40, dur: 7, phase: 0.1, node: dot(accent, 6) },
    { y: 82, dur: 9, phase: 0.5, rev: true, node: dot('#F5A623', 5) },
    { y: 55, dur: 6, phase: 0.8, node: dot('#38BDF8', 5) },
  ];
  return (
    <>
      <Depth depth={-8}>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 260" preserveAspectRatio={fit ?? 'xMaxYMid slice'} fill="none" aria-hidden="true">
          <g stroke={accent} strokeOpacity=".3" strokeWidth="1.4">
            {edges.map(([a, b]) => (
              <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} className="sb-dash" />
            ))}
          </g>
          {nodes.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 7 : 4.5} fill={accent} fillOpacity=".3" stroke={accent} strokeOpacity=".5" />
          ))}
          <g stroke={accent} strokeOpacity=".24" strokeWidth="1.5" transform="translate(70 190)">
            <path d="M0-26 22.5-13v26L0 26-22.5 13v-26Z" />
            <circle r="13" />
            <path d="M22.5-13 50-26l22.5 13v26L50 26l-27.5-13" />
          </g>
        </svg>
      </Depth>
      <RunLayer runs={runs} depth={-24} className="opacity-60" />
    </>
  );
}

function FestivalArt({ accent, hero }: { accent: string; hero: boolean }) {
  const colors = [accent, '#F5A623', '#38BDF8', '#E8431A', '#A855F7'];
  const k = hero ? 1.3 : 1;
  const runs: Run[] = Array.from({ length: hero ? 14 : 10 }, (_, i) => ({
    y: 6 + ((i * 37) % 90),
    dur: 10 + (i % 5) * 3,
    phase: (i * 0.29) % 1,
    rev: i % 3 === 0,
    node: <Confetti w={(i % 3 === 0 ? 8 : 14) * k} h={(i % 3 === 0 ? 8 : 5) * k} round={i % 3 === 0} color={colors[i % 5]} />,
  }));
  return <RunLayer runs={runs} depth={-22} className="opacity-50" />;
}

function GamingArt({ accent, fit, hero }: { accent: string; fit?: string; hero: boolean }) {
  const glyphs = ['△', '○', '✕', '□'];
  const runs: Run[] = glyphs.flatMap((g, i) => [
    { y: 14 + i * 22, dur: 12 + i * 3, phase: (i * 0.31) % 1, rev: i % 2 === 1, node: word(g, i % 2 ? '#38BDF8' : accent, hero ? 1.5 : 1.1, 0.35) },
  ]);
  runs.push({ y: 60, dur: 20, phase: 0.4, rev: true, node: <MiniPad size={hero ? 70 : 50} color={accent} /> });
  return (
    <>
      <Depth depth={-8}>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 260" preserveAspectRatio={fit ?? 'xMaxYMid slice'} fill="none" aria-hidden="true">
          <g transform="translate(240 70)" stroke={accent} strokeOpacity=".45" strokeWidth="2" strokeLinejoin="round">
            <path d="M30 20h90c22 0 34 18 38 44l6 40c3 18-14 28-28 16l-24-22H58l-24 22c-14 12-31 2-28-16l6-40c4-26 16-44 38-44z" fill={accent} fillOpacity=".12" />
            <path d="M44 50v24M32 62h24" strokeLinecap="round" />
            <circle cx="112" cy="54" r="5" fill={accent} fillOpacity=".4" />
            <circle cx="126" cy="68" r="5" fill={accent} fillOpacity=".4" />
          </g>
        </svg>
      </Depth>
      <RunLayer runs={runs} depth={-24} className="opacity-60" />
    </>
  );
}

export default function SegmentBackdrop({ segment, variant = 'card', focus = 'left', className = '' }: Props) {
  const theme = backdropTheme(segment);
  const hero = variant === 'hero';
  const accent = segment.accent || '#38BDF8';
  // Fade the art out where the text sits (left column, or the centre of a centred header)
  const gradient = focus === 'center'
    ? 'radial-gradient(ellipse 46% 58% at 50% 50%, transparent 35%, #000 100%)'
    : hero
      ? 'linear-gradient(90deg, transparent 20%, #000 75%)'
      : 'linear-gradient(100deg, transparent 15%, #000 70%)';
  const style: CSSProperties = { borderRadius: 'inherit', maskImage: gradient, WebkitMaskImage: gradient, opacity: hero && theme !== 'code' ? 0.6 : 1 };
  // In a page header the static art is sized to the header height instead of filling its width
  const fit = hero && theme !== 'football' ? 'xMaxYMid meet' : undefined;

  return (
    <div aria-hidden="true" className={`sb-root pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={style} data-theme-art={theme}>
      {theme === 'code' && <CodeArt accent={accent} hero={hero} />}
      {theme === 'shooter' && <ShooterArt accent={accent} fit={fit} hero={hero} />}
      {theme === 'football' && <FootballArt accent={accent} fit={fit} hero={hero} />}
      {theme === 'research' && <ResearchArt accent={accent} fit={fit} hero={hero} />}
      {theme === 'festival' && <FestivalArt accent={accent} hero={hero} />}
      {theme === 'gaming' && <GamingArt accent={accent} fit={fit} hero={hero} />}
    </div>
  );
}
