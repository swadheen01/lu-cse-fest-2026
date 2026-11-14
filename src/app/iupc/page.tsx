'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Trophy, Users, Server, Clock, Download, Search, CheckCircle2, AlertCircle, Clock3, FileText } from 'lucide-react'

// ── Types ────────────────────────────────────────────────────────────────────

interface Team {
  rank: number
  teamName: string
  university: string
  coach: string
  status: 'confirmed' | 'pending' | 'shortlist' | 'prereg'
}

// ── Data ─────────────────────────────────────────────────────────────────────

const PRIZE_TIERS = [
  { position: 'Champion', amount: '৳ 1,00,000', icon: '🥇', highlight: true },
  { position: '1st Runner-Up', amount: '৳ 60,000', icon: '🥈', highlight: false },
  { position: '2nd Runner-Up', amount: '৳ 40,000', icon: '🥉', highlight: false },
  { position: 'Top Sylhet Division Team', amount: '৳ 15,000', icon: '🏅', highlight: false },
  { position: 'Top LU Team', amount: '৳ 10,000', icon: '🎓', highlight: false },
  { position: 'First to Solve', amount: '৳ 5,000', icon: '⚡', highlight: false },
]

const IUPC_TIMELINE = [
  { date: 'Jan 15', label: 'Pre-Reg Deadline', desc: 'Final date to submit team pre-registration forms.' },
  { date: 'Jan 18', label: 'Slot Publication', desc: 'Confirmed slots & university quota published online.' },
  { date: 'Jan 22', label: 'Payment Deadline', desc: 'All confirmed teams must pay ৳500 to lock slot.' },
  { date: 'Jan 29', label: 'Mock Contest', desc: 'Practice run on DOMjudge (3:00 PM) — all confirmed teams.' },
  { date: 'Jan 30', label: 'Main Contest 🎉', desc: '5-hour on-site IUPC. 9:00 AM – 2:00 PM.' },
]

const CONTEST_ENV = {
  languages: [
    { name: 'C++20 / C++23', compiler: 'GCC 13', notes: 'Recommended' },
    { name: 'Java 17',       compiler: 'OpenJDK 17', notes: '' },
    { name: 'Python 3.11',   compiler: 'CPython 3.11', notes: '' },
    { name: 'Kotlin',        compiler: 'Kotlin 1.9', notes: '' },
  ],
  ides: ['VS Code', 'CLion', 'Code::Blocks'],
  judge: 'DOMjudge',
}

const SAMPLE_TEAMS: Team[] = [
  { rank: 1,  teamName: 'Null Pointers',       university: 'SUST',                   coach: 'Dr. Ahsan',   status: 'confirmed' },
  { rank: 2,  teamName: 'Bit Wizards',          university: 'KUET',                   coach: 'Prof. Reza',  status: 'confirmed' },
  { rank: 3,  teamName: 'Segfault Kings',       university: 'RUET',                   coach: 'Mr. Hasan',   status: 'confirmed' },
  { rank: 4,  teamName: 'Green Delta Coders',   university: 'DU',                     coach: 'Dr. Karim',   status: 'confirmed' },
  { rank: 5,  teamName: 'Team Compiler',        university: 'Leading University',     coach: 'Mr. Rafiq',   status: 'confirmed' },
  { rank: 6,  teamName: 'Stack Overflow FC',    university: 'BUET',                   coach: 'Prof. Islam', status: 'pending'   },
  { rank: 7,  teamName: 'Runtime Errors',       university: 'NSU',                    coach: 'Dr. Nayeem',  status: 'pending'   },
  { rank: 8,  teamName: 'HashTag Hunters',      university: 'IUT',                    coach: 'Mr. Zahir',   status: 'shortlist' },
  { rank: 9,  teamName: 'Infinite Loop Gang',   university: 'JU',                     coach: 'Prof. Bari',  status: 'shortlist' },
  { rank: 10, teamName: 'Binary Bandits',       university: 'CU',                     coach: 'Mr. Sohag',   status: 'prereg'    },
]

const STATUS_META: Record<Team['status'], { label: string; cls: string; icon: React.ReactNode }> = {
  confirmed:  { label: 'Confirmed',   cls: 'status-confirmed', icon: <CheckCircle2 size={12} /> },
  pending:    { label: 'Pending',     cls: 'status-pending',   icon: <AlertCircle  size={12} /> },
  shortlist:  { label: 'Shortlisted', cls: 'status-shortlist', icon: <Clock3       size={12} /> },
  prereg:     { label: 'Pre-Reg',     cls: 'status-prereg',    icon: <FileText     size={12} /> },
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-10">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">{title}</h2>
      {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
      <div className="mt-3 h-0.5 w-16 bg-gradient-to-r from-[#F5A623] to-transparent rounded-full" />
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function IUPCPage() {
  const [query, setQuery] = useState('')

  const filtered = SAMPLE_TEAMS.filter(
    (t) =>
      t.teamName.toLowerCase().includes(query.toLowerCase()) ||
      t.university.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="min-h-screen" style={{ background: '#0D0F1A' }}>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section
        className="relative flex flex-col items-center justify-center text-center px-4 py-28 overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(30,75,174,0.35) 0%, transparent 70%), #0D0F1A',
        }}
      >
        {/* Decorative orbs */}
        <div className="absolute top-10 left-1/4 w-72 h-72 rounded-full blur-3xl opacity-20"
          style={{ background: '#1E4BAE' }} />
        <div className="absolute bottom-0 right-1/4 w-56 h-56 rounded-full blur-3xl opacity-15"
          style={{ background: '#38BDF8' }} />

        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#1E4BAE]/50 text-[#38BDF8] text-xs font-mono mb-6">
          💻 National Inter-University Programming Contest
        </span>
        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black text-white mb-4 leading-tight">
          National{' '}
          <span style={{ color: '#F5A623' }}>IUPC Hub</span>
        </h1>
        <p className="text-slate-300 text-lg sm:text-xl max-w-2xl mb-6">
          5 Hours. Pure Code. No Limits. — The flagship competitive programming contest of LU CSE FEST 2027.
        </p>
        <div className="flex flex-wrap gap-3 justify-center text-sm">
          <span className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            📅 January 30, 2027
          </span>
          <span className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            ⏱ 9:00 AM – 2:00 PM
          </span>
          <span className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            👥 3 Members / Team
          </span>
          <span className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            💰 ৳ 500 Entry Fee
          </span>
        </div>
        <div className="mt-8 flex gap-4 flex-wrap justify-center">
          <Link
            href="/register"
            className="px-7 py-3 rounded-lg font-semibold transition-all hover:scale-105"
            style={{ background: '#F5A623', color: '#0D0F1A' }}
          >
            Register Now →
          </Link>
          <a
            href="#"
            className="px-7 py-3 rounded-lg font-semibold border transition-all hover:bg-[#F5A623]/10"
            style={{ borderColor: '#F5A623', color: '#F5A623' }}
          >
            <Download size={16} className="inline mr-2" />
            Rulebook
          </a>
        </div>
      </section>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24">

        {/* ── Prize Breakdown ──────────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Prize Breakdown"
            subtitle="Total prize pool of ৳ 2,30,000+ across all tiers."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRIZE_TIERS.map((tier) => (
              <div
                key={tier.position}
                className={`rounded-xl p-5 border transition-all hover:-translate-y-1 ${
                  tier.highlight
                    ? 'border-[#F5A623]/60 bg-[#F5A623]/5'
                    : 'border-slate-700/60 bg-[#111827]'
                }`}
              >
                <div className="text-3xl mb-3">{tier.icon}</div>
                <p className="text-slate-400 text-sm mb-1">{tier.position}</p>
                <p
                  className="font-display text-2xl font-bold font-mono"
                  style={{ color: tier.highlight ? '#F5A623' : '#38BDF8' }}
                >
                  {tier.amount}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Slot Allocation ───────────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Slot Allocation"
            subtitle="How university quotas and merit-based slots work."
          />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-xl p-6 border border-slate-700/60 bg-[#111827] md:col-span-2">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Users size={18} style={{ color: '#F5A623' }} />
                Quota System
              </h3>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex gap-3">
                  <ChevronRight size={16} className="mt-0.5 shrink-0" style={{ color: '#F5A623' }} />
                  Every participating university receives <strong className="text-white">1–2 guaranteed slots</strong>, regardless of merit, to ensure fair representation.
                </li>
                <li className="flex gap-3">
                  <ChevronRight size={16} className="mt-0.5 shrink-0" style={{ color: '#F5A623' }} />
                  Universities may submit multiple teams. Additional slots beyond the guaranteed quota are awarded strictly on <strong className="text-white">merit</strong> (pre-registration performance / ICPC/Codeforces ratings).
                </li>
                <li className="flex gap-3">
                  <ChevronRight size={16} className="mt-0.5 shrink-0" style={{ color: '#F5A623' }} />
                  <strong className="text-white">Leading University</strong> receives a minimum of 3 home-team slots.
                </li>
                <li className="flex gap-3">
                  <ChevronRight size={16} className="mt-0.5 shrink-0" style={{ color: '#F5A623' }} />
                  Total contest capacity: <strong className="text-white">~80 teams</strong>. Slot publication date: <strong className="text-white">January 18, 2027</strong>.
                </li>
              </ul>
            </div>
            <div className="rounded-xl p-6 border border-[#1E4BAE]/40 bg-[#1E4BAE]/5 flex flex-col gap-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Guaranteed Slots</p>
                <p className="font-display text-4xl font-black text-white font-mono">1–2</p>
                <p className="text-slate-400 text-sm">per university</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Total Capacity</p>
                <p className="font-display text-4xl font-black text-white font-mono">~80</p>
                <p className="text-slate-400 text-sm">teams</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Slot Decision</p>
                <p className="font-display text-2xl font-black" style={{ color: '#F5A623' }}>Jan 18</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Contest Environment ───────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Contest Environment"
            subtitle="Official tools, languages, and judge platform."
          />
          <div className="rounded-xl border border-slate-700/60 bg-[#111827] overflow-hidden">
            <div className="grid grid-cols-3 text-xs font-semibold uppercase tracking-widest text-slate-400 bg-[#0D0F1A] px-6 py-3 border-b border-slate-700/60">
              <span>Language</span>
              <span>Compiler / Runtime</span>
              <span>Notes</span>
            </div>
            {CONTEST_ENV.languages.map((lang, i) => (
              <div
                key={lang.name}
                className={`grid grid-cols-3 px-6 py-4 text-sm ${i % 2 === 1 ? 'bg-[#0D0F1A]/40' : ''}`}
              >
                <span className="text-white font-mono font-semibold">{lang.name}</span>
                <span className="text-slate-300 font-mono">{lang.compiler}</span>
                <span className={lang.notes ? 'font-semibold' : 'text-slate-500'} style={{ color: lang.notes ? '#F5A623' : undefined }}>
                  {lang.notes || '—'}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl p-5 border border-slate-700/60 bg-[#111827]">
              <Server size={20} style={{ color: '#38BDF8' }} className="mb-3" />
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Judge Platform</p>
              <p className="text-white font-semibold text-lg">DOMjudge</p>
              <p className="text-slate-400 text-sm mt-1">Industry-standard ICPC judge. Submissions auto-graded in real-time.</p>
            </div>
            <div className="rounded-xl p-5 border border-slate-700/60 bg-[#111827]">
              <Server size={20} style={{ color: '#38BDF8' }} className="mb-3" />
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Allowed IDEs</p>
              <div className="flex flex-wrap gap-2">
                {CONTEST_ENV.ides.map((ide) => (
                  <span key={ide} className="px-3 py-1 rounded-full text-xs font-mono border border-slate-600 text-slate-300">
                    {ide}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── IUPC Timeline ─────────────────────────────────────────────── */}
        <section>
          <SectionHeader title="IUPC Timeline" subtitle="Key dates from pre-registration to main contest." />
          <div className="relative ml-4">
            {/* Vertical line */}
            <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-[#1E4BAE] via-[#F5A623] to-[#38BDF8]" />
            <div className="space-y-8">
              {IUPC_TIMELINE.map((item, i) => (
                <div key={item.date} className="relative flex gap-6 pl-8">
                  {/* Dot */}
                  <div
                    className="absolute left-0 top-1 w-3 h-3 rounded-full border-2 -translate-x-1/2"
                    style={{
                      borderColor: i === IUPC_TIMELINE.length - 1 ? '#F5A623' : '#38BDF8',
                      background: '#0D0F1A',
                    }}
                  />
                  <div>
                    <span className="font-mono text-xs text-slate-400">{item.date}, 2027</span>
                    <h3 className="text-white font-semibold mt-0.5">{item.label}</h3>
                    <p className="text-slate-400 text-sm mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Live Registered Teams ─────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Registered Teams"
            subtitle="Demo data — live registration data will appear here after launch."
          />

          {/* Search bar */}
          <div className="relative mb-6 max-w-md">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by team name or university…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-700 bg-[#111827] text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-[#F5A623]/60 transition-colors"
            />
          </div>

          <div className="rounded-xl border border-slate-700/60 overflow-hidden">
            <div className="grid grid-cols-12 text-xs font-semibold uppercase tracking-widest text-slate-400 bg-[#0A0C16] px-6 py-3 border-b border-slate-700/60">
              <span className="col-span-1">#</span>
              <span className="col-span-3">Team Name</span>
              <span className="col-span-4">University</span>
              <span className="col-span-2">Coach</span>
              <span className="col-span-2">Status</span>
            </div>
            {filtered.length === 0 ? (
              <div className="px-6 py-10 text-center text-slate-500 text-sm">
                No teams match your search.
              </div>
            ) : (
              filtered.map((team, i) => {
                const meta = STATUS_META[team.status]
                return (
                  <div
                    key={team.rank}
                    className={`grid grid-cols-12 px-6 py-4 text-sm items-center ${
                      i % 2 === 1 ? 'bg-[#0D0F1A]/60' : ''
                    } hover:bg-[#1E4BAE]/10 transition-colors`}
                  >
                    <span className="col-span-1 font-mono text-slate-400">{team.rank}</span>
                    <span className="col-span-3 text-white font-medium">{team.teamName}</span>
                    <span className="col-span-4 text-slate-300">{team.university}</span>
                    <span className="col-span-2 text-slate-400 text-xs">{team.coach}</span>
                    <span className="col-span-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${meta.cls}`}>
                        {meta.icon}
                        {meta.label}
                      </span>
                    </span>
                  </div>
                )
              })
            )}
          </div>
          <p className="mt-3 text-slate-500 text-xs">
            Showing {filtered.length} of {SAMPLE_TEAMS.length} demo entries.
          </p>
        </section>

        {/* ── Rulebook CTA ──────────────────────────────────────────────── */}
        <section className="rounded-2xl border border-[#F5A623]/30 bg-[#F5A623]/5 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-xl font-bold text-white mb-1">📄 Official Rulebook</h3>
            <p className="text-slate-400 text-sm">
              Contest rules, code of conduct, judging criteria and appeals process — all in one document.
            </p>
          </div>
          <a
            href="#"
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all hover:scale-105 shrink-0"
            style={{ background: '#F5A623', color: '#0D0F1A' }}
          >
            <Download size={18} />
            Download Rulebook
          </a>
        </section>

      </div>
    </div>
  )
}
