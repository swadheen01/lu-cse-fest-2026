import { getSiteContent } from '@/lib/content/store';
import { Sparkles, Trophy } from 'lucide-react';

export default async function TimelineSection() {
  const TIMELINE = (await getSiteContent()).timeline;
  return (
    <section id="timeline" className="relative py-12 sm:py-16 px-4 bg-[#0D0F1A] overflow-hidden border-t border-b border-slate-800/80">
      {/* Background ambient lighting */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          background: 'radial-gradient(circle at 50% 40%, #1E4BAE 0%, transparent 60%)',
        }}
      />

      <div className="relative max-w-4xl mx-auto">
        {/* Compact Header */}
        <div className="text-center mb-8 sm:mb-10">
          <p className="text-[#38BDF8] uppercase tracking-widest text-[11px] font-semibold mb-1 font-mono">
            Roadmap &amp; Milestones
          </p>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-display">
            Master <span className="text-[#F5A623]">Timeline</span>
          </h2>
          <div className="mx-auto mt-2 h-0.5 w-12 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
        </div>

        {/* ── DESKTOP CONNECTED GRAPH (md+) ── */}
        <div className="hidden md:block relative">
          {/* Central Connected Circuit Graph Bus Line */}
          <div className="absolute left-1/2 top-4 bottom-4 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#38BDF8] via-[#F5A623] to-[#E8431A] shadow-[0_0_10px_rgba(245,166,35,0.4)]" />

          <div className="space-y-3.5">
            {TIMELINE.map((item, index) => {
              const isDay1 = index === TIMELINE.length - 2;
              const isDay2 = index === TIMELINE.length - 1;
              const isFestDay = isDay1 || isDay2;
              const isLeft = index % 2 === 0;

              return (
                <div key={`${item.title}-${index}`} className="relative flex items-center justify-between">
                  {/* Left Column Card */}
                  <div className={`w-[46%] ${isLeft ? 'text-right' : 'order-2 text-left'}`}>
                    <div
                      className={`inline-block rounded-xl p-3 sm:p-3.5 border transition-all duration-200 text-left w-full hover:-translate-y-0.5 shadow-md ${
                        isDay2
                          ? 'border-[#F5A623] bg-gradient-to-br from-[#241B08]/90 to-[#161D2E]/90 shadow-[0_0_20px_rgba(245,166,35,0.25)]'
                          : isDay1
                          ? 'border-[#38BDF8]/60 bg-gradient-to-br from-[#0C1E38]/90 to-[#161D2E]/90'
                          : 'border-slate-800 bg-[#161D2E]/85 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                            isDay2
                              ? 'bg-[#F5A623] text-[#0D0F1A]'
                              : isDay1
                              ? 'bg-[#38BDF8] text-[#0D0F1A]'
                              : 'bg-slate-800 text-[#F5A623] border border-slate-700/60'
                          }`}
                        >
                          {item.date}
                        </span>
                        {isDay2 ? (
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                            <Trophy size={11} /> Grand Finale 🎉
                          </span>
                        ) : isDay1 ? (
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8] bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/30 flex items-center gap-1">
                            <Sparkles size={11} /> Day 1
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-slate-500">
                            Stage {String(index + 1).padStart(2, '0')}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-sm sm:text-base font-bold font-display leading-tight mb-1 ${
                          isFestDay ? 'text-white' : 'text-slate-100'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-snug line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Centered Glowing Graph Node */}
                  <div className="absolute left-1/2 -translate-x-1/2 z-10 flex items-center justify-center">
                    <div
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                        isDay2
                          ? 'border-[#F5A623] bg-gradient-to-tr from-[#F5A623] to-[#E8431A] text-[#0D0F1A] shadow-[0_0_16px_#F5A623] scale-110'
                          : isDay1
                          ? 'border-[#38BDF8] bg-[#0C1E38] text-[#38BDF8] shadow-[0_0_12px_#38BDF8]'
                          : 'border-slate-700 bg-[#161D2E] text-slate-400 shadow-md'
                      }`}
                    >
                      {isDay2 ? (
                        <Trophy size={13} className="stroke-[2.5]" />
                      ) : isDay1 ? (
                        <Sparkles size={13} />
                      ) : (
                        <span className="text-[10px] font-mono font-bold">{index + 1}</span>
                      )}
                    </div>
                  </div>

                  {/* Empty Spacer Column for layout balance */}
                  <div className={`w-[46%] ${isLeft ? 'order-2' : ''}`} />
                </div>
              );
            })}
          </div>
        </div>

        {/* ── MOBILE CONNECTED GRAPH (< md) ── */}
        <div className="md:hidden relative pl-7 border-l-2 border-[#F5A623]/50 space-y-3 ml-3">
          {TIMELINE.map((item, index) => {
            const isDay1 = index === TIMELINE.length - 2;
            const isDay2 = index === TIMELINE.length - 1;

            return (
              <div key={`${item.title}-${index}`} className="relative">
                {/* Graph Node on Mobile Rail */}
                <div
                  className={`absolute -left-[35px] top-2 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    isDay2
                      ? 'border-[#F5A623] bg-[#F5A623] text-[#0D0F1A] shadow-[0_0_10px_#F5A623]'
                      : isDay1
                      ? 'border-[#38BDF8] bg-[#38BDF8] text-[#0D0F1A]'
                      : 'border-slate-600 bg-[#161D2E] text-slate-400'
                  }`}
                >
                  <span className="text-[9px] font-mono font-bold">{index + 1}</span>
                </div>

                <div
                  className={`rounded-xl p-3 border ${
                    isDay2
                      ? 'border-[#F5A623] bg-[#241B08]/90'
                      : isDay1
                      ? 'border-[#38BDF8]/60 bg-[#0C1E38]/90'
                      : 'border-slate-800 bg-[#161D2E]/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold text-[#F5A623]">
                      {item.date}
                    </span>
                    {isDay2 && (
                      <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase">
                        Finale 🎉
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-white font-display mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-snug">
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
