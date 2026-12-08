import Link from 'next/link';
import { Mail, Sparkles, Handshake, ArrowUpRight, Code2, Users, GraduationCap } from 'lucide-react';
import { getSiteContent } from '@/lib/content/store';
import SectionHeading from './ui/SectionHeading';
import PartnerLogo, { partnerLogo } from './PartnerLogo';

export default async function SponsorsSection() {
  const { iupc, fest } = await getSiteContent();
  const poweredBy = iupc.poweredBy.trim(); // '' = not disclosed yet → "Announcing soon"
  const judge = iupc.judge.trim() || 'To be announced';
  const mail = `mailto:${fest.contactEmail}?subject=${encodeURIComponent(`Sponsorship – ${fest.name} ${fest.year}`)}`;

  const partners = [
    { name: judge, role: 'IUPC Problem Setters & Judges', Icon: Code2 },
    { name: 'LUCC', role: 'Organizer', Icon: Users },
    { name: 'Dept. of CSE', role: 'Host · Leading University', Icon: GraduationCap },
  ];

  return (
    <section id="sponsors" className="relative py-16 sm:py-24 px-4 overflow-hidden bg-[#0B0D17]">
      <div className="relative max-w-6xl mx-auto">
        <SectionHeading index="04" eyebrow="Sponsors" title={<>Sponsors &amp; <span className="lux-gold">Partners</span></>} className="mb-8 sm:mb-12" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Title sponsor slot */}
          <div className="lux-card rounded-[28px] p-5 sm:p-8 flex flex-col" style={{ ['--lux-accent' as string]: '#F5A623' }}>
            <span className="w-12 h-12 rounded-2xl bg-[#F5A623]/10 flex items-center justify-center text-[#F5A623]"><Sparkles size={22} /></span>
            <span className="mt-4 sm:mt-6 text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-slate-500">Title Sponsor</span>
            <h3 className="mt-1 text-2xl font-bold text-white font-display">Your brand here</h3>
            <a href={mail} className="btn-lux mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold sm:self-start">
              <Mail size={16} /> Become a sponsor
            </a>
          </div>

          {/* IUPC powered by */}
          <div className="lux-card rounded-[28px] p-5 sm:p-8 flex flex-col" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
            <span className="w-12 h-12 rounded-2xl bg-[#38BDF8]/10 flex items-center justify-center text-[#38BDF8]"><Handshake size={22} /></span>
            <span className="mt-4 sm:mt-6 text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-slate-500">IUPC Powered By</span>
            <h3 className="mt-3">
              {poweredBy ? (
                <PartnerLogo name={poweredBy} height={40} textClassName="text-3xl font-black text-white font-display" />
              ) : (
                <span className="text-2xl font-bold text-white font-display">Announcing soon</span>
              )}
            </h3>
            <Link href="/iupc" className="btn-ghost mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold sm:self-start">
              IUPC <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="mt-4 sm:mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
          {partners.map((p) => (
            <div key={p.role} className="lux-card rounded-2xl p-3 sm:p-5 text-center">
              {partnerLogo(p.name) ? (
                <div className="h-9 flex items-center justify-center"><PartnerLogo name={p.name} height={26} /></div>
              ) : (
                <>
                  <span className="mx-auto w-9 h-9 rounded-xl bg-white/[0.04] flex items-center justify-center text-[#38BDF8]"><p.Icon size={17} /></span>
                  <p className="mt-2 text-xs sm:text-sm font-bold text-white">{p.name}</p>
                </>
              )}
              <p className="mt-0.5 text-[10px] sm:text-xs leading-snug text-slate-400">{p.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
