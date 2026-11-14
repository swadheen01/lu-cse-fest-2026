import Link from 'next/link';
import { ArrowRight, Layers, Sparkles, Trophy, Calendar, DollarSign, ExternalLink } from 'lucide-react';

const ARENA_TRACKS = [
  {
    title: 'National IUPC',
    category: 'National Level Flagship',
    badgeClass: 'badge-national',
    emoji: '💻',
    tagline: '5 Hours. Pure Code. No Limits.',
    desc: 'The premier national contest for competitive programmers across 50+ universities in Bangladesh. Judged real-time on DOMjudge.',
    fee: '৳ 500 / team',
    deadline: 'Jan 15, 2027',
    prize: '৳ 2,00,000+',
    accentColor: '#F5A623',
    link: '/iupc',
    regLink: '/register?segment=iupc',
    highlight: true,
  },
  {
    title: 'Poster Presentation',
    category: 'Divisional Level',
    badgeClass: 'badge-national',
    emoji: '📊',
    tagline: 'Research. Innovate. Communicate.',
    desc: 'Showcase innovative academic research, software architectures, IoT prototypes, and engineering solutions before an expert faculty panel.',
    fee: '৳ 300 / team',
    deadline: 'Jan 20, 2027',
    prize: '৳ 40,000+',
    accentColor: '#38BDF8',
    link: '/events/poster-presentation',
    regLink: '/register?segment=poster-presentation',
    highlight: false,
  },
  {
    title: 'Divisional E-Sports',
    category: 'PUBG • FIFA • eFootball',
    badgeClass: 'badge-gaming',
    emoji: '🎮',
    tagline: 'Drop In. Skill Out. Lift The Cup.',
    desc: 'Three premier competitive esports titles: PUBG Mobile squad battle royale, 1v1 console FIFA, and mobile eFootball knockout showdowns.',
    fee: '৳ 100 – ৳ 400',
    deadline: 'Jan 22, 2027',
    prize: '৳ 70,000+',
    accentColor: '#A855F7',
    link: '/events',
    regLink: '/register?segment=pubg-mobile',
    highlight: false,
  },
  {
    title: 'Other Outdoor Games',
    category: 'Campus Athletics & Sports',
    badgeClass: 'badge-intra',
    emoji: '🏃',
    tagline: 'Sprint. Compete. Celebrate.',
    desc: 'Exciting outdoor field sports and athletic competitions on Leading University’s scenic permanent green campus in Ragib Nagar.',
    fee: '৳ 200 / team',
    deadline: 'Jan 24, 2027',
    prize: '৳ 25,000+',
    accentColor: '#10B981',
    link: '/events/outdoor-games',
    regLink: '/register?segment=outdoor-games',
    highlight: false,
  },
];

export default function FeaturedArenas() {
  return (
    <section id="arenas" className="relative py-28 px-4 bg-[#0B0D17] overflow-hidden">
      {/* Background glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[550px] opacity-15 blur-[160px]"
        style={{ background: '#1E4BAE' }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-[#38BDF8] uppercase tracking-widest text-xs font-semibold mb-2 font-mono">
            Fest Tracks & Disciplines
          </p>
          <h2 className="text-4xl sm:text-5xl font-black text-white font-display">
            Competition <span className="text-[#F5A623]">Arenas</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
          <p className="mt-4 text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
            From the high-stakes National IUPC and academic research exhibitions to thrilling divisional esports and outdoor campus sports.
          </p>
        </div>

        {/* 4 Spacious Pillar Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {ARENA_TRACKS.map((track) => (
            <div
              key={track.title}
              className={`rounded-3xl p-8 sm:p-10 border transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between relative overflow-hidden group ${
                track.highlight
                  ? 'border-[#F5A623]/50 bg-gradient-to-br from-[#1A2238] via-[#161D2E] to-[#0D0F1A] shadow-[0_15px_40px_rgba(245,166,35,0.12)]'
                  : 'border-slate-800 bg-[#111827] hover:border-slate-700'
              }`}
            >
              {/* Top border colored line */}
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: track.accentColor }}
              />

              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <span className="text-4xl">{track.emoji}</span>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider px-3.5 py-1 rounded-full ${track.badgeClass}`}
                  >
                    {track.category}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-white font-display mb-2">
                  {track.title}
                </h3>
                <p className="text-sm font-semibold italic text-[#F5A623] mb-4">
                  &ldquo;{track.tagline}&rdquo;
                </p>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  {track.desc}
                </p>

                {/* Quick Info Badges: Fee + Deadline */}
                <div className="flex flex-wrap items-center gap-3 mb-6 text-xs font-mono">
                  <span className="px-3 py-1 rounded-lg bg-[#161D2E] border border-slate-800 text-slate-300">
                    Fee: <strong className="text-[#F5A623]">{track.fee}</strong>
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-[#161D2E] border border-slate-800 text-slate-300">
                    Deadline: <strong className="text-[#38BDF8]">{track.deadline}</strong>
                  </span>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/80 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                    Prize Pool
                  </span>
                  <span className="text-xl font-bold font-mono text-[#F5A623] text-glow-gold">
                    {track.prize}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={track.link}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-mono font-semibold text-slate-300 border border-slate-700 bg-[#161D2E] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all"
                  >
                    Details
                  </Link>
                  <Link
                    href={track.regLink}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-mono font-bold text-[#0D0F1A] bg-gradient-to-r from-[#F5A623] to-[#E8431A] hover:scale-105 transition-all shadow-md"
                  >
                    <span>Register</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Callout Banner: Direct link to full catalog ── */}
        <div className="rounded-3xl p-8 sm:p-10 border border-[#F5A623]/35 bg-gradient-to-r from-[#161D2E] via-[#111827] to-[#161D2E] text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-1.5">
            <h4 className="text-xl sm:text-2xl font-bold text-white font-display flex items-center justify-center sm:justify-start gap-2.5">
              <Layers size={22} className="text-[#38BDF8]" />
              Explore All Event Segments & Rulebooks
            </h4>
            <p className="text-sm text-slate-400">
              Browse full eligibility rules, bracket setups, registration fees, deadlines, and coordinator details.
            </p>
          </div>

          <Link
            href="/events"
            className="px-8 py-4 rounded-xl font-bold font-mono text-xs uppercase tracking-wider text-[#0D0F1A] bg-gradient-to-r from-[#F5A623] to-[#E8431A] hover:scale-105 transition-all shadow-[0_0_25px_rgba(245,166,35,0.35)] shrink-0"
          >
            View All Segments →
          </Link>
        </div>
      </div>
    </section>
  );
}
