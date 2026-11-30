'use client';

import { Trophy, Building2, Layers, Users, type LucideIcon } from 'lucide-react';
import { useContent } from './ContentProvider';
import SectionHeading from './ui/SectionHeading';

interface StatItem {
  icon: LucideIcon;
  value: string;
  label: string;
  color: string;
}

export default function StatsSection() {
  const { fest, segments } = useContent();
  const stats: StatItem[] = [
    { icon: Trophy, value: fest.totalPrizePool, label: 'Total Prize Pool', color: '#F5A623' },
    { icon: Building2, value: fest.universities, label: 'Universities', color: '#38BDF8' },
    { icon: Layers, value: String(segments.length), label: 'Segments', color: '#A855F7' },
    { icon: Users, value: fest.participants, label: 'Participants', color: '#E8431A' },
  ];

  return (
    <section className="relative w-full py-24 bg-[#0B0D17] overflow-hidden">
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] opacity-15 blur-[140px]" style={{ background: '#1E4BAE' }} />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading eyebrow="Scale & Impact" title={<>By The <span className="lux-gold">Numbers</span></>} className="mb-14" />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stats.map(({ icon: Icon, value, label, color }) => (
            <div key={label} className="lux-card lux-hover rounded-[28px] p-6 sm:p-8 flex flex-col items-start" style={{ ['--lux-accent' as string]: color }}>
              <span className="w-11 h-11 rounded-2xl flex items-center justify-center mb-6" style={{ background: `${color}14`, color }}>
                <Icon size={20} />
              </span>
              <span className={`font-black font-mono text-white tracking-tight leading-none whitespace-nowrap ${value.length > 8 ? 'text-xl sm:text-2xl lg:text-3xl' : 'text-2xl sm:text-4xl'}`}>{value}</span>
              <span className="mt-3 text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
