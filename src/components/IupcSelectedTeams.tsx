'use client';

import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Building2, CalendarClock, Search, Users } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import { teamKey } from '@/lib/data';

type Pay = 'paid' | 'pending' | 'unpaid';

const PAY: Record<Pay, { label: string; color: string }> = {
  paid: { label: 'Paid', color: '#10B981' },
  pending: { label: 'Verifying', color: '#F5A623' },
  unpaid: { label: 'Unpaid', color: '#94A3B8' },
};

/**
 * IUPC selected teams (chosen by their universities for the slots), uploaded in
 * Admin → Fest & IUPC → Selected Teams. Each row shows Paid / Verifying / Unpaid from the
 * final registration sheet (GET /api/iupc/payments). Unpublished: "will be published soon".
 */
export default function IupcSelectedTeams() {
  const { iupc } = useContent();
  const { published, note, rows } = iupc.selected;
  const ready = published && rows.length > 0;
  const [query, setQuery] = useState('');
  const [payments, setPayments] = useState<Record<string, 'paid' | 'pending'> | null>(null);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    fetch('/api/iupc/payments')
      .then((r) => r.json())
      .then((d: { payments?: Record<string, 'paid' | 'pending'> }) => { if (live) setPayments(d.payments ?? {}); })
      .catch(() => { if (live) setPayments({}); });
    return () => { live = false; };
  }, [ready]);

  const pay = (team: string, uni: string): Pay => payments?.[teamKey(team, uni)] ?? 'unpaid';

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => `${r.team} ${r.university}`.toLowerCase().includes(q)) : rows;
  }, [rows, query]);
  const paidCount = payments ? rows.filter((r) => pay(r.team, r.university) === 'paid').length : null;
  const universities = useMemo(() => new Set(rows.map((r) => r.university.trim().toLowerCase())).size, [rows]);

  return (
    <section id="selected" className="scroll-mt-28" aria-labelledby="selected-title">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="lux-eyebrow">Final round</span>
          <h2 id="selected-title" className="mt-3 font-black text-white font-display text-4xl sm:text-6xl leading-[1.02]">
            Selected <span className="lux-gold">Teams</span>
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
              placeholder="Search team or university"
              aria-label="Search selected teams"
              className="w-full pl-11 pr-3 py-3.5 text-base rounded-xl bg-[#111827] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623]"
            />
          </div>
        )}
      </div>

      {ready && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6 lg:max-w-3xl">
          {[
            { Icon: Users, value: rows.length, label: 'Teams', color: '#F5A623' },
            { Icon: BadgeCheck, value: paidCount ?? '–', label: 'Paid', color: '#10B981' },
            { Icon: Building2, value: universities, label: 'Universities', color: '#38BDF8' },
          ].map(({ Icon, value, label, color }) => (
            <div key={label} className="lux-card rounded-[24px] p-4 sm:p-6" style={{ ['--lux-accent' as string]: color }}>
              <Icon size={20} style={{ color }} />
              <p className="mt-3 sm:mt-4 text-3xl sm:text-5xl font-black font-mono text-white leading-none">{value}</p>
              <p className="mt-2 text-[9px] sm:text-[11px] font-mono uppercase tracking-[0.08em] sm:tracking-[0.2em] text-slate-400 truncate">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="lux-card overflow-hidden rounded-[32px]" style={{ ['--lux-accent' as string]: '#10B981' }}>
        {!ready ? (
          <div className="py-16 px-6 text-center">
            <CalendarClock size={32} className="mx-auto text-[#10B981] mb-3" />
            <p className="text-base font-semibold text-white">The selected team list will be published soon.</p>
            <p className="mt-1 text-sm text-slate-400">Universities are choosing their teams for the allocated slots.</p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[75vh] overflow-y-auto">
            <table className="w-full text-base">
              <thead className="sticky top-0 z-10 bg-[#111827]/90 backdrop-blur">
                <tr className="text-left text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] text-slate-500 border-b border-white/[0.06]">
                  <th className="font-semibold w-12 sm:w-16 pl-4 pr-2 sm:px-6 py-4">#</th>
                  <th className="font-semibold px-2 sm:px-6 py-4">Team</th>
                  <th className="hidden md:table-cell font-semibold px-6 py-4">University</th>
                  <th className="font-semibold px-3 sm:px-6 py-4 text-right">Payment</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-500">Nothing matches “{query}”.</td></tr>
                ) : (
                  list.map((r, i) => {
                    const p = PAY[pay(r.team, r.university)];
                    return (
                      <tr key={`${r.team}-${r.university}-${i}`} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.025] transition-colors">
                        <td className="pl-4 pr-2 sm:px-6 py-4 font-mono text-slate-500">{String(i + 1).padStart(2, '0')}</td>
                        <td className="px-2 sm:px-6 py-4">
                          <span className="block font-bold text-white sm:text-lg [overflow-wrap:anywhere]">{r.team}</span>
                          <span className="md:hidden mt-0.5 block text-xs text-slate-400 [overflow-wrap:anywhere]">{r.university}</span>
                        </td>
                        <td className="hidden md:table-cell px-6 py-4 text-sm text-slate-300">{r.university}</td>
                        <td className="px-3 sm:px-6 py-4 text-right">
                          {payments === null ? (
                            <span className="inline-block w-16 h-6 rounded-full bg-white/[0.06] animate-pulse" aria-label="Loading" />
                          ) : (
                            <span
                              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono font-bold whitespace-nowrap"
                              style={{ color: p.color, background: `${p.color}18`, border: `1px solid ${p.color}45` }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: p.color }} />
                              {p.label}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {ready && <p className="mt-3 text-[11px] font-mono text-slate-500">Paid = payment verified by the committee · Verifying = payment submitted, being checked.</p>}
    </section>
  );
}
