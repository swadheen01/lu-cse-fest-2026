'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from '@/components/AppLink';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  LogOut,
  Search,
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  Trophy,
  ExternalLink,
  RefreshCw,
  Wallet,
  ClipboardList,
  Pencil,
  Copy,
  AlertTriangle,
  Loader2,
  RotateCcw,
  Info,
  BarChart3,
  type LucideIcon,
} from 'lucide-react';
import { logoutAdmin, useAdminSession, ROLE_LABELS } from '@/lib/adminAuth';
import {
  loadAdminData,
  saveStatus,
  feeToNumber,
  formatBDT,
  teamsToCsv,
  STATUS_LABELS,
  STATUS_COLORS,
  SHEET_STATUSES,
  type AdminTeam,
  type Assignment,
  type SheetStatus,
  type TeamStatus,
} from '@/lib/adminData';
import { useContent } from '@/components/ContentProvider';
import ContentEditor from '@/components/admin/ContentEditor';
import SummaryTab from '@/components/admin/SummaryTab';

type Tab = 'overview' | 'summary' | 'teams' | 'payments' | 'content';

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'summary', label: 'Summary', icon: BarChart3 },
  { id: 'teams', label: 'Teams', icon: Users },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'content', label: 'Site Content', icon: Pencil },
];

function StatusPill({ team }: { team: AdminTeam }) {
  const c = STATUS_COLORS[team.status];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold whitespace-nowrap"
      style={{ color: c, background: `${c}18`, border: `1px solid ${c}45` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />
      {team.statusText}
    </span>
  );
}

type StatusFn = (t: AdminTeam, s: SheetStatus) => Promise<void>;

const STATUS_KEY: Record<SheetStatus, TeamStatus> = {
  'Pre-Registered': 'prereg',
  'Shortlisted': 'shortlist',
  'Registered': 'registered',
  'Payment Pending': 'payment_pending',
  'Confirmed': 'confirmed',
  'Rejected': 'rejected',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const session = useAdminSession();
  const user = session && session !== 'loading' ? session.user : null;

  const [tab, setTab] = useState<Tab>('overview');
  const content = useContent();
  // Sheet name → label shown in admin (IUPC has two sheets: pre- and final registration)
  const labels = useMemo(() => {
    const m: Record<string, string> = {};
    content.segments.forEach((s) => { m[s.slug] = s.slug === 'iupc' ? 'IUPC Pre-Registration' : s.shortTitle; });
    m['iupc-final'] = 'IUPC Final Registration';
    return m;
  }, [content.segments]);

  const [teams, setTeams] = useState<AdminTeam[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadAdminData(labels);
      setTeams(data.teams);
      setAssignments(data.assignments);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load registrations.');
    } finally {
      setLoading(false);
    }
  }, [labels]);

  useEffect(() => {
    let live = true;
    loadAdminData(labels)
      .then((data) => { if (live) { setTeams(data.teams); setAssignments(data.assignments); setLoadError(null); } })
      .catch((err) => { if (live) setLoadError(err instanceof Error ? err.message : 'Could not load registrations.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [labels]);

  /** Writes the Status to the Google Sheet, then updates the list. */
  const changeStatus: StatusFn = async (t, status) => {
    try {
      await saveStatus(t, status);
      setTeams((prev) => prev.map((x) => (x.id === t.id ? { ...x, statusText: status, status: STATUS_KEY[status] } : x)));
      setNotice(`${t.teamName}: ${status} (saved in the sheet)`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not update the sheet.');
    }
  };

  const signOut = () => {
    logoutAdmin();
    router.replace('/admin/login');
  };

  const pendingPayments = teams.filter((t) => t.status === 'payment_pending' && t.payment).length;

  return (
    <div className="min-h-screen bg-[#0D0F1A] lg:flex">
      {/* ── Sidebar (desktop) ── */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-slate-800 bg-[#0A0C16]">
        <Link href="/" className="flex items-center gap-2.5 px-5 h-[72px] border-b border-slate-800">
          <span className="relative w-10 h-7">
            <Image src="/logo-dark.png" alt="" fill className="logo-dark-theme object-contain" sizes="40px" />
            <Image src="/logo-light.png" alt="" fill className="logo-light-theme object-contain" sizes="40px" />
          </span>
          <span className="font-brand text-sm text-white">
            LU <span className="text-[#F5A623]">CSE</span> FEST <span className="text-[10px] font-mono text-slate-400">ADMIN</span>
          </span>
        </Link>
        <nav className="flex-1 p-3 space-y-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === id
                  ? 'bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/35'
                  : 'text-slate-400 hover:text-white hover:bg-[#161D2E] border border-transparent'
              }`}
            >
              <Icon size={17} />
              <span className="flex-1 text-left">{label}</span>
              {id === 'payments' && pendingPayments > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#E8431A] text-white">{pendingPayments}</span>
              )}
            </button>
          ))}
        </nav>
        {user && (
          <div className="p-4 border-t border-slate-800">
            <p className="text-sm font-bold text-white truncate">{user.name}</p>
            <p className="text-[11px] font-mono text-slate-500 truncate">{user.email}</p>
            <p className="text-[11px] font-mono text-[#38BDF8] mt-0.5">{ROLE_LABELS[user.role]}</p>
            <button onClick={signOut} className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-mono font-bold border border-slate-700 text-slate-300 hover:border-[#E8431A] hover:text-[#E8431A] transition-colors">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        )}
      </aside>

      <div className="flex-1 min-w-0">
        {/* ── Top bar ── */}
        <header className="sticky top-0 z-30 h-[64px] lg:h-[72px] flex items-center justify-between gap-3 px-4 sm:px-6 border-b border-slate-800 bg-[#0D0F1A]/90 backdrop-blur-xl">
          <div>
            <h1 className="text-lg sm:text-xl font-black text-white font-display">{TABS.find((t) => t.id === tab)?.label}</h1>
            <p className="text-[11px] font-mono text-slate-500 hidden sm:block">LU CSE FEST 2027 · Live from the Google Sheets</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} disabled={loading} className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-[#F5A623] hover:border-[#F5A623] disabled:opacity-60" aria-label="Refresh data" title="Refresh data">
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            <Link href="/" target="_blank" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-xs font-mono text-slate-300 hover:border-[#38BDF8] hover:text-[#38BDF8]">
              View site <ExternalLink size={12} />
            </Link>
            <button onClick={signOut} className="lg:hidden p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-[#E8431A]" aria-label="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        </header>

        {/* ── Mobile tabs ── */}
        <div className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar px-4 py-3 border-b border-slate-800">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold ${
                tab === id ? 'bg-[#F5A623] text-[#0D0F1A]' : 'bg-[#161D2E] text-slate-300 border border-slate-800'
              }`}
            >
              <Icon size={13} /> {label}
              {id === 'payments' && pendingPayments > 0 && <span className="ml-0.5">({pendingPayments})</span>}
            </button>
          ))}
        </div>

        <main className="p-4 sm:p-6 lg:p-8 max-w-[1400px]">
          {tab !== 'content' && (loadError || notice || (loading && teams.length === 0)) && (
            <div className="mb-5 space-y-2">
              {loading && teams.length === 0 && (
                <p className="flex items-center gap-2 text-sm text-slate-400"><Loader2 size={15} className="animate-spin" /> Loading registrations from the Google Sheets…</p>
              )}
              {loadError && (
                <p role="alert" className="flex items-start gap-2 p-3 rounded-xl border border-[#E8431A]/40 bg-[#E8431A]/10 text-sm text-[#FCA5A5]"><AlertTriangle size={16} className="shrink-0 mt-0.5" /> {loadError}</p>
              )}
              {notice && (
                <p role="status" className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-sm text-slate-200">
                  {notice}
                  <button onClick={() => setNotice(null)} className="text-xs font-mono text-slate-400 hover:text-white">Close</button>
                </p>
              )}
            </div>
          )}
          {tab === 'overview' && <Overview teams={teams} labels={labels} onNavigate={setTab} />}
          {tab === 'summary' && <SummaryTab teams={teams} assignments={assignments} labels={labels} loading={loading} />}
          {tab === 'teams' && <TeamsTab teams={teams} labels={labels} onStatus={changeStatus} />}
          {tab === 'payments' && <PaymentsTab teams={teams} assignments={assignments} onStatus={changeStatus} />}
          {tab === 'content' && <ContentEditor />}
        </main>
      </div>
    </div>
  );
}

// ── Overview ────────────────────────────────────────────────────────────────
function Overview({ teams, labels, onNavigate }: { teams: AdminTeam[]; labels: Record<string, string>; onNavigate: (t: Tab) => void }) {
  const content = useContent();
  const paid = teams.filter((t) => t.payment);
  const confirmed = paid.filter((t) => t.status === 'confirmed');
  const pending = paid.filter((t) => t.status === 'payment_pending');
  const revenue = confirmed.reduce((s, t) => s + feeToNumber(t.fee), 0);
  const pendingRevenue = pending.reduce((s, t) => s + feeToNumber(t.fee), 0);
  const pre = teams.filter((t) => t.sheet === 'iupc');
  const fin = teams.filter((t) => t.sheet === 'iupc-final');

  const stats = [
    { label: 'Total Registrations', value: String(teams.length), sub: `all segments · ${teams.filter((t) => t.status === 'confirmed').length} confirmed`, icon: ClipboardList, color: '#38BDF8' },
    { label: 'IUPC Pre-Registered', value: String(pre.length), sub: `${fin.length} final registrations`, icon: Trophy, color: '#F5A623' },
    { label: 'Payments to Verify', value: String(pending.length), sub: `${formatBDT(pendingRevenue)} awaiting`, icon: Clock, color: '#E8431A' },
    { label: 'Verified Collection', value: formatBDT(revenue), sub: `${confirmed.length} verified payments`, icon: Wallet, color: '#10B981' },
  ];

  const bySegment = Object.entries(labels).map(([slug, label]) => {
    const list = teams.filter((t) => t.sheet === slug);
    return { slug, label, total: list.length, confirmed: list.filter((t) => t.status === 'confirmed').length };
  }).filter((s) => s.total > 0 || s.slug.startsWith('iupc'));
  const maxSeg = Math.max(1, ...bySegment.map((s) => s.total));

  const pipeline = [
    { label: 'Pre-registered', n: pre.length, color: STATUS_COLORS.prereg },
    { label: 'Final registration submitted', n: fin.length, color: STATUS_COLORS.shortlist },
    { label: 'Payment pending', n: fin.filter((t) => t.status === 'payment_pending').length, color: STATUS_COLORS.payment_pending },
    { label: 'Confirmed', n: fin.filter((t) => t.status === 'confirmed').length, color: STATUS_COLORS.confirmed },
    { label: 'Rejected', n: fin.filter((t) => t.status === 'rejected').length, color: STATUS_COLORS.rejected },
  ];
  const recent = teams.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="relative rounded-2xl p-5 bg-[#111827] border border-slate-800 overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">{label}</span>
              <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, color }}>
                <Icon size={16} />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-black font-mono text-white">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800">
          <h2 className="text-sm font-bold text-white font-display mb-5">Registrations by Sheet</h2>
          <div className="space-y-4">
            {bySegment.map((s) => (
              <div key={s.slug}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-semibold">{s.label}</span>
                  <span className="font-mono text-slate-400"><span className="text-[#10B981]">{s.confirmed}</span> / {s.total}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#0D0F1A] overflow-hidden flex">
                  <div className="h-full bg-[#10B981]" style={{ width: `${(s.confirmed / maxSeg) * 100}%` }} />
                  <div className="h-full bg-[#38BDF8]/50" style={{ width: `${((s.total - s.confirmed) / maxSeg) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-5 text-[11px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#10B981]" /> Confirmed</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#38BDF8]/50" /> Others</span>
          </div>
        </div>

        <div className="rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-white font-display">IUPC Pipeline</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              {content.iupc.activePhase === 'prereg' ? 'Phase 1 · Pre-Registration' : 'Phase 2 · Final Registration'}
            </span>
          </div>
          <div className="space-y-3">
            {pipeline.map((p, i) => (
              <div key={p.label} className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-bold" style={{ background: `${p.color}20`, color: p.color }}>{i + 1}</span>
                <span className="flex-1 text-sm text-slate-300">{p.label}</span>
                <span className="font-mono font-bold text-white">{p.n}</span>
              </div>
            ))}
          </div>
          <button onClick={() => onNavigate('payments')} className="mt-5 w-full py-2 rounded-lg text-xs font-mono font-bold border border-slate-700 text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623]">
            Verify payments →
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800">
        <h2 className="text-sm font-bold text-white font-display mb-4">Latest Registrations</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">No registrations yet.</p>
        ) : (
          <ul className="divide-y divide-slate-800">
            {recent.map((t) => (
              <li key={t.id} className="py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{t.teamName}</p>
                  <p className="text-xs text-slate-500 truncate">{t.segment} · {t.institution}</p>
                </div>
                <StatusPill team={t} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Status dropdown that writes to the sheet. */
function StatusSelect({ team, onStatus }: { team: AdminTeam; onStatus: StatusFn }) {
  const [busy, setBusy] = useState(false);
  const known = (SHEET_STATUSES as readonly string[]).includes(team.statusText);
  return (
    <span className="inline-flex items-center gap-2">
      <select
        value={known ? team.statusText : ''}
        disabled={busy}
        onChange={async (e) => { setBusy(true); await onStatus(team, e.target.value as SheetStatus); setBusy(false); }}
        className="px-2.5 py-1.5 rounded-lg bg-[#0D0F1A] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-[#F5A623] disabled:opacity-60"
        aria-label={`Change status for ${team.teamName}`}
      >
        {!known && <option value="" disabled>{team.statusText}</option>}
        {SHEET_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      {busy && <Loader2 size={14} className="animate-spin text-slate-400" />}
    </span>
  );
}

// ── Teams ───────────────────────────────────────────────────────────────────
function TeamsTab({ teams, labels, onStatus }: { teams: AdminTeam[]; labels: Record<string, string>; onStatus: StatusFn }) {
  const [q, setQ] = useState('');
  const [sheet, setSheet] = useState('all');
  const [status, setStatus] = useState<'all' | TeamStatus>('all');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return teams.filter(
      (t) =>
        (sheet === 'all' || t.sheet === sheet) &&
        (status === 'all' || t.status === status) &&
        (!query || [t.teamName, t.newName, t.institution, t.leaderName, t.leaderPhone, t.leaderEmail, t.payment?.trxId ?? ''].some((v) => v.toLowerCase().includes(query))),
    );
  }, [teams, q, sheet, status]);

  const exportCsv = () => {
    const blob = new Blob([teamsToCsv(filtered)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lu-cse-fest-teams-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectCls = 'px-3 py-2.5 rounded-xl bg-[#111827] border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-[#F5A623]';

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search team, institution, leader, phone, TrxID…" className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111827] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623]" />
        </div>
        <select value={sheet} onChange={(e) => setSheet(e.target.value)} className={selectCls} aria-label="Filter by sheet">
          <option value="all">All sheets</option>
          {Object.entries(labels).map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as 'all' | TeamStatus)} className={selectCls} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {(Object.keys(STATUS_LABELS) as TeamStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold text-[#0D0F1A]" style={{ background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)' }}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#111827] overflow-x-auto">
        <table className="w-full min-w-[880px] text-sm">
          <thead>
            <tr className="text-left text-[11px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-800">
              <th className="px-4 py-3 font-semibold">Team</th>
              <th className="px-4 py-3 font-semibold">Sheet</th>
              <th className="px-4 py-3 font-semibold">Leader</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Change status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-500">{teams.length ? 'No teams match these filters.' : 'No registrations yet.'}</td></tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="border-b border-slate-800/70 last:border-0 hover:bg-[#161D2E]/60 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{t.teamName}</p>
                    {t.newName && <p className="text-[11px] font-mono text-[#F5A623]">New name: {t.newName}</p>}
                    <p className="text-[11px] font-mono text-slate-500">{t.institution}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{t.segment}<span className="block text-[11px] font-mono text-slate-500">row {t.row}</span></td>
                  <td className="px-4 py-3">
                    <p className="text-slate-300">{t.leaderName}</p>
                    <p className="text-[11px] font-mono text-slate-500">{t.leaderPhone}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#F5A623] whitespace-nowrap">{t.fee}</td>
                  <td className="px-4 py-3"><StatusPill team={t} /></td>
                  <td className="px-4 py-3"><StatusSelect team={t} onStatus={onStatus} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 font-mono">Showing {filtered.length} of {teams.length} registrations. Status changes are saved in the Google Sheet.</p>
    </div>
  );
}

// ── Payments ────────────────────────────────────────────────────────────────
function CopyText({ text, className = '' }: { text: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { void navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1200); }}
      className={`inline-flex items-center gap-1.5 hover:text-white ${className}`}
      title="Copy"
    >
      {text} {done ? <CheckCircle2 size={12} className="text-[#10B981]" /> : <Copy size={12} className="opacity-60" />}
    </button>
  );
}

function PaymentCard({ t, dup, onStatus }: { t: AdminTeam; dup: boolean; onStatus: StatusFn }) {
  const [busy, setBusy] = useState<SheetStatus | null>(null);
  const act = async (s: SheetStatus) => {
    if (s === 'Rejected' && !window.confirm(`Reject the payment of ${t.teamName}?`)) return;
    setBusy(s);
    await onStatus(t, s);
    setBusy(null);
  };
  return (
    <div className={`rounded-2xl p-5 bg-[#111827] border ${dup ? 'border-[#E8431A]/60' : 'border-[#F5A623]/30'}`}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="font-bold text-white truncate">{t.teamName}</p>
          {t.newName && <p className="text-[11px] font-mono text-[#F5A623] truncate">New name: {t.newName}</p>}
          <p className="text-[11px] font-mono text-slate-500 truncate">{t.institution}</p>
          <p className="text-[11px] font-mono text-slate-600">{t.segment} · row {t.row}{t.submittedAt ? ` · ${t.submittedAt}` : ''}</p>
        </div>
        <span className="font-mono font-black text-[#F5A623] whitespace-nowrap">{t.fee}</span>
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs mb-4">
        <div>
          <dt className="text-slate-500 font-mono text-[10px] uppercase">Paid to (bKash)</dt>
          <dd className="text-slate-200 font-mono font-semibold">{t.payment?.paidTo || '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500 font-mono text-[10px] uppercase">Sender</dt>
          <dd className="text-slate-200 font-mono">{t.payment?.sender ? <CopyText text={t.payment.sender} /> : '—'}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500 font-mono text-[10px] uppercase">Transaction ID</dt>
          <dd className="text-[#38BDF8] font-mono font-bold tracking-wider"><CopyText text={t.payment?.trxId ?? ''} /></dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500 font-mono text-[10px] uppercase">Team leader</dt>
          <dd className="text-slate-300">{t.leaderName} · <span className="font-mono">{t.leaderPhone}</span></dd>
        </div>
      </dl>
      {dup && (
        <p className="mb-3 flex items-start gap-1.5 text-[11px] text-[#FCA5A5]"><AlertTriangle size={13} className="shrink-0 mt-px" /> This TrxID is used by another registration too. Check before verifying.</p>
      )}
      <div className="flex gap-2">
        <button disabled={!!busy} onClick={() => act('Confirmed')} className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold bg-[#10B981] text-[#0D0F1A] hover:brightness-110 disabled:opacity-60">
          {busy === 'Confirmed' ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />} Verify
        </button>
        <button disabled={!!busy} onClick={() => act('Rejected')} className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold border border-[#E8431A]/50 text-[#E8431A] hover:bg-[#E8431A]/10 disabled:opacity-60">
          {busy === 'Rejected' ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />} Reject
        </button>
      </div>
    </div>
  );
}

function PaymentsTab({ teams, assignments, onStatus }: { teams: AdminTeam[]; assignments: Assignment[]; onStatus: StatusFn }) {
  const [number, setNumber] = useState('all');
  const [q, setQ] = useState('');
  const paid = teams.filter((t) => t.payment);

  // TrxIDs used by more than one registration
  const dupes = useMemo(() => {
    const seen = new Map<string, number>();
    paid.forEach((t) => seen.set(t.payment!.trxId, (seen.get(t.payment!.trxId) ?? 0) + 1));
    return new Set([...seen].filter(([, n]) => n > 1).map(([k]) => k));
  }, [paid]);

  // bKash numbers: teams given each number, payments sent to it, verified
  const numbers = useMemo(() => {
    const m = new Map<string, { given: number; paid: number; verified: number }>();
    const get = (n: string) => m.get(n) ?? (m.set(n, { given: 0, paid: 0, verified: 0 }), m.get(n)!);
    assignments.forEach((a) => { if (a.number) get(a.number).given++; });
    paid.forEach((t) => {
      if (!t.payment?.paidTo) return;
      const e = get(t.payment.paidTo);
      e.paid++;
      if (t.status === 'confirmed') e.verified++;
    });
    return [...m.entries()];
  }, [assignments, paid]);

  const query = q.trim().toLowerCase();
  const shown = paid.filter(
    (t) =>
      (number === 'all' || t.payment?.paidTo === number) &&
      (!query || [t.teamName, t.institution, t.payment!.trxId, t.payment!.sender].some((v) => v.toLowerCase().includes(query))),
  );
  const pending = shown.filter((t) => t.status === 'payment_pending');
  const done = shown.filter((t) => t.status === 'confirmed' || t.status === 'rejected');

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-3 p-4 rounded-2xl border border-[#38BDF8]/25 bg-[#38BDF8]/[0.06] text-sm text-slate-300">
        <Info size={18} className="shrink-0 mt-0.5 text-[#38BDF8]" />
        <div className="space-y-1">
          <p className="font-bold text-white">How to verify a payment</p>
          <p>1. Pick your bKash number below. 2. In that bKash app, open the statement and find the <strong>TrxID</strong>. 3. Check the amount and the sender number match. 4. Press <strong className="text-[#10B981]">Verify</strong> (or Reject). The Status changes in the Google Sheet at once.</p>
          <p className="text-[12px] text-slate-500">A red border means the same TrxID was used by another team.</p>
        </div>
      </div>

      {numbers.length > 0 && (
        <section>
          <h2 className="text-sm font-bold text-white font-display mb-3">bKash Numbers</h2>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setNumber('all')} className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border ${number === 'all' ? 'border-[#F5A623] bg-[#F5A623]/15 text-[#F5A623]' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>All numbers</button>
            {numbers.map(([n, c]) => (
              <button key={n} onClick={() => setNumber(n)} className={`px-3.5 py-2 rounded-xl text-left text-xs font-mono border ${number === n ? 'border-[#F5A623] bg-[#F5A623]/15 text-[#F5A623]' : 'border-slate-700 text-slate-300 hover:border-slate-500'}`}>
                <span className="block font-bold">{n}</span>
                <span className="block text-[10px] text-slate-500">{c.given} teams given · {c.paid} paid · {c.verified} verified</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search TrxID, sender, team…" className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111827] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623]" />
      </div>

      <section>
        <h2 className="text-sm font-bold text-white font-display mb-3">Awaiting Verification ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-sm text-slate-500">
            <CheckCircle2 size={28} className="mx-auto mb-2 text-[#10B981]" /> {paid.length ? 'Nothing to verify here.' : 'No payments submitted yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {pending.map((t) => <PaymentCard key={t.id} t={t} dup={dupes.has(t.payment!.trxId)} onStatus={onStatus} />)}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-sm font-bold text-white font-display mb-3">Checked ({done.length})</h2>
        <div className="rounded-2xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-[11px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-800">
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Paid to</th>
                <th className="px-4 py-3">TrxID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {done.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Nothing checked yet.</td></tr>
              ) : done.map((t) => (
                <tr key={t.id} className="border-b border-slate-800/70 last:border-0">
                  <td className="px-4 py-3 text-white">{t.teamName}<span className="block text-[11px] font-mono text-slate-500">{t.institution}</span></td>
                  <td className="px-4 py-3 font-mono text-slate-300">{t.payment?.paidTo || '—'}</td>
                  <td className="px-4 py-3 font-mono text-[#38BDF8]">{t.payment?.trxId}</td>
                  <td className="px-4 py-3"><StatusPill team={t} /></td>
                  <td className="px-4 py-3 font-mono text-right text-[#10B981] font-bold">{t.fee}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => onStatus(t, 'Payment Pending')} className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-[#F5A623]" title="Move back to Awaiting Verification">
                      <RotateCcw size={12} /> Undo
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
