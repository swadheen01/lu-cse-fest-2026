import Link from 'next/link';
import { SEGMENTS } from '@/lib/data';
import { Trophy, Code2, Users, CreditCard, Sparkles, Server, Clock, ArrowRight, ExternalLink } from 'lucide-react';

const iupc = SEGMENTS.find((s) => s.slug === 'iupc')!;

export default function FlagshipSpotlight() {
  return (
    <section className="relative overflow-hidden py-28 px-4 bg-[#0D0F1A]">
      {/* Central Surma twilight glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background: 'radial-gradient(ellipse 70% 50% at 50% 50%, #1E4BAE 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Flagship Header Banner */}
        <div className="rounded-3xl border border-[#F5A623]/40 bg-gradient-to-br from-[#161D2E] via-[#111827] to-[#0D0F1A] p-8 sm:p-12 lg:p-14 shadow-[0_20px_60px_rgba(0,0,0,0.65)] relative overflow-hidden">
          {/* Top glowing accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F5A623] via-[#E8431A] to-[#38BDF8]" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* ── Left Column: Event Showcase ── */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/35 shadow-sm">
                  <Sparkles size={14} />
                  FLAGSHIP TOURNAMENT
                </span>
                <span className="px-3.5 py-1.5 rounded-full text-xs font-mono font-bold badge-national">
                  🌐 ALL BANGLADESH UNIVERSITIES
                </span>
              </div>

              <div>
                <h2 className="text-4xl sm:text-6xl font-black text-white leading-tight font-display">
                  National <span className="text-[#38BDF8] text-glow-cyan">IUPC</span>
                </h2>
                <p className="text-xl sm:text-2xl text-[#F5A623] italic font-semibold mt-2">
                  &ldquo;5 Hours. Pure Code. No Limits.&rdquo;
                </p>
              </div>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                The flagship Inter-University Programming Contest of LU CSE FEST 2027. Battle the finest algorithmic minds from across Bangladesh on <strong className="text-[#38BDF8]">DOMjudge</strong>. Solve high-stakes algorithmic challenges and claim glory for your university.
              </p>

              {/* Prize Pool Highlights */}
              <div className="rounded-2xl p-6 bg-[#0D0F1A]/95 border border-slate-800 space-y-4 shadow-inner">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
                    <Trophy size={16} className="text-[#F5A623]" /> Prize Pool Distribution
                  </span>
                  <span className="text-sm font-mono font-extrabold text-[#F5A623] text-glow-gold">
                    Total: {iupc.prizePool}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5A623]/15 border border-[#F5A623]/40 shadow-sm">
                    <span className="font-bold text-white flex items-center gap-1.5">🥇 Champion</span>
                    <span className="font-mono font-black text-[#F5A623] text-sm">৳ 1,00,000</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#161D2E] border border-slate-800">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5">🥈 1st Runner-Up</span>
                    <span className="font-mono font-bold text-[#38BDF8]">৳ 60,000</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#161D2E] border border-slate-800">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5">🥉 2nd Runner-Up</span>
                    <span className="font-mono font-bold text-[#38BDF8]">৳ 40,000</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#161D2E] border border-slate-800">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5">🏅 Top Sylhet Team</span>
                    <span className="font-mono font-bold text-[#38BDF8]">৳ 15,000</span>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/register?segment=iupc"
                  className="px-8 py-3.5 rounded-xl font-bold font-mono text-xs uppercase tracking-wider transition-all duration-300 shadow-[0_0_25px_rgba(245,166,35,0.4)] hover:shadow-[0_0_40px_rgba(245,166,35,0.7)] hover:scale-105"
                  style={{
                    background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
                    color: '#0D0F1A',
                  }}
                >
                  Register Team for IUPC →
                </Link>
                <Link
                  href="/iupc"
                  className="px-7 py-3.5 rounded-xl font-semibold font-mono text-xs text-slate-200 border border-slate-700 bg-[#161D2E] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all flex items-center gap-2 hover:scale-105"
                >
                  <span>Dedicated IUPC Hub</span>
                  <ExternalLink size={14} />
                </Link>
              </div>
            </div>

            {/* ── Right Column: Specs Card ── */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl p-7 bg-[#0B0D17] border border-slate-800 space-y-4 shadow-xl">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
                    Contest Environment & Specs
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#161D2E] border border-slate-800 text-xs sm:text-sm">
                    <span className="text-slate-400 flex items-center gap-2.5">
                      <Server size={16} className="text-[#38BDF8]" /> Judge System
                    </span>
                    <span className="text-white font-mono font-bold">DOMjudge (Real-time)</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#161D2E] border border-slate-800 text-xs sm:text-sm">
                    <span className="text-slate-400 flex items-center gap-2.5">
                      <Code2 size={16} className="text-[#38BDF8]" /> Compilers
                    </span>
                    <span className="text-white font-mono font-bold">C++20, Java, Python, Kotlin</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#161D2E] border border-slate-800 text-xs sm:text-sm">
                    <span className="text-slate-400 flex items-center gap-2.5">
                      <Clock size={16} className="text-[#F5A623]" /> Duration
                    </span>
                    <span className="text-white font-mono font-bold">5 Hours (9:00 AM – 2:00 PM)</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#161D2E] border border-slate-800 text-xs sm:text-sm">
                    <span className="text-slate-400 flex items-center gap-2.5">
                      <Users size={16} className="text-[#F5A623]" /> Team Size
                    </span>
                    <span className="text-white font-mono font-bold">3 Contestants + 1 Coach</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#161D2E] border border-slate-800 text-xs sm:text-sm">
                    <span className="text-slate-400 flex items-center gap-2.5">
                      <CreditCard size={16} className="text-[#F5A623]" /> Entry Fee
                    </span>
                    <span className="text-[#F5A623] font-mono font-bold">৳ 500 / team</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#111827] border border-[#38BDF8]/25 text-xs text-slate-300 leading-relaxed">
                  <span className="text-[#38BDF8] font-bold">📌 Quota Rule:</span> Every participating university receives 1–2 guaranteed team slots. Extra slots allocated strictly on merit.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
