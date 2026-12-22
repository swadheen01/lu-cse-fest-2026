'use client';

import { useMemo, useState } from 'react';
import { Building2, CalendarClock, Search, Ticket } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

/**
 * IUPC slot allocation list (university-wise), uploaded in Admin → Fest & IUPC.
 * Unpublished: a short "will be published on <date>" card (the rows are not in the page data).
 * Same look as the registered-teams showcase.
 */
export default function IupcSlotList() {
  const { iupc } = useContent();
  const { published, note, rows } = iupc.slots;
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => `${r.university} ${r.teams}`.toLowerCase().includes(q)) : rows;
  }, [rows, query]);
  const total = useMemo(() => rows.reduce((n, r) => n + r.slots, 0), [rows]);
  const hasTeams = rows.some((r) => r.teams);
  const ready = published && rows.length > 0;

  return (
    <section id="slots" className="scroll-mt-28" aria-labelledby="slots-title">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="lux-eyebrow">University-wise</span>
          <h2 id="slots-title" className="mt-3 font-black text-white font-display text-4xl sm:text-6xl leading-[1.02]">
            Slot <span className="lux-gold">Allocation</span>
          </h2>
          {ready && note && <p className="mt-3 max-w-2xl text-sm text-slate-400">{note}</p>}
        </div>
        {ready && (
          <div className="relative w-full sm:w-96">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search university or team"
              aria-label="Search slot allocation"
              className="w-full pl-11 pr-3 py-3.5 text-base rounded-xl bg-[#111827] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623]"
            />
          </div>
        )}
      </div>

      {ready && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 lg:max-w-xl">
          <div className="lux-card rounded-[24px] p-5 sm:p-6" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
            <Building2 size={20} className="text-[#38BDF8]" />
            <p className="mt-4 text-4xl sm:text-5xl font-black font-mono text-white leading-none">{rows.length}</p>
            <p className="mt-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">Universities</p>
          </div>
          <div className="lux-card rounded-[24px] p-5 sm:p-6" style={{ ['--lux-accent' as string]: '#F5A623' }}>
            <Ticket size={20} className="text-[#F5A623]" />
            <p className="mt-4 text-4xl sm:text-5xl font-black font-mono text-white leading-none">{total}</p>
            <p className="mt-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">Total slots</p>
          </div>
        </div>
      )}

      <div className="lux-card overflow-hidden rounded-[32px]" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
        {!ready ? (
          <div className="py-16 px-6 text-center">
            <CalendarClock size={32} className="mx-auto text-[#38BDF8] mb-3" />
            <p className="text-base font-semibold text-white">The slot allocation list is not published yet.</p>
            {iupc.slotPublication && (
              <p className="mt-1 text-sm text-slate-400">
                It will be published on <span className="font-mono text-[#F5A623]">{iupc.slotPublication}</span>.
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[75vh] overflow-y-auto">
            <table className="w-full text-base">
              <thead className="sticky top-0 z-10 bg-[#111827]/90 backdrop-blur">
                <tr className="text-left text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] text-slate-500 border-b border-white/[0.06]">
                  <th className="font-semibold w-12 sm:w-16 pl-4 pr-2 sm:px-6 py-4">#</th>
                  <th className="font-semibold px-2 sm:px-6 py-4">University</th>
                  <th className="font-semibold px-3 sm:px-6 py-4 text-center w-20 sm:w-28">Slots</th>
                  {hasTeams && <th className="hidden md:table-cell font-semibold px-6 py-4">Teams</th>}
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-500">Nothing matches “{query}”.</td></tr>
                ) : (
                  list.map((r, i) => (
                    <tr key={`${r.university}-${i}`} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.025] transition-colors">
                      <td className="pl-4 pr-2 sm:px-6 py-4 font-mono text-slate-500">{String(i + 1).padStart(2, '0')}</td>
                      <td className="px-2 sm:px-6 py-4">
                        <span className="block font-bold text-white sm:text-lg">{r.university}</span>
                        {r.teams && <span className="md:hidden mt-1 block text-xs text-slate-400">{r.teams}</span>}
                      </td>
                      <td className="px-3 sm:px-6 py-4 text-center">
                        <span className="inline-flex min-w-10 justify-center px-3 py-1 rounded-full font-mono font-black text-[#F5A623] bg-[#F5A623]/10">{r.slots}</span>
                      </td>
                      {hasTeams && <td className="hidden md:table-cell px-6 py-4 text-sm text-slate-300">{r.teams}</td>}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
