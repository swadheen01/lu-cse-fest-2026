'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useContent } from './ContentProvider';
import SectionHeading from './ui/SectionHeading';
import SegmentRegisterButton from './SegmentRegisterButton';
import { CATEGORY_META, segmentFee, segmentHref, type SegmentCategory } from '@/lib/data';

type FilterKey = 'all' | SegmentCategory;

export default function SegmentsGrid() {
  const content = useContent();
  const segments = content.segments;
  const [active, setActive] = useState<FilterKey>('all');

  const filters = useMemo(() => {
    const cats = Array.from(new Set(segments.map((s) => s.category)));
    return [
      { key: 'all' as FilterKey, label: 'All', count: segments.length },
      ...cats.map((c) => ({ key: c as FilterKey, label: CATEGORY_META[c].label, count: segments.filter((s) => s.category === c).length })),
    ];
  }, [segments]);

  const filtered = active === 'all' ? segments : segments.filter((s) => s.category === active);

  return (
    <section id="segments" className="relative w-full py-24 bg-[#0D0F1A] overflow-hidden">
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[900px] h-[500px] opacity-10 blur-[160px]" style={{ background: '#F5A623' }} />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={`${segments.length} Segments`}
          title={<>Official Fest <span className="lux-gold">Segments</span></>}
        />

        <div className="mt-10 mb-12 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Filter segments">
          {filters.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={active === f.key}
              onClick={() => setActive(f.key)}
              className={`px-4 py-2 rounded-full text-xs font-mono font-bold tracking-wider transition-all ${
                active === f.key ? 'btn-lux' : 'btn-ghost'
              }`}
            >
              {f.label} <span className="opacity-60">{f.count}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((s) => (
            <article
              key={s.slug}
              className={`lux-card lux-hover rounded-3xl sm:rounded-[28px] p-5 sm:p-7 flex flex-col ${s.isFlagship ? 'md:col-span-2 lg:col-span-2' : ''}`}
              style={{ ['--lux-accent' as string]: s.accent }}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: `${s.accent}14`, boxShadow: `inset 0 0 0 1px ${s.accent}33` }}>
                  {s.emoji}
                </span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {s.isFlagship && (
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#F5A623]/15 text-[#F5A623]">★ Flagship</span>
                  )}
                  {!(s.isFlagship && /flagship/i.test(s.categoryLabel)) && (
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ color: s.accent, background: `${s.accent}14` }}>
                      {s.categoryLabel}
                    </span>
                  )}
                </div>
              </div>

              <h3 className={`mt-5 sm:mt-6 font-black text-white font-display leading-tight ${s.isFlagship ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
                {s.isFlagship ? s.title : s.shortTitle}
              </h3>
              {s.tagline && <p className="mt-2 text-sm text-slate-400">{s.tagline}</p>}

              <dl className="mt-5 sm:mt-6 grid grid-cols-2 gap-2.5">
                <div className="lux-spec"><dt>Fee</dt><dd className="font-mono">{segmentFee(content, s)}</dd></div>
                <div className="lux-spec"><dt>Team</dt><dd>{s.teamSize}</dd></div>
              </dl>

              <div className="mt-auto pt-5 sm:pt-6 flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">Prize Pool</span>
                  <span className="text-xl sm:text-2xl font-black font-mono lux-gold whitespace-nowrap">{s.prizePool}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={segmentHref(s)} aria-label={`${s.shortTitle} details`} className="btn-ghost w-11 h-11 rounded-xl flex items-center justify-center">
                    <ArrowUpRight size={17} />
                  </Link>
                  <SegmentRegisterButton segment={s} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
