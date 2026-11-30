import Link from 'next/link';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { getSiteContent } from '@/lib/content/store';
import { PRIZE_ICONS, getSegment, iupcFees } from '@/lib/data';
import IupcRegistrationButtons from './IupcRegistrationButtons';

export default async function FlagshipSpotlight() {
  const content = await getSiteContent();
  const iupc = getSegment(content, 'iupc');
  if (!iupc) return null;
  const fees = iupcFees(content);
  const top = iupc.prizes.slice(0, 3);
  const rest = iupc.prizes.slice(3);

  const specs = [
    ['Online Judge', content.iupc.judge],
    ['Duration', iupc.time],
    ['Team', iupc.teamSize],
    ['Date', iupc.date],
  ];

  return (
    <section className="relative overflow-hidden py-16 sm:py-28 px-4 bg-[#0D0F1A]">
      <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, #1E4BAE 0%, transparent 70%)' }} />

      <div className="relative max-w-6xl mx-auto">
        <div className="lux-card rounded-[28px] sm:rounded-[36px] p-5 sm:p-12 lg:p-14" style={{ ['--lux-accent' as string]: '#F5A623' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left */}
            <div className="lg:col-span-7">
              <span className="lux-eyebrow"><span className="sm:hidden">Flagship Contest</span><span className="hidden sm:inline">Flagship · Inter-University Programming Contest</span></span>
              <h2 className="mt-5 text-6xl sm:text-7xl font-black text-white font-display leading-[0.95]">
                <span className="lux-gold">IUPC</span>
              </h2>
              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-slate-400">{iupc.tagline}</p>
              {content.iupc.poweredBy && (
                <p className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/[0.06] text-xs font-mono text-slate-400">
                  Powered by <strong className="text-[#38BDF8] font-bold tracking-wide">{content.iupc.poweredBy}</strong>
                </p>
              )}

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500">Prize Pool</span>
                <span className="text-[2.1rem] leading-none sm:text-5xl font-black font-mono lux-gold whitespace-nowrap">{iupc.prizePool}</span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
                {top.map((p, i) => (
                  <div key={p.position} className={`rounded-2xl p-3 sm:p-4 border ${i === 0 ? 'border-[#F5A623]/40 bg-[#F5A623]/[0.07]' : 'border-white/[0.07] bg-white/[0.02]'}`}>
                    <span className="text-xl">{PRIZE_ICONS[i]}</span>
                    <p className="mt-2 text-[11px] text-slate-400 leading-tight">{p.position}</p>
                    <p className={`mt-1 font-mono font-black text-[13px] sm:text-base whitespace-nowrap ${i === 0 ? 'text-[#F5A623] sm:text-lg' : 'text-white'}`}>{p.amount}</p>
                  </div>
                ))}
              </div>
              {rest.length > 0 && (
                <p className="mt-3 text-xs font-mono text-slate-500">
                  <Trophy size={12} className="inline -mt-0.5 mr-1 text-[#F5A623]" />
                  + {rest.length} more prizes — {rest[0].position} to {rest[rest.length - 1].position}
                </p>
              )}

              <div className="mt-8">
                <IupcRegistrationButtons />
              </div>
            </div>

            {/* Right */}
            <div className="lg:col-span-5 space-y-3">
              <dl className="grid grid-cols-2 gap-3">
                {specs.map(([k, v]) => (
                  <div key={k} className="lux-spec"><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <div className="rounded-2xl p-5 border border-[#F5A623]/25 bg-[#F5A623]/[0.05]">
                <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-slate-500">Entry Fee (after shortlisting)</span>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-lg sm:text-xl font-black font-mono text-[#F5A623] whitespace-nowrap">{fees.withoutCoachLabel}</p>
                    <p className="text-[11px] text-slate-400">Without coach</p>
                  </div>
                  <div>
                    <p className="text-lg sm:text-xl font-black font-mono text-[#F5A623] whitespace-nowrap">{fees.withCoachLabel}</p>
                    <p className="text-[11px] text-slate-400">With coach</p>
                  </div>
                </div>
              </div>
              <Link href="/iupc" className="btn-ghost flex items-center justify-between px-5 py-4 rounded-2xl text-sm font-semibold">
                IUPC Hub <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
