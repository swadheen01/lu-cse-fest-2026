'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, Clock, Download, Users, Wallet, XCircle, type LucideIcon } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import { segmentFee, teamKey, type Segment, type SiteContent } from '@/lib/data';
import { formatBDT, type AdminTeam, type Assignment } from '@/lib/adminData';

/** First amount in a fee text: "BDT 2,000 / team (+BDT 500 extra)" → 2000. */
const amountOf = (fee: string) => Number(fee.match(/\d[\d,]*/)?.[0].replace(/,/g, '') ?? 0) || 0;
const uniq = (list: string[]) => new Set(list.map((v) => v.trim().toLowerCase()).filter((v) => v && v !== '—')).size;

interface Counts {
  registrations: number;
  participants: number;
  institutions: number;
  confirmed: number;
  pending: number;
  rejected: number;
  others: number;
  payments: number;
  collected: number;
  awaiting: number;
}

function count(list: AdminTeam[]): Counts {
  const confirmed = list.filter((t) => t.status === 'confirmed');
  const pending = list.filter((t) => t.status === 'payment_pending');
  const rejected = list.filter((t) => t.status === 'rejected');
  return {
    registrations: list.length,
    participants: list.reduce((s, t) => s + t.members, 0),
    institutions: uniq(list.map((t) => t.institution)),
    confirmed: confirmed.length,
    pending: pending.length,
    rejected: rejected.length,
    others: list.length - confirmed.length - pending.length - rejected.length,
    payments: list.filter((t) => t.payment).length,
    collected: confirmed.reduce((s, t) => s + amountOf(t.fee), 0),
    awaiting: pending.reduce((s, t) => s + amountOf(t.fee), 0),
  };
}

const REG_LABEL: Record<string, { label: string; color: string }> = {
  open: { label: 'Registration open', color: '#10B981' },
  upcoming: { label: 'Coming soon', color: '#F5A623' },
  closed: { label: 'Closed', color: '#E8431A' },
};

function regChip(s: Segment) {
  if (s.registrationMode === 'none') return { label: 'No registration', color: '#94A3B8' };
  if (s.registrationMode === 'onsite') return { label: 'On-site', color: '#38BDF8' };
  return REG_LABEL[s.registrationStatus] ?? { label: s.registrationStatus, color: '#94A3B8' };
}

function Stat({ icon: Icon, label, value, sub, color }: { icon: LucideIcon; label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="relative rounded-2xl p-5 bg-[#111827] border border-slate-800 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">{label}</span>
        <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, color }}>
          <Icon size={16} />
        </span>
      </div>
      <p className="text-2xl sm:text-3xl font-black font-mono text-white">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

/** Small label/value cell used inside a segment card. */
function Cell({ label, value, color = '#FFFFFF' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="rounded-xl bg-[#0D0F1A] border border-slate-800 px-3 py-2.5">
      <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 font-mono font-bold text-base" style={{ color }}>{value}</p>
    </div>
  );
}

function StatusBar({ c }: { c: Counts }) {
  const parts = [
    { n: c.confirmed, color: '#10B981', label: 'Confirmed' },
    { n: c.pending, color: '#F5A623', label: 'Payment pending' },
    { n: c.others, color: '#38BDF8', label: 'Registered / other' },
    { n: c.rejected, color: '#E8431A', label: 'Rejected' },
  ];
  return (
    <div>
      <div className="h-2.5 rounded-full bg-[#0D0F1A] overflow-hidden flex">
        {c.registrations > 0 && parts.map((p) => p.n > 0 && <div key={p.label} className="h-full" style={{ width: `${(p.n / c.registrations) * 100}%`, background: p.color }} />)}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400">
        {parts.map((p) => (
          <span key={p.label} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm" style={{ background: p.color }} /> {p.label} <span className="text-white font-bold">{p.n}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Admin → Summary: counts and payment summary for every segment, from the Google Sheets.
 * IUPC also shows the selected team list (paid / verifying / unpaid) and the bKash numbers.
 */
export default function SummaryTab({ teams, assignments, labels, loading }: { teams: AdminTeam[]; assignments: Assignment[]; labels: Record<string, string>; loading: boolean }) {
  const visitorContent = useContent();
  // The admin copy has the selected list even while it is switched off on the site
  const [full, setFull] = useState<SiteContent | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/admin/content', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((c: SiteContent | null) => { if (live && c?.iupc) setFull(c); })
      .catch(() => {});
    return () => { live = false; };
  }, []);
  const content = full ?? visitorContent;

  const total = useMemo(() => count(teams), [teams]);

  const segments = useMemo(
    () =>
      content.segments.map((s) => {
        const sheets = s.slug === 'iupc' ? ['iupc', 'iupc-final'] : [s.slug];
        return { s, list: teams.filter((t) => sheets.includes(t.sheet)) };
      }),
    [content.segments, teams],
  );

  // IUPC: selected list vs final registration sheet
  const iupc = useMemo(() => {
    const pre = teams.filter((t) => t.sheet === 'iupc');
    const fin = teams.filter((t) => t.sheet === 'iupc-final');
    const sel = content.iupc.selected.rows;
    const state = new Map<string, 'paid' | 'pending'>();
    fin.forEach((t) => {
      const k = teamKey(t.teamName, t.institution);
      if (t.status === 'confirmed') state.set(k, 'paid');
      else if (t.status === 'payment_pending' && state.get(k) !== 'paid') state.set(k, 'pending');
    });
    const paid = sel.filter((r) => state.get(teamKey(r.team, r.university)) === 'paid').length;
    const verifying = sel.filter((r) => state.get(teamKey(r.team, r.university)) === 'pending').length;
    const listed = new Set(sel.map((r) => teamKey(r.team, r.university)));
    const notListed = sel.length ? fin.filter((t) => !listed.has(teamKey(t.teamName, t.institution))).length : 0;
    // bKash numbers: teams given each number, payments sent to it, verified amount
    const nums = new Map<string, { given: number; paid: number; verified: number; amount: number }>();
    const get = (n: string) => nums.get(n) ?? (nums.set(n, { given: 0, paid: 0, verified: 0, amount: 0 }), nums.get(n)!);
    assignments.forEach((a) => { if (a.number) get(a.number).given++; });
    fin.forEach((t) => {
      if (!t.payment?.paidTo) return;
      const e = get(t.payment.paidTo);
      e.paid++;
      if (t.status === 'confirmed') { e.verified++; e.amount += amountOf(t.fee); }
    });
    return {
      pre: count(pre),
      fin: count(fin),
      selected: sel.length,
      selectedUnis: uniq(sel.map((r) => r.university)),
      selectedOn: content.iupc.selected.published,
      slots: content.iupc.slots.rows.reduce((s, r) => s + (r.slots || 0), 0),
      paid,
      verifying,
      unpaid: sel.length - paid - verifying,
      notListed,
      numbers: [...nums.entries()],
    };
  }, [teams, assignments, content.iupc]);

  const exportCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const head = ['Segment', 'Registrations', 'Participants', 'Institutions', 'Confirmed', 'Payment Pending', 'Rejected', 'Other', 'Payments Submitted', 'Collected (verified)', 'Awaiting Verification'];
    const line = (name: string, c: Counts) => [name, c.registrations, c.participants, c.institutions, c.confirmed, c.pending, c.rejected, c.others, c.payments, c.collected, c.awaiting];
    const rows = [
      ...segments.flatMap(({ s, list }) =>
        s.slug === 'iupc'
          ? [line(labels['iupc'] ?? 'IUPC Pre-Registration', iupc.pre), line(labels['iupc-final'] ?? 'IUPC Final Registration', iupc.fin)]
          : [line(s.shortTitle, count(list))],
      ),
      line('All segments', total),
    ];
    const csv = [head, ...rows].map((r) => r.map(esc).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `lu-cse-fest-summary-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Counts would all read 0 until the sheets have loaded (the page shows a loading line)
  if (loading && teams.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">Counts and payments for every segment, live from the Google Sheets. Amounts count verified (Confirmed) payments only.</p>
        <button onClick={exportCsv} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold text-[#0D0F1A]" style={{ background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)' }}>
          <Download size={14} /> Download summary CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={Users} label="Registrations" value={String(total.registrations)} sub={`${total.participants} participants · all segments`} color="#38BDF8" />
        <Stat icon={Building2} label="Institutions" value={String(total.institutions)} sub="different institutions" color="#A855F7" />
        <Stat icon={Wallet} label="Collected (verified)" value={formatBDT(total.collected)} sub={`${total.confirmed} confirmed payments`} color="#10B981" />
        <Stat icon={Clock} label="Awaiting verification" value={formatBDT(total.awaiting)} sub={`${total.pending} payments to check`} color="#F5A623" />
      </div>

      {/* IUPC */}
      <section className="rounded-2xl p-5 sm:p-6 bg-[#111827] border border-[#F5A623]/30 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-white font-display">IUPC</h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
            {content.iupc.activePhase === 'prereg' ? 'Phase 1 · Pre-Registration' : 'Phase 2 · Final Registration'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Cell label="Pre-registered" value={iupc.pre.registrations} />
          <Cell label="Slots allocated" value={iupc.slots || '—'} />
          <Cell label="Selected teams" value={iupc.selected || '—'} color="#F5A623" />
          <Cell label="Selected universities" value={iupc.selectedUnis || '—'} />
          <Cell label="Final registrations" value={iupc.fin.registrations} color="#38BDF8" />
          <Cell label="Participants (final)" value={iupc.fin.participants} />
        </div>

        {iupc.selected > 0 && (
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
              Selected teams · payment{!iupc.selectedOn && <span className="ml-2 normal-case tracking-normal text-[#F5A623]">(list is switched OFF on the website)</span>}
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <Cell label="Paid" value={iupc.paid} color="#10B981" />
              <Cell label="Verifying" value={iupc.verifying} color="#F5A623" />
              <Cell label="Unpaid" value={iupc.unpaid} color="#94A3B8" />
            </div>
            {iupc.notListed > 0 && <p className="mt-2 text-[11px] font-mono text-[#FCA5A5]">{iupc.notListed} final registration(s) do not match a team on the selected list (team or university spelled differently).</p>}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Cell label="Collected (verified)" value={formatBDT(iupc.fin.collected)} color="#10B981" />
          <Cell label="Awaiting verification" value={formatBDT(iupc.fin.awaiting)} color="#F5A623" />
          <Cell label="Payments submitted" value={iupc.fin.payments} />
          <Cell label="Rejected" value={iupc.fin.rejected} color="#E8431A" />
        </div>

        {iupc.numbers.length > 0 && (
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">bKash numbers</h3>
            <div className="rounded-xl border border-slate-800 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="text-left text-[11px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-800">
                    <th className="px-4 py-2.5">Number</th>
                    <th className="px-4 py-2.5 text-right">Teams given</th>
                    <th className="px-4 py-2.5 text-right">Paid</th>
                    <th className="px-4 py-2.5 text-right">Verified</th>
                    <th className="px-4 py-2.5 text-right">Collected</th>
                  </tr>
                </thead>
                <tbody>
                  {iupc.numbers.map(([n, c]) => (
                    <tr key={n} className="border-b border-slate-800/70 last:border-0 font-mono">
                      <td className="px-4 py-2.5 text-white font-semibold">{n}</td>
                      <td className="px-4 py-2.5 text-right text-slate-300">{c.given}</td>
                      <td className="px-4 py-2.5 text-right text-slate-300">{c.paid}</td>
                      <td className="px-4 py-2.5 text-right text-[#10B981]">{c.verified}</td>
                      <td className="px-4 py-2.5 text-right text-[#10B981] font-bold">{formatBDT(c.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">Final registration status</h3>
          <StatusBar c={iupc.fin} />
        </div>
      </section>

      {/* Every other segment */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {segments.filter(({ s }) => s.slug !== 'iupc').map(({ s, list }) => {
          const c = count(list);
          const chip = regChip(s);
          return (
            <section key={s.slug} className="rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-white font-display truncate">{s.shortTitle}</h2>
                  <p className="text-[11px] font-mono text-slate-500">{segmentFee(content, s) || 'No fee'} · {s.teamSize}</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full whitespace-nowrap" style={{ color: chip.color, background: `${chip.color}18`, border: `1px solid ${chip.color}45` }}>
                  {chip.label}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Cell label="Registrations" value={c.registrations} color="#38BDF8" />
                <Cell label="Participants" value={c.participants} />
                <Cell label="Institutions" value={c.institutions} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Cell label="Collected" value={formatBDT(c.collected)} color="#10B981" />
                <Cell label="Awaiting" value={formatBDT(c.awaiting)} color="#F5A623" />
                <Cell label="Payments" value={c.payments} />
              </div>
              <StatusBar c={c} />
            </section>
          );
        })}
      </div>

      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-500">
        <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#10B981]" /> Collected = Confirmed rows</span>
        <span className="flex items-center gap-1.5"><Clock size={12} className="text-[#F5A623]" /> Awaiting = Payment Pending rows</span>
        <span className="flex items-center gap-1.5"><XCircle size={12} className="text-[#E8431A]" /> Rejected rows are not counted as money</span>
      </p>
    </div>
  );
}
