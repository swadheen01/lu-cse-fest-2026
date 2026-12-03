'use client'

import { Server, Download, Calendar, Clock, Users, Wallet, Trophy } from 'lucide-react'
import { getSegment, iupcFees } from '@/lib/data'
import { useContent } from '@/components/ContentProvider'
import IupcRegistrationButtons from '@/components/IupcRegistrationButtons'
import RegisteredTeams from '@/components/RegisteredTeams'
import SegmentBackdrop from '@/components/SegmentBackdrop'
import PartnerLogo from '@/components/PartnerLogo'
import PrizeList from '@/components/PrizeList'

const CONTEST_ENV = {
  languages: [
    { name: 'C++20 / C++23', compiler: 'GCC 13', notes: 'Recommended' },
    { name: 'Java 17', compiler: 'OpenJDK 17', notes: '' },
    { name: 'Python 3.11', compiler: 'CPython 3.11', notes: '' },
    { name: 'Kotlin', compiler: 'Kotlin 1.9', notes: '' },
  ],
  ides: ['VS Code', 'CLion', 'Code::Blocks'],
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
  const content = useContent()
  const iupc = getSegment(content, 'iupc')
  const fees = iupcFees(content)
  const IUPC_PRIZE_POOL = iupc?.prizePool ?? ''
  const IUPC_TIMELINE = [
    { date: 'Jan 15', label: 'Pre-Registration Deadline', desc: 'Free team pre-registration closes.' },
    { date: content.iupc.slotPublication, label: 'Shortlist Published', desc: 'Registration (Phase 2) opens.' },
    { date: 'Jan 22', label: 'Payment Deadline', desc: `${fees.withoutCoachLabel} without coach · ${fees.withCoachLabel} with coach.` },
    { date: 'Jan 29', label: 'Mock Contest', desc: `Practice run on ${content.iupc.judge}.` },
    { date: 'Jan 30', label: 'Main Contest', desc: iupc?.time ?? '' },
  ]
  return (
    <div className="min-h-screen bg-[#0D0F1A]">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      {/* Theme-aware backgrounds (classes have light-mode overrides in globals.css) */}
      <section className="relative isolate flex flex-col items-center justify-center text-center px-4 pt-36 pb-24 overflow-hidden hero-gradient">
        {iupc && <SegmentBackdrop segment={iupc} variant="hero" focus="center" className="-z-10" />}
        {/* Decorative orbs */}
        <div className="absolute top-10 left-1/4 w-72 h-72 rounded-full blur-3xl opacity-20"
          style={{ background: '#1E4BAE' }} />
        <div className="absolute bottom-0 right-1/4 w-56 h-56 rounded-full blur-3xl opacity-15"
          style={{ background: '#38BDF8' }} />

        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#1E4BAE]/50 text-[#38BDF8] text-xs font-mono mb-6">
          ★ National
        </span>
        <h1 className="font-display text-[2.1rem] sm:text-6xl lg:text-7xl font-black text-white mb-4 leading-[1.05] max-w-5xl">
          <span className="lux-gold">Inter-University Programming Contest</span>
          <span className="block mt-2 text-2xl sm:text-4xl text-slate-300">(IUPC)</span>
        </h1>
        <p className="text-slate-300 text-lg sm:text-xl max-w-2xl mb-4">
          {iupc?.tagline}
        </p>
        {content.iupc.poweredBy && (
          <p className="mb-6 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/[0.06] text-xs font-mono text-slate-400">
            Powered by <PartnerLogo name={content.iupc.poweredBy} height={22} textClassName="text-[#38BDF8] font-bold tracking-wide" />
            <span className="text-slate-600">·</span>
            Judged on <strong className="text-white font-bold">{content.iupc.judge}</strong>
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 w-full max-w-sm sm:max-w-none sm:w-auto sm:flex sm:flex-wrap sm:gap-3 justify-center text-xs sm:text-sm">
          <span className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            <Calendar size={14} className="text-[#F5A623]" /> {iupc?.date}
          </span>
          <span className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            <Clock size={14} className="text-[#38BDF8]" /> {iupc?.time}
          </span>
          <span className="col-span-2 inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            <Users size={14} className="text-[#38BDF8]" /> {iupc?.teamSize}
          </span>
          <span className="col-span-2 inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-mono">
            <Wallet size={14} className="text-[#38BDF8]" /> {fees.withoutCoachLabel} w/o coach · {fees.withCoachLabel} with coach
          </span>
          <span className="col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#F5A623]/50 text-[#F5A623] font-mono">
            <Trophy size={14} /> Prize Pool {IUPC_PRIZE_POOL}
          </span>
        </div>
        <div className="mt-8 w-full flex justify-center">
          <IupcRegistrationButtons align="center" />
        </div>
        <div className="mt-4 flex gap-4 flex-wrap justify-center">
          <a
            href="/rules/LU-IUPC-2027-Rulebook.pdf"
            target="_blank"
            rel="noopener"
            className="px-7 py-3 rounded-lg font-semibold border transition-all hover:bg-[#F5A623]/10"
            style={{ borderColor: '#F5A623', color: '#F5A623' }}
          >
            <Download size={16} className="inline mr-2" />
            Rulebook
          </a>
          {iupc?.showTeams && (
            <a href="#teams" className="btn-ghost px-7 py-3 rounded-lg font-semibold">
              View Registered Teams ↓
            </a>
          )}
        </div>
      </section>

      {/* ── Registered Teams — large showcase, only when published by admin ── */}
      {iupc?.showTeams && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
          <RegisteredTeams segment="iupc" variant="showcase" />
        </div>
      )}

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 sm:space-y-24">

        {/* ── Prize Breakdown (compact) ── */}
        <PrizeList prizes={iupc?.prizes ?? []} pool={IUPC_PRIZE_POOL} />

        {/* ── Contest Environment ───────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Contest Environment"
            subtitle="Official tools, languages, and judge platform."
          />
          <div className="lux-card rounded-2xl overflow-hidden" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
            <div className="grid grid-cols-3 text-xs font-semibold uppercase tracking-widest text-slate-400 px-6 py-3 border-b border-white/[0.06]">
              <span>Language</span>
              <span>Compiler / Runtime</span>
              <span>Notes</span>
            </div>
            {CONTEST_ENV.languages.map((lang, i) => (
              <div
                key={lang.name}
                className={`grid grid-cols-3 px-6 py-4 text-sm border-b border-white/[0.04] last:border-0 ${i % 2 === 1 ? 'lux-zebra' : ''}`}
              >
                <span className="text-white font-mono font-semibold">{lang.name}</span>
                <span className="text-slate-300 font-mono">{lang.compiler}</span>
                <span className={lang.notes ? 'font-semibold text-[#F5A623]' : 'text-slate-500'}>
                  {lang.notes || '—'}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            <div className="lux-card rounded-2xl p-5" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
              <Server size={20} className="mb-3 text-[#38BDF8]" />
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Online Judge</p>
              <p className="text-white font-semibold text-lg">{content.iupc.judge}</p>
              <p className="text-slate-400 text-sm mt-1">Official contest platform. Submissions are judged in real time.</p>
            </div>
            <div className="lux-card rounded-2xl p-5" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
              <Server size={20} className="mb-3 text-[#38BDF8]" />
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
                    className="absolute left-0 top-1 w-3 h-3 rounded-full border-2 -translate-x-1/2 bg-[var(--bg-primary)]"
                    style={{ borderColor: i === IUPC_TIMELINE.length - 1 ? '#F5A623' : '#38BDF8' }}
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

        {/* ── Rulebook CTA ──────────────────────────────────────────────── */}
        <section className="rounded-2xl border border-[#F5A623]/30 bg-[#F5A623]/5 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-xl font-bold text-white mb-1">Official Rulebook</h3>
            <p className="text-slate-400 text-sm">
              Contest rules, code of conduct, judging criteria and appeals process — all in one document.
            </p>
          </div>
          <a
            href="/rules/LU-IUPC-2027-Rulebook.pdf"
            download="LU-IUPC-2027-Rulebook.pdf"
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
