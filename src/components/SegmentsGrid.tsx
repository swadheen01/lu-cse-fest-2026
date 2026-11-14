'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SEGMENTS, Segment } from '@/lib/data';
import { ArrowRight, Trophy, Users, Calendar, Clock, DollarSign, ExternalLink } from 'lucide-react';

type FilterKey = 'all' | 'national' | 'divisional' | 'esports' | 'outdoor';

const FILTERS: { key: FilterKey; label: string; count: number }[] = [
  { key: 'all', label: 'All Segments', count: 6 },
  { key: 'national', label: 'National IUPC', count: 1 },
  { key: 'divisional', label: 'Poster Presentation', count: 1 },
  { key: 'esports', label: 'Divisional E-Sports', count: 3 },
  { key: 'outdoor', label: 'Outdoor Games', count: 1 },
];

export default function SegmentsGrid() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const filtered =
    activeFilter === 'all'
      ? SEGMENTS
      : SEGMENTS.filter((s) => s.category === activeFilter);

  return (
    <section id="segments" className="relative w-full py-20 bg-[#0D0F1A] overflow-hidden">
      {/* Background glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] opacity-10 blur-[150px]"
        style={{ background: '#F5A623' }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-14 text-center">
          <p className="text-[#38BDF8] uppercase tracking-widest text-xs font-semibold mb-2 font-mono">
            Compete & Triumph
          </p>
          <h2 className="text-4xl sm:text-5xl font-black text-white font-display">
            Official Fest <span className="text-[#F5A623]">Segments</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-slate-400 leading-relaxed">
            National algorithmic supremacy, divisional academic research presentations, high-adrenaline esports, and campus athletic games.
          </p>
        </div>

        {/* Filter tabs */}
        <div className="mb-12 flex flex-wrap items-center justify-center gap-2.5">
          {FILTERS.map((f) => {
            const isActive = activeFilter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-5 py-2.5 rounded-full text-xs font-mono font-bold transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#F5A623] to-[#E8431A] text-[#0D0F1A] shadow-[0_0_20px_rgba(245,166,35,0.4)] scale-105'
                    : 'bg-[#161D2E] text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {f.label} ({f.count})
              </button>
            );
          })}
        </div>

        {/* Segments grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((segment) => {
            const isNational = segment.category === 'national';
            const isEsports = segment.category === 'esports';
            const isOutdoor = segment.category === 'outdoor';

            return (
              <div
                key={segment.slug}
                className={`relative rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl border ${
                  segment.isFlagship
                    ? 'border-[#F5A623]/60 bg-gradient-to-b from-[#1A2238] to-[#111827] shadow-[0_10px_35px_rgba(245,166,35,0.15)] md:col-span-2 lg:col-span-2'
                    : 'border-slate-800 bg-[#161D2E] hover:border-[#F5A623]/40'
                }`}
              >
                {/* Glowing top line accent */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 rounded-t-3xl ${
                    segment.isFlagship
                      ? 'bg-gradient-to-r from-[#F5A623] via-[#E8431A] to-[#38BDF8]'
                      : isNational
                      ? 'bg-[#38BDF8]'
                      : isEsports
                      ? 'bg-[#A855F7]'
                      : isOutdoor
                      ? 'bg-[#10B981]'
                      : 'bg-[#F5A623]'
                  }`}
                />

                <div>
                  {/* Category badge + Flagship indicator */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-3xl">{segment.emoji}</span>
                    <div className="flex items-center gap-1.5">
                      {segment.isFlagship && (
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F5A623]/20 text-[#F5A623] border border-[#F5A623]/40">
                          ★ Flagship
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          isNational
                            ? 'badge-national'
                            : isEsports
                            ? 'badge-gaming'
                            : isOutdoor
                            ? 'badge-intra'
                            : 'badge-national'
                        }`}
                      >
                        {segment.categoryLabel}
                      </span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <h3 className="text-xl sm:text-2xl font-black text-white font-display mb-1">
                    {segment.title}
                  </h3>
                  <p className="text-xs font-mono font-semibold text-[#F5A623] italic mb-3">
                    &ldquo;{segment.tagline}&rdquo;
                  </p>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                    {segment.description}
                  </p>

                  {/* Key Metadata Strip: Fee + Deadline + Team Size */}
                  <div className="grid grid-cols-2 gap-2 mb-5 p-3 rounded-2xl bg-[#0D0F1A]/80 border border-slate-800 text-xs font-mono">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Reg Fee</span>
                      <strong className="text-[#F5A623]">{segment.entryFee}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Deadline</span>
                      <strong className="text-[#38BDF8]">{segment.regDeadline}</strong>
                    </div>
                    <div className="col-span-2 pt-1.5 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-slate-500 text-[10px] uppercase">Team Size</span>
                      <span className="text-slate-300">{segment.teamSize}</span>
                    </div>
                  </div>
                </div>

                {/* Footer: Prize Pool & Action Buttons */}
                <div className="pt-4 border-t border-slate-800/80">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                        Prize Pool
                      </span>
                      <span className="text-xl font-black font-mono text-[#F5A623] text-glow-gold">
                        {segment.prizePool}
                      </span>
                    </div>

                    <Link
                      href={segment.slug === 'iupc' ? '/iupc' : `/events/${segment.slug}`}
                      className="text-xs font-mono font-semibold text-slate-300 hover:text-[#38BDF8] transition-colors flex items-center gap-1"
                    >
                      Rules & Overview →
                    </Link>
                  </div>

                  {/* Direct Registration Link */}
                  <Link
                    href={segment.registerLink}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold font-mono tracking-wider uppercase text-[#0D0F1A] bg-gradient-to-r from-[#F5A623] to-[#E8431A] hover:scale-[1.02] transition-all shadow-md"
                  >
                    <span>Register for {segment.shortTitle}</span>
                    <ArrowRight size={14} className="stroke-[3]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
