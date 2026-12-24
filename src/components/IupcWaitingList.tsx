'use client';

import { useMemo, useState } from 'react';
import { Building2, Hourglass, Search } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

/**
 * IUPC waiting list (Admin → Fest & IUPC → Waiting List). If a university with a slot
 * gives it up, the next university on this list (by serial) gets it.
 * Shown on /iupc right after the slot allocation list, only while it is turned on.
 */
export default function IupcWaitingList() {
  const { iupc } = useContent();
  const { published, note, rows } = iupc.waiting;
  const [query, setQuery] = useState('');

  const numbered = useMemo(() => rows.map((r, i) => ({ ...r, serial: r.serial || String(i + 1) })), [rows]);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? numbered.filter((r) => `${r.serial} ${r.university}`.toLowerCase().includes(q)) : numbered;
  }, [numbered, query]);
  const universities = useMemo(() => new Set(rows.map((r) => r.university.toLowerCase().replace(/[^a-z0-9]/g, ''))).size, [rows]);

  if (!published || rows.length === 0) return null;

  return (
    <section id="waiting" className="scroll-mt-28" aria-labelledby="waiting-title">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="lux-eyebrow">If a slot is released</span>
          <h2 id="waiting-title" className="mt-3 font-black text-white font-display text-4xl sm:text-6xl leading-[1.02]">
            Waiting <span className="lux-gold">List</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-400">
            {note || 'If a university does not use its slot, it goes to the next university on this list, in serial order.'}
          </p>
        </div>
        <div className="relative w-full sm:w-96">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search university or serial"
            aria-label="Search waiting list"
            className="w-full pl-11 pr-3 py-3.5 text-base rounded-xl bg-[#111827] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 lg:max-w-xl">
        <div className="lux-card rounded-[24px] p-5 sm:p-6" style={{ ['--lux-accent' as string]: '#A855F7' }}>
          <Hourglass size={20} className="text-[#A855F7]" />
          <p className="mt-4 text-4xl sm:text-5xl font-black font-mono text-white leading-none">{rows.length}</p>
          <p className="mt-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">Waiting places</p>
        </div>
        <div className="lux-card rounded-[24px] p-5 sm:p-6" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
          <Building2 size={20} className="text-[#38BDF8]" />
          <p className="mt-4 text-4xl sm:text-5xl font-black font-mono text-white leading-none">{universities}</p>
          <p className="mt-2 text-[11px] font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] text-slate-400">Universities</p>
        </div>
      </div>

      <div className="lux-card overflow-hidden rounded-[32px]" style={{ ['--lux-accent' as string]: '#A855F7' }}>
        <div className="overflow-x-auto max-h-[75vh] overflow-y-auto">
          <table className="w-full text-base">
            <thead className="sticky top-0 z-10 bg-[#111827]/90 backdrop-blur">
              <tr className="text-left text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] text-slate-500 border-b border-white/[0.06]">
                <th className="font-semibold w-20 sm:w-28 pl-4 pr-2 sm:px-6 py-4">Serial</th>
                <th className="font-semibold px-2 sm:px-6 py-4">University</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan={2} className="px-6 py-12 text-center text-slate-500">Nothing matches “{query}”.</td></tr>
              ) : (
                list.map((r, i) => (
                  <tr key={`${r.serial}-${i}`} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.025] transition-colors">
                    <td className="pl-4 pr-2 sm:px-6 py-4">
                      <span className="inline-flex min-w-12 justify-center px-3 py-1 rounded-full font-mono font-black text-[#A855F7] bg-[#A855F7]/10">{r.serial}</span>
                    </td>
                    <td className="px-2 sm:px-6 py-4 font-bold text-white sm:text-lg [overflow-wrap:anywhere]">{r.university}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
