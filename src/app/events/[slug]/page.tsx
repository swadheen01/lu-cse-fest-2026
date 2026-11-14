import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SEGMENTS } from '@/lib/data';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CreditCard,
  Trophy,
  Phone,
  ShieldCheck,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Hourglass,
} from 'lucide-react';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return SEGMENTS.map((segment) => ({
    slug: segment.slug,
  }));
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const segment = SEGMENTS.find((s) => s.slug === slug);

  if (!segment) {
    notFound();
  }

  const isNational = segment.category === 'national';
  const isEsports = segment.category === 'esports';
  const isDivisional = segment.category === 'divisional';
  const isOutdoor = segment.category === 'outdoor';

  return (
    <div className="min-h-screen py-24 px-4 bg-[#0D0F1A]">
      <div className="max-w-5xl mx-auto">
        {/* ── Back Navigation ── */}
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#F5A623] transition-colors mb-8 group font-medium"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to All Segments
        </Link>

        {/* ── Hero Banner ── */}
        <div
          className="rounded-3xl p-8 sm:p-12 border relative overflow-hidden mb-8"
          style={{
            background: 'linear-gradient(135deg, #111827 0%, #161D2E 100%)',
            borderColor: isNational ? 'rgba(56, 189, 248, 0.3)' : 'rgba(245, 166, 35, 0.3)',
            boxShadow: isNational
              ? '0 0 40px rgba(56, 189, 248, 0.08)'
              : '0 0 40px rgba(245, 166, 35, 0.08)',
          }}
        >
          <div className="relative z-10">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-4xl sm:text-5xl">{segment.emoji}</span>
              <span
                className={`text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1 rounded-full ${
                  isNational
                    ? 'badge-national'
                    : isEsports
                    ? 'badge-gaming'
                    : isOutdoor
                    ? 'badge-intra'
                    : 'badge-national'
                }`}
              >
                {segment.categoryLabel}
              </span>
              {segment.isFlagship && (
                <span className="text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#F5A623]/20 text-[#F5A623] border border-[#F5A623]/40">
                  ★ Flagship Tournament
                </span>
              )}
            </div>

            {/* Title */}
            <h1
              className="text-3xl sm:text-5xl font-black text-white mb-3 font-display"
            >
              {segment.title}
            </h1>

            {/* Tagline */}
            <p className="text-lg sm:text-xl text-[#F5A623] italic font-semibold mb-6">
              &ldquo;{segment.tagline}&rdquo;
            </p>

            <p className="text-base text-slate-300 max-w-3xl leading-relaxed">
              {segment.description}
            </p>
          </div>
        </div>

        {/* ── Quick Info Bar ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-10">
          <div className="rounded-2xl p-4 bg-[#111827] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 font-mono uppercase">
              <Calendar size={14} className="text-[#38BDF8]" /> Date
            </div>
            <p className="text-white font-semibold text-xs sm:text-sm">{segment.date}</p>
          </div>

          <div className="rounded-2xl p-4 bg-[#111827] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 font-mono uppercase">
              <Clock size={14} className="text-[#38BDF8]" /> Time
            </div>
            <p className="text-white font-semibold text-xs sm:text-sm">{segment.time}</p>
          </div>

          <div className="rounded-2xl p-4 bg-[#111827] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 font-mono uppercase">
              <MapPin size={14} className="text-[#38BDF8]" /> Venue
            </div>
            <p className="text-white font-semibold text-xs sm:text-sm truncate">{segment.venue}</p>
          </div>

          <div className="rounded-2xl p-4 bg-[#111827] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 font-mono uppercase">
              <Users size={14} className="text-[#F5A623]" /> Team Size
            </div>
            <p className="text-white font-semibold text-xs sm:text-sm">{segment.teamSize}</p>
          </div>

          <div className="rounded-2xl p-4 bg-[#111827] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 font-mono uppercase">
              <CreditCard size={14} className="text-[#F5A623]" /> Reg Fee
            </div>
            <p className="text-[#F5A623] font-bold font-mono text-xs sm:text-sm">{segment.entryFee}</p>
          </div>

          <div className="rounded-2xl p-4 bg-[#111827] border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 font-mono uppercase">
              <Hourglass size={14} className="text-[#38BDF8]" /> Deadline
            </div>
            <p className="text-[#38BDF8] font-bold font-mono text-xs sm:text-sm truncate">{segment.regDeadline}</p>
          </div>
        </div>

        {/* ── Content Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Prize Pool Breakdown */}
            <div className="rounded-3xl p-6 sm:p-8 bg-[#111827] border border-slate-800">
              <h2
                className="text-xl font-bold text-white mb-6 flex items-center gap-3 font-display"
              >
                <Trophy size={20} className="text-[#F5A623]" />
                Prize Breakdown ({segment.prizePool})
              </h2>

              <div className="space-y-3">
                {segment.prizes.map((prize, idx) => (
                  <div
                    key={prize.position}
                    className={`flex items-center justify-between p-4 rounded-xl border ${
                      idx === 0
                        ? 'bg-[#F5A623]/10 border-[#F5A623]/40'
                        : 'bg-[#161D2E] border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🏅'}
                      </span>
                      <span
                        className={`text-sm font-semibold ${
                          idx === 0 ? 'text-[#F5A623]' : 'text-slate-200'
                        }`}
                      >
                        {prize.position}
                      </span>
                    </div>
                    <span
                      className={`font-mono font-bold text-sm ${
                        idx === 0 ? 'text-[#F5A623]' : 'text-[#38BDF8]'
                      }`}
                    >
                      {prize.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules & Guidelines */}
            <div className="rounded-3xl p-6 sm:p-8 bg-[#111827] border border-slate-800">
              <h2
                className="text-xl font-bold text-white mb-5 font-display"
              >
                Official Rules & Regulations
              </h2>
              <ul className="space-y-3.5 text-sm text-slate-300">
                {segment.rules?.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle size={16} className="text-[#F5A623] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-[#F5A623] shrink-0 mt-0.5" />
                  <span>
                    All participating students must present valid institutional Photo ID cards at the campus registration desk before competing.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-[#F5A623] shrink-0 mt-0.5" />
                  <span>
                    All confirmed participants receive delegate kits, lunch coupons, event T-shirts, and digital verifiable E-Certificates.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Registration CTA Card */}
            <div className="rounded-3xl p-7 bg-gradient-to-br from-[#161D2E] to-[#111827] border border-[#F5A623]/35 text-center shadow-xl">
              <p className="text-xs uppercase tracking-wider text-[#38BDF8] font-mono mb-2 font-bold">
                Registration Status
              </p>
              <h3 className="text-2xl font-black text-white mb-1 font-display">Registrations Open</h3>
              <p className="text-xs font-mono text-slate-300 mb-1">
                Fee: <strong className="text-[#F5A623]">{segment.entryFee}</strong>
              </p>
              <p className="text-xs font-mono text-slate-400 mb-6">
                Deadline: <strong className="text-[#38BDF8]">{segment.regDeadline}</strong>
              </p>

              <Link
                href={segment.registerLink}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold font-mono text-xs uppercase tracking-wider text-[#0D0F1A] transition-all shadow-[0_0_20px_rgba(245,166,35,0.4)] hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
                }}
              >
                Register for {segment.shortTitle} →
              </Link>
            </div>

            {/* Eligibility Note */}
            <div className="rounded-3xl p-6 bg-[#111827] border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#38BDF8]" /> Eligibility Criteria
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isNational
                  ? 'Open to undergraduate and polytechnic students actively enrolled in any recognized institution across Bangladesh.'
                  : isDivisional || isEsports
                  ? 'Open to currently enrolled students of all universities, colleges, and polytechnic institutes situated within Sylhet division.'
                  : 'Open to teams and athletes representing participating educational institutions at Leading University campus.'}
              </p>
            </div>

            {/* Coordinator Card */}
            <div className="rounded-3xl p-6 bg-[#111827] border border-slate-800">
              <p className="text-xs uppercase tracking-wider text-[#94A3B8] font-mono mb-2">
                Segment Coordinator
              </p>
              <h4 className="text-white font-bold text-base font-display">{segment.coordinator.name}</h4>
              <p className="text-xs text-slate-400 mt-1 mb-4">Department of CSE, Leading University</p>
              <a
                href={`tel:${segment.coordinator.phone}`}
                className="flex items-center gap-2 text-xs font-mono text-[#F5A623] hover:underline"
              >
                <Phone size={14} /> {segment.coordinator.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
