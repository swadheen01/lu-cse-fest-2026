'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SegmentLink } from './SegmentLock';
import { useContent } from './ContentProvider';
import SectionHeading from './ui/SectionHeading';
import SegmentBackdrop from './SegmentBackdrop';
import { CATEGORY_META, segmentHref, type SegmentCategory } from '@/lib/data';
import IupcPresenter from '@/components/IupcPresenter';

type FilterKey = 'all' | SegmentCategory;

/** Homepage overview: name + a few basics per segment. Full details live on each segment page. */
export default function SegmentsGrid() {
  const { segments } = useContent();
  const [active, setActive] = useState<FilterKey>('all');

  const filters = useMemo(() => {
    // Only categories of announced segments — hidden ones must not leak through the filter
    const cats = Array.from(new Set(segments.filter((s) => s.announced).map((s) => s.category)));
    return [
      { key: 'all' as FilterKey, label: 'All' },
      ...cats.map((c) => ({ key: c as FilterKey, label: CATEGORY_META[c].label })),
    ];
  }, [segments]);

  const filtered = active === 'all' ? segments : segments.filter((s) => s.category === active);

  return (
    <section id="segments" className="relative w-full py-16 sm:py-24 bg-[#0D0F1A] overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading index="01" eyebrow="Events" title={<>Fest <span className="lux-gold">Segments</span></>} className="mb-8 sm:mb-10">
          {filters.length > 2 && (
            <div className="seg-filter hidden sm:flex flex-wrap items-center gap-1" role="tablist" aria-label="Filter segments">
              {filters.map((f) => (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={active === f.key}
                  onClick={() => setActive(f.key)}
                  className={`seg-filter-btn px-3.5 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider transition-all ${active === f.key ? 'is-active' : ''}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </SectionHeading>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filtered.map((s) => (
            <SegmentLink
              key={s.slug}
              segment={s}
              overlay
              href={segmentHref(s)}
              className={`group lux-card lux-hover rounded-3xl overflow-hidden flex flex-col p-5 sm:p-7 ${s.isFlagship ? 'sm:col-span-2 min-h-[170px] sm:min-h-[230px]' : 'min-h-[150px] sm:min-h-[210px]'}`}
              style={{ ['--lux-accent' as string]: s.accent }}
            >
              <SegmentBackdrop segment={s} />

              <div className="relative z-[1] flex items-center gap-2.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ color: s.accent, background: `${s.accent}18` }}>
                  {s.isFlagship ? '★ National' : s.categoryLabel}
                </span>
              </div>

              <h3 className={`relative z-[1] mt-4 sm:mt-5 font-black text-white font-display leading-tight ${s.isFlagship ? 'text-2xl sm:text-4xl max-w-xl' : 'text-xl sm:text-2xl'}`}>
                {s.isFlagship ? s.title : s.shortTitle}
              </h3>
              {s.slug === 'iupc' && <IupcPresenter size="sm" className="relative z-[1] mt-3" />}
              <div className="relative z-[1] mt-auto pt-5 sm:pt-6 flex items-end justify-between gap-3">
                <div>
                  <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">Prize Pool</span>
                  <span className="text-lg sm:text-xl font-black font-mono lux-gold whitespace-nowrap">{s.prizePool}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-slate-300 group-hover:text-[#F5A623] transition-colors">
                  Details <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </SegmentLink>
          ))}
        </div>
      </div>
    </section>
  );
}
