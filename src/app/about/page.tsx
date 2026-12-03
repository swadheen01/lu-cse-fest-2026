import type { Metadata } from 'next';
import PartnerLogo from '@/components/PartnerLogo';
import { Mail, Phone, MapPin, GraduationCap, Users } from 'lucide-react';
import { getSiteContent } from '@/lib/content/store';
import PreviousEventsSection from '@/components/PreviousEventsSection';
import CommitteeSection from '@/components/CommitteeSection';

export const metadata: Metadata = {
  title: 'About LUCC | LU CSE FEST 2027',
  description: 'Leading University Computer Club (LUCC) — organizer of LU CSE FEST.',
};

export default async function AboutPage() {
  const { fest, committee } = await getSiteContent();
  const paragraphs = fest.aboutLucc.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const tel = fest.contactPhone.replace(/[^+\d]/g, '');

  const facts = [
    { icon: Users, label: 'Organizer', value: 'Leading University Computer Club (LUCC)', color: '#F5A623' },
    { icon: GraduationCap, label: 'Host', value: 'Department of CSE, Leading University', color: '#38BDF8' },
    { icon: MapPin, label: 'Campus', value: fest.venueAddress, color: '#10B981' },
  ];

  return (
    <div className="relative min-h-screen bg-[#0D0F1A]">
      <section className="relative px-4 pt-32 pb-16 overflow-hidden hero-gradient">
        <div className="relative max-w-5xl mx-auto">
          <div className="lux-card rounded-[32px] p-7 sm:p-12 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <span className="lux-eyebrow">About</span>
              <h1 className="mt-4 text-4xl sm:text-6xl font-black text-white font-display leading-[1.02]">
                About <span className="lux-gold">LUCC</span>
              </h1>
              <div className="mt-6 space-y-4 max-w-2xl">
                {paragraphs.map((p, i) => (
                  <p key={i} className="text-base sm:text-lg leading-relaxed text-slate-300">{p}</p>
                ))}
              </div>
            </div>
            <div className="relative mx-auto flex items-center justify-center px-2">
              <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-[#F5A623]/20 via-[#38BDF8]/15 to-[#E8431A]/20 blur-2xl" />
              <PartnerLogo name="LUCC" height={96} className="relative max-w-full [&>img]:max-w-[16rem] sm:[&>img]:max-w-none [&>img]:h-auto sm:[&>img]:h-full" />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {facts.map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="lux-card rounded-2xl p-5 flex items-start gap-3.5" style={{ ['--lux-accent' as string]: color }}>
                <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}14`, color }}><Icon size={18} /></span>
                <span>
                  <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-slate-500">{label}</span>
                  <span className="block mt-0.5 text-sm font-semibold text-white">{value}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a href={`mailto:${fest.contactEmail}`} className="lux-card lux-hover rounded-2xl p-5 flex items-center gap-3.5" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
              <Mail size={18} className="text-[#38BDF8] shrink-0" />
              <span className="text-sm font-semibold text-white break-all">{fest.contactEmail}</span>
            </a>
            <a href={`tel:${tel}`} className="lux-card lux-hover rounded-2xl p-5 flex items-center gap-3.5" style={{ ['--lux-accent' as string]: '#10B981' }}>
              <Phone size={18} className="text-emerald-400 shrink-0" />
              <span className="text-sm font-semibold text-white font-mono">{fest.contactPhone}</span>
            </a>
          </div>
        </div>
      </section>

      <CommitteeSection committee={committee} />

      <PreviousEventsSection />
    </div>
  );
}
