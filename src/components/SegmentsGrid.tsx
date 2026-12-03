'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useContent } from './ContentProvider';
import SectionHeading from './ui/SectionHeading';
import SegmentBackdrop from './SegmentBackdrop';
import { CATEGORY_META, segmentHref, type SegmentCategory } from '@/lib/data';

type FilterKey = 'all' | SegmentCategory;

/** Homepage overview: name + a few basics per segment. Full details live on each segment page. */
export default function SegmentsGrid() {
  const { segments } = useContent();
  const [active, setActive] = useState<FilterKey>('all');

  const filters = useMemo(() => {
    const cats = Array.from(new Set(segments.map((s) => s.category)));
    return [
      { key: 'all' as FilterKey, label: 'All' },
      ...cats.map((c) => ({ key: c as FilterKey, label: CATEGORY_META[c].label })),
    ];
  }, [segments]);

  const filtered = active === 'all' ? segments : segments.filter((s) => s.category === active);

  return (
    <section id="segments" className="relative w-full py-24 bg-[#0D0F1A] overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Events" title={<>Fest <span className="lux-gold">Segments</span></>} />

        {filters.length > 2 && (
          <div className="mt-8 mb-10 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Filter segments">
            {filters.map((f) => (
              <button
                key={f.key}
                role="tab"
                aria-selected={active === f.key}
                onClick={() => setActive(f.key)}
                className={`px-4 py-2 rounded-full text-xs font-mono font-bold tracking-wider transition-all ${active === f.key ? 'btn-lux' : 'btn-ghost'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filtered.map((s) => (
            <Link
              key={s.slug}
              href={segmentHref(s)}
              className={`group lux-card lux-hover rounded-3xl overflow-hidden flex flex-col p-6 sm:p-7 ${s.isFlagship ? 'sm:col-span-2 min-h-[230px]' : 'min-h-[210px]'}`}
              style={{ ['--lux-accent' as string]: s.accent }}
            >
              <SegmentBackdrop segment={s} />

              <div className="relative z-[1] flex items-center gap-2.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ color: s.accent, background: `${s.accent}18` }}>
                  {s.isFlagship ? '★ National' : s.categoryLabel}
                </span>
              </div>

              <h3 className={`relative z-[1] mt-5 font-black text-white font-display leading-tight ${s.isFlagship ? 'text-2xl sm:text-4xl max-w-xl' : 'text-xl sm:text-2xl'}`}>
                {s.isFlagship ? s.title : s.shortTitle}
              </h3>
              {s.tagline && <p className="relative z-[1] mt-1.5 text-sm text-slate-400">{s.tagline}</p>}

              <div className="relative z-[1] mt-auto pt-6 flex items-end justify-between gap-3">
                <div>
                  <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">Prize Pool</span>
                  <span className="text-lg sm:text-xl font-black font-mono lux-gold whitespace-nowrap">{s.prizePool}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-slate-300 group-hover:text-[#F5A623] transition-colors">
                  Details <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
