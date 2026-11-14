'use client';

import { Trophy, Building2, Layers, Users } from 'lucide-react';

interface StatItem {
  icon: any;
  value: string;
  label: string;
  sub: string;
  glowColor: string;
}

const STATS: StatItem[] = [
  {
    icon: Trophy,
    value: '৳ 3,50,000+',
    label: 'Total Prize Pool',
    sub: 'Across 10+ national competitions',
    glowColor: '#F5A623',
  },
  {
    icon: Building2,
    value: '50+',
    label: 'Universities',
    sub: 'From all across Bangladesh',
    glowColor: '#38BDF8',
  },
  {
    icon: Layers,
    value: '10+',
    label: 'Arena Segments',
    sub: 'National & Intra-LU events',
    glowColor: '#F5A623',
  },
  {
    icon: Users,
    value: '1,000+',
    label: 'Expected Coders',
    sub: 'Delegates & participants in Sylhet',
    glowColor: '#E8431A',
  },
];

export default function StatsSection() {
  return (
    <section className="relative w-full py-24 bg-[#0B0D17] overflow-hidden">
      {/* Background ambient lighting */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] opacity-15 blur-[140px]"
        style={{ background: '#1E4BAE' }}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="mb-16 text-center">
          <p className="text-[#38BDF8] uppercase tracking-widest text-xs font-semibold mb-3 font-mono">
            Scale & Impact
          </p>
          <h2 className="text-4xl sm:text-5xl font-black text-white font-display">
            By The <span className="text-[#F5A623]">Numbers</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
          <p className="mt-4 text-sm sm:text-base text-slate-400 font-sans max-w-lg mx-auto leading-relaxed">
            Sylhet&apos;s grandest inter-university battleground for coders, designers, and innovators.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="relative rounded-3xl p-8 bg-gradient-to-b from-[#141B2D] to-[#0E1424] border border-slate-800 transition-all duration-300 hover:border-[#F5A623]/70 hover:shadow-[0_15px_35px_rgba(245,166,35,0.15)] hover:-translate-y-1.5 flex flex-col items-center text-center group overflow-hidden"
              >
                {/* Glowing top line */}
                <div
                  className="absolute top-0 left-0 right-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${stat.glowColor}, transparent)`,
                  }}
                />

                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-inner"
                  style={{
                    backgroundColor: `${stat.glowColor}15`,
                    borderColor: `${stat.glowColor}35`,
                    borderWidth: '1px',
                    color: stat.glowColor,
                  }}
                >
                  <Icon size={26} />
                </div>

                <span className="text-3xl sm:text-4xl lg:text-5xl font-black font-mono text-[#F5A623] tracking-tight text-glow-gold">
                  {stat.value}
                </span>

                <span className="mt-3 text-sm font-bold uppercase tracking-wider text-slate-100 font-display">
                  {stat.label}
                </span>

                <span className="mt-1 text-xs text-slate-400 font-sans">
                  {stat.sub}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
