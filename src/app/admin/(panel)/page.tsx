'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  HandHeart,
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
  type LucideIcon,
} from 'lucide-react';
import { logoutAdmin, useAdminSession, ROLE_LABELS } from '@/lib/adminAuth';
import {
  loadTeams,
  updateTeamStatus,
  feeToNumber,
  formatBDT,
  teamsToCsv,
  STATUS_LABELS,
  STATUS_COLORS,
  DEMO_VOLUNTEERS,
  type AdminTeam,
  type TeamStatus,
  type VolunteerApp,
} from '@/lib/adminData';
import { useContent } from '@/components/ContentProvider';
import ContentEditor from '@/components/admin/ContentEditor';

type Tab = 'overview' | 'teams' | 'payments' | 'volunteers' | 'content';

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'teams', label: 'Teams', icon: Users },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'volunteers', label: 'Volunteers', icon: HandHeart },
  { id: 'content', label: 'Site Content', icon: Pencil },
];

function StatusPill({ status }: { status: TeamStatus }) {
  const c = STATUS_COLORS[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold whitespace-nowrap"
      style={{ color: c, background: `${c}18`, border: `1px solid ${c}45` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />
      {STATUS_LABELS[status]}
    </span>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const session = useAdminSession();
  const user = session && session !== 'loading' ? session.user : null;

  const [tab, setTab] = useState<Tab>('overview');
  // AdminGuard only renders this page on the client, so reading localStorage here is safe.
  const [teams, setTeams] = useState<AdminTeam[]>(() => loadTeams());
  const [volunteers, setVolunteers] = useState<VolunteerApp[]>(DEMO_VOLUNTEERS);

  const refresh = () => setTeams(loadTeams());

  const changeStatus = (id: string, status: TeamStatus) => {
    updateTeamStatus(id, status);
    setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const signOut = () => {
    logoutAdmin();
    router.replace('/admin/login');
  };

  const pendingPayments = teams.filter((t) => t.status === 'payment_pending').length;

  return (
    <div className="min-h-screen bg-[#0D0F1A] lg:flex">
      {/* ── Sidebar (desktop) ── */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-slate-800 bg-[#0A0C16]">
        <Link href="/" className="flex items-center gap-2.5 px-5 h-[72px] border-b border-slate-800">
          <span className="relative w-10 h-7">
            <Image src="/logo-dark.png" alt="" fill className="logo-dark-theme object-contain" sizes="40px" />
            <Image src="/logo-light.png" alt="" fill className="logo-light-theme object-contain" sizes="40px" />
          </span>
          <span className="text-sm font-black text-white font-display">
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
            <p className="text-[11px] font-mono text-slate-500 hidden sm:block">LU CSE FEST 2027 · Executive Console · Demo data</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-[#F5A623] hover:border-[#F5A623]" aria-label="Refresh data" title="Refresh data">
              <RefreshCw size={15} />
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
          {tab === 'overview' && <Overview teams={teams} volunteers={volunteers} onNavigate={setTab} />}
          {tab === 'teams' && <TeamsTab teams={teams} onStatus={changeStatus} />}
          {tab === 'payments' && <PaymentsTab teams={teams} onStatus={changeStatus} />}
          {tab === 'content' && <ContentEditor />}
          {tab === 'volunteers' && (
            <VolunteersTab
              volunteers={volunteers}
              onStatus={(id, status) => setVolunteers((v) => v.map((x) => (x.id === id ? { ...x, status } : x)))}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// ── Overview ────────────────────────────────────────────────────────────────
function Overview({ teams, volunteers, onNavigate }: { teams: AdminTeam[]; volunteers: VolunteerApp[]; onNavigate: (t: Tab) => void }) {
  const content = useContent();
  const TOTAL_PRIZE_POOL = content.fest.totalPrizePool;
  const IUPC_ACTIVE_PHASE = content.iupc.activePhase;
  const SEGMENT_OPTIONS = content.segments.map((s) => ({ slug: s.slug, label: s.shortTitle }));
  const confirmed = teams.filter((t) => t.status === 'confirmed');
  const revenue = confirmed.reduce((s, t) => s + feeToNumber(t.fee), 0);
  const pendingRevenue = teams.filter((t) => t.status === 'payment_pending').reduce((s, t) => s + feeToNumber(t.fee), 0);
  const iupc = teams.filter((t) => t.segmentSlug === 'iupc');

  const stats = [
    { label: 'Total Registrations', value: String(teams.length), sub: `${confirmed.length} confirmed`, icon: ClipboardList, color: '#38BDF8' },
    { label: 'IUPC Pre-Registered', value: String(iupc.length), sub: `${iupc.filter((t) => t.status === 'shortlist').length} shortlisted`, icon: Trophy, color: '#F5A623' },
    { label: 'Payments to Verify', value: String(teams.filter((t) => t.status === 'payment_pending').length), sub: `${formatBDT(pendingRevenue)} awaiting`, icon: Clock, color: '#E8431A' },
    { label: 'Verified Collection', value: formatBDT(revenue), sub: `Prize pool ${TOTAL_PRIZE_POOL}`, icon: Wallet, color: '#10B981' },
  ];

  const bySegment = SEGMENT_OPTIONS.map((s) => {
    const list = teams.filter((t) => t.segmentSlug === s.slug);
    return { ...s, total: list.length, confirmed: list.filter((t) => t.status === 'confirmed').length };
  });
  const maxSeg = Math.max(1, ...bySegment.map((s) => s.total));

  const pipeline: TeamStatus[] = ['prereg', 'shortlist', 'payment_pending', 'confirmed'];
  const recent = [...teams].slice(0, 6);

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

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Segment breakdown */}
        <div className="xl:col-span-2 rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800">
          <h2 className="text-sm font-bold text-white font-display mb-5">Registrations by Segment</h2>
          <div className="space-y-4">
            {bySegment.map((s) => (
              <div key={s.slug}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-semibold">{s.label}</span>
                  <span className="font-mono text-slate-400">
                    <span className="text-[#10B981]">{s.confirmed}</span> / {s.total}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#0D0F1A] overflow-hidden flex">
                  <div className="h-full bg-[#10B981] transition-all duration-700" style={{ width: `${(s.confirmed / maxSeg) * 100}%` }} />
                  <div className="h-full bg-[#38BDF8]/50 transition-all duration-700" style={{ width: `${((s.total - s.confirmed) / maxSeg) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-5 text-[11px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#10B981]" /> Confirmed</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#38BDF8]/50" /> In progress</span>
          </div>
        </div>

        {/* IUPC pipeline */}
        <div className="rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-white font-display">IUPC Pipeline</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              {IUPC_ACTIVE_PHASE === 'prereg' ? 'Pre-Reg Open' : 'Registration Open'}
            </span>
          </div>
          <div className="space-y-3">
            {pipeline.map((st, i) => {
              const n = iupc.filter((t) => t.status === st).length;
              return (
                <div key={st} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-bold" style={{ background: `${STATUS_COLORS[st]}20`, color: STATUS_COLORS[st] }}>
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm text-slate-300">{STATUS_LABELS[st]}</span>
                  <span className="font-mono font-bold text-white">{n}</span>
                </div>
              );
            })}
          </div>
          <button onClick={() => onNavigate('teams')} className="mt-5 w-full py-2 rounded-lg text-xs font-mono font-bold border border-slate-700 text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623]">
            Manage teams →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800">
          <h2 className="text-sm font-bold text-white font-display mb-4">Latest Registrations</h2>
          <ul className="divide-y divide-slate-800">
            {recent.map((t) => (
              <li key={t.id} className="py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {t.teamName}
                    {t.source === 'local' && <span className="ml-2 text-[10px] font-mono text-[#A855F7]">NEW · this browser</span>}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{t.segment} · {t.institution}</p>
                </div>
                <StatusPill status={t.status} />
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl p-5 sm:p-6 bg-[#111827] border border-slate-800">
          <h2 className="text-sm font-bold text-white font-display mb-4">Volunteer Applications</h2>
          <p className="text-3xl font-black font-mono text-white">{volunteers.length}</p>
          <p className="text-xs text-slate-500 mb-4">{volunteers.filter((v) => v.status === 'pending').length} awaiting review</p>
          <button onClick={() => onNavigate('volunteers')} className="w-full py-2 rounded-lg text-xs font-mono font-bold border border-slate-700 text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623]">
            Review applications →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Teams ───────────────────────────────────────────────────────────────────
function TeamsTab({ teams, onStatus }: { teams: AdminTeam[]; onStatus: (id: string, s: TeamStatus) => void }) {
  const SEGMENT_OPTIONS = useContent().segments.map((s) => ({ slug: s.slug, label: s.shortTitle }));
  const [q, setQ] = useState('');
  const [segment, setSegment] = useState('all');
  const [status, setStatus] = useState<'all' | TeamStatus>('all');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return teams.filter(
      (t) =>
        (segment === 'all' || t.segmentSlug === segment) &&
        (status === 'all' || t.status === status) &&
        (!query || [t.id, t.teamName, t.institution, t.leaderName].some((v) => v.toLowerCase().includes(query))),
    );
  }, [teams, q, segment, status]);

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
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search team, ID, institution, leader…" className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111827] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623]" />
        </div>
        <select value={segment} onChange={(e) => setSegment(e.target.value)} className={selectCls} aria-label="Filter by segment">
          <option value="all">All segments</option>
          {SEGMENT_OPTIONS.map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}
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
              <th className="px-4 py-3 font-semibold">Segment</th>
              <th className="px-4 py-3 font-semibold">Leader</th>
              <th className="px-4 py-3 font-semibold">Fee</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Update</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-slate-500">No teams match these filters.</td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="border-b border-slate-800/70 last:border-0 hover:bg-[#161D2E]/60 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{t.teamName}</p>
                    <p className="text-[11px] font-mono text-slate-500">{t.id} · {t.institution}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{t.segment}</td>
                  <td className="px-4 py-3">
                    <p className="text-slate-300">{t.leaderName}</p>
                    <p className="text-[11px] font-mono text-slate-500">{t.leaderPhone}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#F5A623] whitespace-nowrap">{t.fee}</td>
                  <td className="px-4 py-3"><StatusPill status={t.status} /></td>
                  <td className="px-4 py-3">
                    <select
                      value={t.status}
                      onChange={(e) => onStatus(t.id, e.target.value as TeamStatus)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0D0F1A] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-[#F5A623]"
                      aria-label={`Change status for ${t.teamName}`}
                    >
                      {(Object.keys(STATUS_LABELS) as TeamStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 font-mono">Showing {filtered.length} of {teams.length} teams.</p>
    </div>
  );
}

// ── Payments ────────────────────────────────────────────────────────────────
function PaymentsTab({ teams, onStatus }: { teams: AdminTeam[]; onStatus: (id: string, s: TeamStatus) => void }) {
  const pending = teams.filter((t) => t.status === 'payment_pending');
  const verified = teams.filter((t) => t.status === 'confirmed' && t.payment);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-sm font-bold text-white font-display mb-3">Awaiting Verification ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-sm text-slate-500">
            <CheckCircle2 size={28} className="mx-auto mb-2 text-[#10B981]" /> All payments are verified.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {pending.map((t) => (
              <div key={t.id} className="rounded-2xl p-5 bg-[#111827] border border-[#F5A623]/30">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{t.teamName}</p>
                    <p className="text-[11px] font-mono text-slate-500">{t.segment} · {t.id}</p>
                  </div>
                  <span className="font-mono font-black text-[#F5A623] whitespace-nowrap">{t.fee}</span>
                </div>
                <dl className="grid grid-cols-3 gap-2 text-xs mb-4">
                  <div className="col-span-1">
                    <dt className="text-slate-500 font-mono text-[10px] uppercase">Method</dt>
                    <dd className="text-slate-200 font-semibold">{t.payment?.method ?? '—'}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500 font-mono text-[10px] uppercase">Sender</dt>
                    <dd className="text-slate-200 font-mono">{t.payment?.sender ?? '—'}</dd>
                  </div>
                  <div className="col-span-3">
                    <dt className="text-slate-500 font-mono text-[10px] uppercase">Transaction ID</dt>
                    <dd className="text-[#38BDF8] font-mono font-bold tracking-wider">{t.payment?.trxId ?? 'Not submitted'}</dd>
                  </div>
                </dl>
                <div className="flex gap-2">
                  <button onClick={() => onStatus(t.id, 'confirmed')} className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold bg-[#10B981] text-[#0D0F1A] hover:brightness-110">
                    <CheckCircle2 size={14} /> Verify
                  </button>
                  <button onClick={() => onStatus(t.id, 'rejected')} className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold border border-[#E8431A]/50 text-[#E8431A] hover:bg-[#E8431A]/10">
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-sm font-bold text-white font-display mb-3">Verified Payments ({verified.length})</h2>
        <div className="rounded-2xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-[11px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-800">
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">TrxID</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {verified.map((t) => (
                <tr key={t.id} className="border-b border-slate-800/70 last:border-0">
                  <td className="px-4 py-3 text-white">{t.teamName}<span className="block text-[11px] font-mono text-slate-500">{t.segment}</span></td>
                  <td className="px-4 py-3 text-slate-300">{t.payment?.method}</td>
                  <td className="px-4 py-3 font-mono text-[#38BDF8]">{t.payment?.trxId}</td>
                  <td className="px-4 py-3 font-mono text-right text-[#10B981] font-bold">{t.fee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// ── Volunteers ──────────────────────────────────────────────────────────────
function VolunteersTab({ volunteers, onStatus }: { volunteers: VolunteerApp[]; onStatus: (id: string, s: VolunteerApp['status']) => void }) {
  const colors = { pending: '#F5A623', approved: '#10B981', rejected: '#E8431A' } as const;
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111827] overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="text-left text-[11px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-800">
            <th className="px-4 py-3">Applicant</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Committee</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Action</th>
          </tr>
        </thead>
        <tbody>
          {volunteers.map((v) => (
            <tr key={v.id} className="border-b border-slate-800/70 last:border-0">
              <td className="px-4 py-3">
                <p className="text-white font-semibold">{v.name}</p>
                <p className="text-[11px] font-mono text-slate-500">{v.institution} · {v.phone}</p>
              </td>
              <td className="px-4 py-3 text-slate-300">{v.type === 'lu_volunteer' ? 'LU Volunteer' : 'Campus Ambassador'}</td>
              <td className="px-4 py-3 text-slate-300">{v.committee}</td>
              <td className="px-4 py-3">
                <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full capitalize" style={{ color: colors[v.status], background: `${colors[v.status]}18`, border: `1px solid ${colors[v.status]}45` }}>
                  {v.status}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button onClick={() => onStatus(v.id, 'approved')} disabled={v.status === 'approved'} className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/40 disabled:opacity-40">
                    Approve
                  </button>
                  <button onClick={() => onStatus(v.id, 'rejected')} disabled={v.status === 'rejected'} className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold text-[#E8431A] border border-[#E8431A]/40 disabled:opacity-40">
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
