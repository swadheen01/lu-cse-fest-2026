import { getSiteContent } from '@/lib/content/store';
import type { TimelineItem } from '@/lib/data';

/** "Jan 15, 2027" → { month: 'Jan', day: '15' }; anything else is shown as-is. */
function splitDate(date: string) {
  const m = date.match(/^\s*([A-Za-z]{3})[A-Za-z]*\.?\s+(\d{1,2})\b/);
  return m ? { month: m[1].toUpperCase(), day: m[2].padStart(2, '0') } : null;
}

type Kind = 'normal' | 'day1' | 'day2';
const kindOf = (i: number, n: number): Kind => (i === n - 1 ? 'day2' : i === n - 2 ? 'day1' : 'normal');
const KIND_COLOR: Record<Kind, string> = { normal: '#38BDF8', day1: '#38BDF8', day2: '#F5A623' };

function DateTile({ item, kind, size = 'lg' }: { item: TimelineItem; kind: Kind; size?: 'lg' | 'sm' }) {
  const d = splitDate(item.date);
  const dim = size === 'lg' ? 'w-16 h-16' : 'w-14 h-14';
  const fest = kind !== 'normal';
  return (
    <div
      className={`tl-tile relative ${dim} rounded-2xl flex flex-col items-center justify-center border font-mono leading-none ${
        kind === 'day2'
          ? 'tl-tile-gold border-[#F5A623] text-[#0D0F1A]'
          : kind === 'day1'
          ? 'tl-tile-cyan border-[#38BDF8] text-[#0D0F1A]'
          : 'bg-[#161D2E] border-slate-700 text-white'
      }`}
      data-preserve-color={fest ? 'true' : undefined}
    >
      {fest && <span className="tl-ping absolute inset-0 rounded-2xl" style={{ ['--tl-c' as string]: KIND_COLOR[kind] }} aria-hidden="true" />}
      {d ? (
        <>
          <span className={`font-black ${size === 'lg' ? 'text-2xl' : 'text-xl'}`}>{d.day}</span>
          <span className={`mt-1 text-[9px] font-bold tracking-[0.2em] ${fest ? '' : 'text-[#F5A623]'}`}>{d.month}</span>
        </>
      ) : (
        <span className="px-1 text-[9px] font-bold text-center">{item.date}</span>
      )}
    </div>
  );
}

function Tag({ kind }: { kind: Kind }) {
  if (kind === 'normal') return null;
  return (
    <span
      className={`inline-block mb-1.5 text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
        kind === 'day2' ? 'bg-[#F5A623]/15 text-[#F5A623]' : 'bg-[#38BDF8]/15 text-[#38BDF8]'
      }`}
    >
      {kind === 'day2' ? 'Day 2 · Finale' : 'Day 1'}
    </span>
  );
}

export default async function TimelineSection() {
  const TIMELINE = (await getSiteContent()).timeline;
  const n = TIMELINE.length;
  if (n === 0) return null;

  return (
    <section id="timeline" className="relative py-14 sm:py-20 px-4 bg-[#0D0F1A] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-15" style={{ background: 'radial-gradient(circle at 50% 45%, #1E4BAE 0%, transparent 60%)' }} />

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-10 sm:mb-14">
          <p className="text-[#38BDF8] uppercase tracking-widest text-[11px] font-semibold mb-1 font-mono">Schedule</p>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-display">
            Master <span className="text-[#F5A623]">Timeline</span>
          </h2>
          <div className="mx-auto mt-2 h-0.5 w-12 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
        </div>

        {/* ── Desktop: horizontal data-flow pipeline, cards alternate above / below ── */}
        <div
          className="hidden lg:grid gap-y-5"
          style={{ gridTemplateColumns: `repeat(${n * 2}, minmax(0, 1fr))`, gridTemplateRows: 'auto 64px auto' }}
        >
          {/* Flowing bus between the first and last node */}
          <div className="relative self-center h-[3px]" style={{ gridRow: 2, gridColumn: '1 / -1', marginInline: `calc(100% / ${n * 2})` }} aria-hidden="true">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#F5A623] to-[#E8431A] opacity-25" />
            <div className="tl-flow-x absolute inset-0 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#F5A623] to-[#E8431A]" />
            {[0, 1, 2].map((k) => (
              <span key={k} className="tl-packet-x" style={{ animationDelay: `${-k * 2.4}s` }} />
            ))}
          </div>

          {TIMELINE.map((item, i) => {
            const kind = kindOf(i, n);
            const above = i % 2 === 0;
            const start = Math.max(1, 2 * i);
            const end = Math.min(2 * n + 1, 2 * i + 4);
            return [
              <div key={`node-${i}`} className="relative z-10 flex items-center justify-center" style={{ gridRow: 2, gridColumn: `${2 * i + 1} / ${2 * i + 3}` }}>
                <span
                  className={`absolute left-1/2 -translate-x-1/2 w-px h-5 ${above ? 'bottom-full' : 'top-full'}`}
                  style={{ background: `linear-gradient(${above ? 'to top' : 'to bottom'}, ${KIND_COLOR[kind]}, transparent)` }}
                  aria-hidden="true"
                />
                <DateTile item={item} kind={kind} />
              </div>,
              <div
                key={`card-${i}`}
                className={`px-1.5 flex ${above ? 'items-end' : 'items-start'}`}
                style={{ gridRow: above ? 1 : 3, gridColumn: `${start} / ${end}` }}
              >
                <div
                  className={`lux-card w-full rounded-xl px-3.5 py-3 text-center ${kind === 'day2' ? 'tl-card-gold' : ''}`}
                  style={{ ['--lux-accent' as string]: KIND_COLOR[kind] }}
                >
                  <Tag kind={kind} />
                  <h3 className="text-sm font-bold text-white font-display leading-snug">{item.title}</h3>
                  {item.description && <p className="mt-1 text-xs text-slate-400 leading-snug">{item.description}</p>}
                </div>
              </div>,
            ];
          })}
        </div>

        {/* ── Mobile / tablet: vertical pipeline ── */}
        <div className="lg:hidden relative max-w-xl mx-auto">
          <div className="absolute left-7 top-7 bottom-7 w-[3px] -translate-x-1/2" aria-hidden="true">
            <div className="absolute inset-0 rounded-full bg-gradient-to-b from-[#38BDF8] via-[#F5A623] to-[#E8431A] opacity-25" />
            <div className="tl-flow-y absolute inset-0 rounded-full bg-gradient-to-b from-[#38BDF8] via-[#F5A623] to-[#E8431A]" />
            {[0, 1].map((k) => (
              <span key={k} className="tl-packet-y" style={{ animationDelay: `${-k * 3}s` }} />
            ))}
          </div>
          <ol className="space-y-3">
            {TIMELINE.map((item, i) => {
              const kind = kindOf(i, n);
              return (
                <li key={`${item.title}-${i}`} className="relative flex items-center gap-4">
                  <div className="relative z-10 shrink-0"><DateTile item={item} kind={kind} size="sm" /></div>
                  <div className={`lux-card flex-1 rounded-xl px-4 py-3 ${kind === 'day2' ? 'tl-card-gold' : ''}`} style={{ ['--lux-accent' as string]: KIND_COLOR[kind] }}>
                    <Tag kind={kind} />
                    <h3 className="text-sm font-bold text-white font-display leading-snug">{item.title}</h3>
                    {item.description && <p className="mt-0.5 text-xs text-slate-400 leading-snug">{item.description}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
