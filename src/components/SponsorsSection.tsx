import Link from 'next/link';
import { Mail, Sparkles, Handshake, ExternalLink } from 'lucide-react';

const SPONSOR_TIERS = [
  {
    tier: 'Title Sponsor',
    status: 'Available',
    desc: 'Exclusive headline branding, primary logo on all banners, stage backdrops, kits, and website.',
    badge: 'Exclusive (1 Slot)',
    color: '#F5A623',
  },
  {
    tier: 'Powered By',
    status: 'Available',
    desc: 'Co-branding across digital streams, promotional reels, and contest problem setter acknowledgments.',
    badge: '1 Slot Remaining',
    color: '#38BDF8',
  },
  {
    tier: 'Technical & Platform Partner',
    partners: [
      { name: 'Toph.co', role: 'Online Judge & Contest Hosting', icon: '💻' },
      { name: 'BAPS', role: 'Judging Advisory & Review', icon: '🏆' },
    ],
  },
  {
    tier: 'Organizing & Community Partner',
    partners: [
      { name: 'LUCC', role: 'Leading University Computer Club', icon: '⚡' },
      { name: 'LU Robotics Club', role: 'Robotics Segment Management', icon: '🤖' },
    ],
  },
];

export default function SponsorsSection() {
  return (
    <section className="relative py-24 px-4 overflow-hidden" style={{ background: '#111827' }}>
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(245, 166, 35, 0.05) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p
            className="text-[#38BDF8] uppercase tracking-widest text-xs font-semibold mb-3 font-mono"
          >
            Collaboration & Support
          </p>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: 'var(--font-display, "Space Grotesk", sans-serif)' }}
          >
            Sponsors &{' '}
            <span className="text-[#F5A623]" style={{ textShadow: '0 0 30px rgba(245,166,35,0.3)' }}>
              Partners
            </span>
          </h2>
          <p className="text-[#94A3B8] text-base max-w-xl mx-auto">
            Empowering the next generation of engineers, problem solvers, and innovators across Bangladesh.
          </p>
          <div className="mt-5 mx-auto h-0.5 w-16 bg-gradient-to-r from-transparent via-[#F5A623] to-transparent" />
        </div>

        {/* Tiered Sponsor Cards */}
        <div className="space-y-10">
          {/* Title & Powered By */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              className="rounded-2xl p-8 border border-dashed border-[#F5A623]/40 bg-[#0D0F1A]/80 flex flex-col justify-between relative overflow-hidden group hover:border-[#F5A623] transition-all"
            >
              <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#F5A623]/10 text-[#F5A623] border border-[#F5A623]/30">
                Title Sponsor
              </div>
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#F5A623]/10 border border-[#F5A623]/30 flex items-center justify-center text-[#F5A623] mb-6">
                  <Sparkles size={24} />
                </div>
                <h3
                  className="text-2xl font-bold text-white mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Your Brand as Title Sponsor
                </h3>
                <p className="text-[#94A3B8] text-sm leading-relaxed mb-6">
                  Position your brand at the summit of Sylhet's largest national tech festival with reach across 50+ universities, 1000+ student engineers, and 100k+ digital impressions.
                </p>
              </div>
              <a
                href="mailto:csefest@lu.ac.bd?subject=Title%20Sponsorship%20Inquiry%20-%20LU%20CSE%20FEST%202027"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: 'linear-gradient(90deg, #F5A623, #E8431A)',
                  color: '#0D0F1A',
                }}
              >
                <Mail size={16} /> Contact for Title Slot
              </a>
            </div>

            <div
              className="rounded-2xl p-8 border border-dashed border-[#38BDF8]/40 bg-[#0D0F1A]/80 flex flex-col justify-between relative overflow-hidden group hover:border-[#38BDF8] transition-all"
            >
              <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/30">
                Powered By
              </div>
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8] mb-6">
                  <Handshake size={24} />
                </div>
                <h3
                  className="text-2xl font-bold text-white mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Powered By Partner
                </h3>
                <p className="text-[#94A3B8] text-sm leading-relaxed mb-6">
                  Co-sponsor key technical segments like the 24H Hackathon, CTF Cyber Security Arena, or the AI/DL Sprint. High visibility with technical talent.
                </p>
              </div>
              <a
                href="mailto:csefest@lu.ac.bd?subject=Powered%20By%20Sponsorship%20-%20LU%20CSE%20FEST%202027"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-[#38BDF8]/40 text-[#38BDF8] hover:bg-[#38BDF8]/10 transition-all"
              >
                <Mail size={16} /> Inquire Powered By Slot
              </a>
            </div>
          </div>

          {/* Technical & Club Partners */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Technical Partners */}
            <div className="rounded-xl p-6 border border-[#1E4BAE]/30 bg-[#0D0F1A]/50">
              <p className="text-xs uppercase tracking-widest text-[#38BDF8] font-mono mb-4">
                Platform & Judging Partners
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg p-4 border border-slate-800 bg-[#161D2E] flex flex-col items-center text-center">
                  <span className="text-2xl mb-2">💻</span>
                  <h4 className="text-white font-bold text-sm">Toph.co</h4>
                  <p className="text-slate-400 text-xs mt-1">Judging Infrastructure</p>
                </div>
                <div className="rounded-lg p-4 border border-slate-800 bg-[#161D2E] flex flex-col items-center text-center">
                  <span className="text-2xl mb-2">🏆</span>
                  <h4 className="text-white font-bold text-sm">BAPS</h4>
                  <p className="text-slate-400 text-xs mt-1">Problem Setter Advisory</p>
                </div>
              </div>
            </div>

            {/* Club Partners */}
            <div className="rounded-xl p-6 border border-[#F5A623]/20 bg-[#0D0F1A]/50">
              <p className="text-xs uppercase tracking-widest text-[#F5A623] font-mono mb-4">
                Organizing & Club Partners
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg p-4 border border-slate-800 bg-[#161D2E] flex flex-col items-center text-center">
                  <span className="text-2xl mb-2">⚡</span>
                  <h4 className="text-white font-bold text-sm">LUCC</h4>
                  <p className="text-slate-400 text-xs mt-1">Leading University Computer Club</p>
                </div>
                <div className="rounded-lg p-4 border border-slate-800 bg-[#161D2E] flex flex-col items-center text-center">
                  <span className="text-2xl mb-2">🤖</span>
                  <h4 className="text-white font-bold text-sm">LU Robotics</h4>
                  <p className="text-slate-400 text-xs mt-1">Robotics Club of LU</p>
                </div>
              </div>
            </div>
          </div>

          {/* Callout bar */}
          <div className="rounded-2xl p-6 border border-slate-800 bg-[#0D0F1A] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <p className="text-white font-semibold text-sm">
                Interested in custom sponsorship or booth placement at LU campus?
              </p>
              <p className="text-slate-400 text-xs mt-1">
                Reach out to the Executive Committee directly: <span className="text-[#38BDF8]">csefest@lu.ac.bd</span> · +880 1700-000000
              </p>
            </div>
            <a
              href="mailto:csefest@lu.ac.bd"
              className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#F5A623] text-[#0D0F1A] hover:bg-[#F5A623]/90 transition-all shrink-0 font-mono"
            >
              Download Brochure
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}