'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, Loader2, RefreshCw, Search, Users } from 'lucide-react';

interface PublicTeam {
  id: string;
  teamName: string;
  institution: string;
  status: string;
  submittedAt: string;
}

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; teams: PublicTeam[]; configured: boolean }
  | { kind: 'hidden' }
  | { kind: 'error'; message: string };

function statusColor(status: string) {
  const s = status.toLowerCase();
  if (/(confirm|verified|selected|approved)/.test(s)) return '#10B981';
  if (/(shortlist)/.test(s)) return '#38BDF8';
  if (/(pending|payment)/.test(s)) return '#F5A623';
  if (/(reject|cancel|disqual)/.test(s)) return '#E8431A';
  return '#94A3B8';
}

interface Props {
  segment: string;
  title?: string;
  accent?: string;
  /** "showcase" = large, prominent layout (IUPC Hub) */
  variant?: 'default' | 'showcase';
}

/**
 * Public registered-team list for a segment, loaded from the Google Sheet via /api/teams.
 * Renders nothing while the admin hasn't published the list for this segment.
 */
export default function RegisteredTeams({ segment, title = 'Registered Teams', accent = '#F5A623', variant = 'default' }: Props) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [query, setQuery] = useState('');
  const [nonce, setNonce] = useState(0);
  const big = variant === 'showcase';

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/teams?segment=${encodeURIComponent(segment)}`, { signal: ctrl.signal, cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { hidden?: boolean; configured?: boolean; teams?: PublicTeam[]; error?: string }) => {
        if (d.hidden) setState({ kind: 'hidden' });
        else if (d.error && !d.teams?.length) setState({ kind: 'error', message: d.error });
        else setState({ kind: 'ready', teams: d.teams ?? [], configured: d.configured !== false });
      })
      .catch((e: Error) => { if (e.name !== 'AbortError') setState({ kind: 'error', message: 'Could not load teams right now.' }); });
    return () => ctrl.abort();
  }, [segment, nonce]);

  const all = useMemo(() => (state.kind === 'ready' ? state.teams : []), [state]);
  const teams = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? all.filter((t) => `${t.teamName} ${t.institution}`.toLowerCase().includes(q)) : all;
  }, [all, query]);

  const institutions = useMemo(() => new Set(all.map((t) => t.institution.trim().toLowerCase())).size, [all]);
  const byStatus = useMemo(() => {
    const m = new Map<string, number>();
    all.forEach((t) => m.set(t.status || 'Registered', (m.get(t.status || 'Registered') ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [all]);

  if (state.kind === 'hidden') return null;

  return (
    <section id="teams" className="scroll-mt-28" aria-labelledby={`teams-${segment}`}>
      {/* Header */}
      <div className={`flex flex-wrap items-end justify-between gap-4 ${big ? 'mb-8' : 'mb-5'}`}>
        <div>
          {big && <span className="lux-eyebrow">Live from registrations</span>}
          <h2 id={`teams-${segment}`} className={`font-black text-white font-display ${big ? 'mt-3 text-4xl sm:text-6xl leading-[1.02]' : 'text-2xl sm:text-3xl'}`}>
            {big ? <>Registered <span className="lux-gold">Teams</span></> : title}
          </h2>
          {!big && state.kind === 'ready' && all.length > 0 && (
            <p className="mt-1 text-xs font-mono text-slate-400">{all.length} teams · {institutions} institutions</p>
          )}
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className={`relative flex-1 ${big ? 'sm:w-96' : 'sm:w-72'}`}>
            <Search size={big ? 18 : 15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team or institution"
              aria-label="Search registered teams"
              className={`w-full pl-11 pr-3 rounded-xl bg-[#111827] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623] ${big ? 'py-3.5 text-base' : 'py-2.5 text-sm'}`}
            />
          </div>
          <button type="button" onClick={() => { setState({ kind: 'loading' }); setNonce((n) => n + 1); }} aria-label="Refresh list" className={`btn-ghost rounded-xl ${big ? 'p-3.5' : 'p-2.5'}`}>
            <RefreshCw size={big ? 18 : 15} />
          </button>
        </div>
      </div>

      {/* Showcase stats */}
      {big && state.kind === 'ready' && all.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="lux-card rounded-[24px] p-5 sm:p-6" style={{ ['--lux-accent' as string]: '#F5A623' }}>
            <Users size={20} className="text-[#F5A623]" />
            <p className="mt-4 text-4xl sm:text-5xl font-black font-mono text-white leading-none">{all.length}</p>
            <p className="mt-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">Teams</p>
          </div>
          <div className="lux-card rounded-[24px] p-5 sm:p-6" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
            <Building2 size={20} className="text-[#38BDF8]" />
            <p className="mt-4 text-4xl sm:text-5xl font-black font-mono text-white leading-none">{institutions}</p>
            <p className="mt-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">Institutions</p>
          </div>
          {byStatus.slice(0, 2).map(([status, count]) => {
            const c = statusColor(status);
            return (
              <div key={status} className="lux-card rounded-[24px] p-5 sm:p-6" style={{ ['--lux-accent' as string]: c }}>
                <span className="inline-block w-2.5 h-2.5 rounded-full mt-1.5" style={{ background: c, boxShadow: `0 0 10px ${c}` }} />
                <p className="mt-4 text-4xl sm:text-5xl font-black font-mono text-white leading-none">{count}</p>
                <p className="mt-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">{status}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Table */}
      <div className={`lux-card overflow-hidden ${big ? 'rounded-[32px]' : 'rounded-[24px]'}`} style={{ ['--lux-accent' as string]: accent }}>
        {state.kind === 'loading' && (
          <div className="flex items-center justify-center gap-2 py-16 text-sm font-mono text-slate-400"><Loader2 size={16} className="animate-spin" /> Loading teams…</div>
        )}
        {state.kind === 'error' && <div className="py-16 text-center text-sm text-slate-400">{state.message}</div>}
        {state.kind === 'ready' && all.length === 0 && (
          <div className="py-16 text-center">
            <Users size={32} className="mx-auto text-slate-500 mb-3" />
            <p className="text-sm text-slate-400">{state.configured ? 'No teams yet — be the first to register!' : 'The team list will appear here soon.'}</p>
          </div>
        )}
        {state.kind === 'ready' && all.length > 0 && (
          <div className={`overflow-x-auto ${big ? 'max-h-[75vh] overflow-y-auto' : ''}`}>
            <table className={`w-full min-w-[560px] ${big ? 'text-base' : 'text-sm'}`}>
              <thead className={big ? 'sticky top-0 z-10 bg-[#111827]/90 backdrop-blur' : ''}>
                <tr className="text-left text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] text-slate-500 border-b border-white/[0.06]">
                  <th className={`font-semibold w-16 ${big ? 'px-6 py-4' : 'px-5 py-3'}`}>#</th>
                  <th className={`font-semibold ${big ? 'px-6 py-4' : 'px-5 py-3'}`}>Team</th>
                  <th className={`font-semibold ${big ? 'px-6 py-4' : 'px-5 py-3'}`}>Institution</th>
                  <th className={`font-semibold ${big ? 'px-6 py-4' : 'px-5 py-3'}`}>Status</th>
                </tr>
              </thead>
              <tbody>
                {teams.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-500">No teams match “{query}”.</td></tr>
                ) : (
                  teams.map((t, i) => {
                    const c = statusColor(t.status);
                    return (
                      <tr key={`${t.id}-${i}`} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.025] transition-colors">
                        <td className={`font-mono text-slate-500 ${big ? 'px-6 py-4' : 'px-5 py-3'}`}>{String(i + 1).padStart(2, '0')}</td>
                        <td className={`font-bold text-white ${big ? 'px-6 py-4 text-lg' : 'px-5 py-3'}`}>{t.teamName}</td>
                        <td className={`text-slate-300 ${big ? 'px-6 py-4' : 'px-5 py-3'}`}>{t.institution}</td>
                        <td className={big ? 'px-6 py-4' : 'px-5 py-3'}>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono font-semibold whitespace-nowrap" style={{ color: c, background: `${c}18` }}>
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />
                            {t.status || 'Registered'}
                          </span>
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
    </section>
  );
}
