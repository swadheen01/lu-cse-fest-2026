import { TIMELINE } from '@/lib/data';
import { Calendar, Check, Clock, Sparkles } from 'lucide-react';

export default function TimelineSection() {
  return (
    <section className="relative py-28 px-4 bg-[#111827] overflow-hidden">
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #1E4BAE 0%, transparent 60%)',
        }}
      />

      <div className="relative max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <p className="text-[#38BDF8] uppercase tracking-widest text-xs font-semibold mb-2 font-mono">
            Roadmap to Glory
          </p>
          <h2
            className="text-3xl sm:text-5xl font-black text-white font-display"
          >
            Master <span className="text-[#F5A623]">Timeline</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
          <p className="mt-4 text-sm sm:text-base text-slate-400 max-w-md mx-auto">
            From registration launches to the grand champion crowning at Leading University.
          </p>
        </div>

        {/* ── DESKTOP TIMELINE (md+) ── */}
        <div className="hidden md:block relative">
          {/* Glowing central laser line */}
          <div className="absolute left-1/2 top-4 bottom-4 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#1E4BAE] via-[#F5A623] to-[#38BDF8] shadow-[0_0_12px_rgba(245,166,35,0.5)]" />

          <div className="space-y-12">
            {TIMELINE.map((item, index) => {
              const isMainDay = index === TIMELINE.length - 1;
              const isLeft = index % 2 === 0;

              return (
                <div key={index} className="relative flex items-center justify-between">
                  {/* Left Column */}
                  <div className={`w-5/12 ${isLeft ? 'text-right pr-8' : 'order-2 text-left pl-8'}`}>
                    <div
                      className={`inline-block rounded-2xl p-6 border transition-all duration-300 hover:scale-[1.02] text-left w-full ${
                        isMainDay
                          ? 'border-[#F5A623] bg-gradient-to-br from-[#241B08] to-[#161D2E] shadow-[0_0_35px_rgba(245,166,35,0.25)]'
                          : 'border-slate-800 bg-[#161D2E] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-mono font-bold text-[#F5A623] px-2.5 py-1 rounded bg-[#F5A623]/10 border border-[#F5A623]/30">
                          {item.date}
                        </span>
                        {isMainDay && (
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                            Grand Finale 🎉
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-bold text-white font-display mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Centered Glowing Node */}
                  <div className="absolute left-1/2 -translate-x-1/2 z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 border-[#0D0F1A] bg-[#161D2E] shadow-xl">
                    {isMainDay ? (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F5A623] to-[#E8431A] flex items-center justify-center text-white shadow-[0_0_20px_#F5A623] animate-pulse">
                        <Sparkles size={18} />
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8]" />
                    )}
                  </div>

                  {/* Empty Spacer Column for balance */}
                  <div className={`w-5/12 ${isLeft ? 'order-2' : ''}`} />
                </div>
              );
            })}
          </div>
        </div>

        {/* ── MOBILE TIMELINE (< md) ── */}
        <div className="md:hidden relative pl-8 border-l-2 border-[#F5A623]/40 space-y-8 ml-4">
          {TIMELINE.map((item, index) => {
            const isMainDay = index === TIMELINE.length - 1;

            return (
              <div key={index} className="relative">
                {/* Node icon on line */}
                <div className="absolute -left-[41px] top-1.5 w-6 h-6 rounded-full border-2 border-[#0D0F1A] bg-[#F5A623] shadow-[0_0_10px_#F5A623] flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#0D0F1A]" />
                </div>

                <div
                  className={`rounded-2xl p-5 border ${
                    isMainDay
                      ? 'border-[#F5A623] bg-[#241B08]'
                      : 'border-slate-800 bg-[#161D2E]'
                  }`}
                >
                  <span className="text-xs font-mono font-bold text-[#F5A623] block mb-1">
                    {item.date}
                  </span>
                  <h3 className="text-lg font-bold text-white font-display mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}