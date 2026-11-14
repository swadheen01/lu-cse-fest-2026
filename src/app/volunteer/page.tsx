'use client';

import { useState } from 'react';
import {
  Users,
  Award,
  Sparkles,
  CheckCircle2,
  Utensils,
  Bus,
  Cpu,
  Camera,
  ClipboardCheck,
  Send,
  Building,
} from 'lucide-react';

const COMMITTEES = [
  {
    name: 'Food & Hospitality',
    icon: Utensils,
    color: '#F5A623',
    desc: 'Coordinate lunch distribution, refreshment booths, VIP guest hosting, and drinking water logistics.',
  },
  {
    name: 'Logistics & Transport',
    icon: Bus,
    color: '#38BDF8',
    desc: 'Manage shuttle pickup points from Sylhet city, campus signage, and parking coordination at Ragib Nagar.',
  },
  {
    name: 'Lab & System Support',
    icon: Cpu,
    color: '#10B981',
    desc: 'Setup contest machines, network routing, DOMjudge terminals, power backups, and technical helpdesk.',
  },
  {
    name: 'Media & Documentation',
    icon: Camera,
    color: '#A855F7',
    desc: 'Live photography, videography, social media reels, graphic highlights, and post-fest documentary coverage.',
  },
  {
    name: 'Reception & QR Check-in',
    icon: ClipboardCheck,
    color: '#E8431A',
    desc: 'Main gate badge scanning, distributing welcome kits, verifying student IDs, and issuing attendance tokens.',
  },
];

const CA_PERKS = [
  'Exclusive LU CSE FEST Campus Ambassador T-Shirt & Swag Kit',
  'Certificate of Leadership recognized by Dept. of CSE, Leading University',
  'Complimentary registration slot for any individual segment',
  'VIP Delegation pass on the Main Fest Day (January 30, 2027)',
];

export default function VolunteerPage() {
  const [activeTab, setActiveTab] = useState<'volunteer' | 'ambassador'>('volunteer');

  // Volunteer Form state
  const [volData, setVolData] = useState({
    name: '',
    studentId: '',
    email: '',
    phone: '',
    committee: 'Lab & System Support',
    notes: '',
  });
  const [volSubmitted, setVolSubmitted] = useState(false);

  // Ambassador Form state
  const [caData, setCaData] = useState({
    name: '',
    university: '',
    department: '',
    year: '3rd Year',
    email: '',
    phone: '',
    strategy: '',
  });
  const [caSubmitted, setCaSubmitted] = useState(false);

  const handleVolSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVolSubmitted(true);
  };

  const handleCaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCaSubmitted(true);
  };

  return (
    <div className="min-h-screen py-16 px-4" style={{ background: '#0D0F1A' }}>
      <div className="max-w-5xl mx-auto">
        {/* ── Page Hero ── */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#F5A623]/30 text-[#F5A623] text-xs font-mono mb-4">
            🤝 Join The Fest Squad
          </span>
          <h1
            className="text-4xl sm:text-6xl font-black text-white mb-4"
            style={{ fontFamily: 'var(--font-display, "Space Grotesk", sans-serif)' }}
          >
            Volunteer &{' '}
            <span className="text-[#F5A623]">Ambassador</span>
          </h1>
          <p className="text-slate-400 text-base max-w-2xl mx-auto">
            Be the driving force behind Sylhet's largest tech festival. Join operational committees or represent your university nationwide.
          </p>

          {/* Toggle Tabs */}
          <div className="mt-8 inline-flex p-1.5 rounded-full bg-[#111827] border border-slate-800">
            <button
              onClick={() => setActiveTab('volunteer')}
              className={`px-6 py-2.5 rounded-full text-xs font-semibold font-mono transition-all ${
                activeTab === 'volunteer'
                  ? 'bg-[#F5A623] text-[#0D0F1A] shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Intra-LU Volunteer (LU Students)
            </button>
            <button
              onClick={() => setActiveTab('ambassador')}
              className={`px-6 py-2.5 rounded-full text-xs font-semibold font-mono transition-all ${
                activeTab === 'ambassador'
                  ? 'bg-[#38BDF8] text-[#0D0F1A] shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Campus Ambassador (National)
            </button>
          </div>
        </div>

        {/* ── SECTION 1: Intra-LU Volunteer Form ── */}
        {activeTab === 'volunteer' && (
          <div className="space-y-12">
            {/* Committee Overview */}
            <div>
              <h2
                className="text-2xl font-bold text-white mb-6 text-center"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Operational Committees
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {COMMITTEES.map((comm) => {
                  const Icon = comm.icon;
                  return (
                    <div
                      key={comm.name}
                      className="p-5 rounded-2xl border border-slate-800 bg-[#111827] hover:border-slate-700 transition-all"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                        style={{ backgroundColor: `${comm.color}15`, color: comm.color }}
                      >
                        <Icon size={20} />
                      </div>
                      <h3 className="text-white font-bold text-base mb-1">{comm.name}</h3>
                      <p className="text-slate-400 text-xs leading-relaxed">{comm.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Volunteer Form Card */}
            <div className="rounded-3xl p-8 sm:p-12 border border-[#F5A623]/20 bg-[#111827] shadow-2xl">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <h3
                    className="text-2xl font-bold text-white mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Volunteer Application Form
                  </h3>
                  <p className="text-slate-400 text-xs">
                    Exclusively for enrolled students of Leading University, Sylhet.
                  </p>
                </div>

                {volSubmitted ? (
                  <div className="text-center py-12 px-6 rounded-2xl bg-[#0D0F1A] border border-[#F5A623]/40">
                    <CheckCircle2 size={48} className="text-[#F5A623] mx-auto mb-4" />
                    <h4 className="text-2xl font-bold text-white mb-2 font-display">
                      Application Submitted!
                    </h4>
                    <p className="text-slate-300 text-sm max-w-md mx-auto">
                      Thank you for volunteering, <strong>{volData.name || 'Member'}</strong>! The organizing committee will review your submission and contact you via phone/email before orientation.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleVolSubmit} className="space-y-5">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Tanvir Ahmed"
                        value={volData.name}
                        onChange={(e) => setVolData({ ...volData, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                          LU Student ID *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. 2112020000"
                          value={volData.studentId}
                          onChange={(e) => setVolData({ ...volData, studentId: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                          Contact Phone *
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="e.g. 01700-000000"
                          value={volData.phone}
                          onChange={(e) => setVolData({ ...volData, phone: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                        LU Student Email *
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="e.g. cse_2112020000@lus.ac.bd"
                        value={volData.email}
                        onChange={(e) => setVolData({ ...volData, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                        Preferred Committee *
                      </label>
                      <select
                        value={volData.committee}
                        onChange={(e) => setVolData({ ...volData, committee: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623]"
                      >
                        {COMMITTEES.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                        Relevant Experience or Note (Optional)
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Tell us about any past club activities or why you want to join this committee..."
                        value={volData.notes}
                        onChange={(e) => setVolData({ ...volData, notes: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 rounded-xl font-bold text-sm transition-all shadow-lg hover:scale-[1.01]"
                      style={{
                        background: 'linear-gradient(90deg, #F5A623, #E8431A)',
                        color: '#0D0F1A',
                      }}
                    >
                      Submit Volunteer Application →
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── SECTION 2: Campus Ambassador Form ── */}
        {activeTab === 'ambassador' && (
          <div className="space-y-12">
            {/* Perks Overview */}
            <div className="rounded-3xl p-8 sm:p-10 border border-[#38BDF8]/20 bg-[#111827]">
              <h2
                className="text-2xl font-bold text-white mb-6 text-center"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Why Become a Campus Ambassador?
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CA_PERKS.map((perk, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 rounded-xl border border-slate-800 bg-[#161D2E]"
                  >
                    <Award size={18} className="text-[#38BDF8] shrink-0 mt-0.5" />
                    <p className="text-slate-200 text-sm">{perk}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Ambassador Application Form */}
            <div className="rounded-3xl p-8 sm:p-12 border border-[#38BDF8]/30 bg-[#111827] shadow-2xl">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <h3
                    className="text-2xl font-bold text-white mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Campus Ambassador Application
                  </h3>
                  <p className="text-slate-400 text-xs">
                    Open to university and college students across Bangladesh outside Leading University.
                  </p>
                </div>

                {caSubmitted ? (
                  <div className="text-center py-12 px-6 rounded-2xl bg-[#0D0F1A] border border-[#38BDF8]/40">
                    <CheckCircle2 size={48} className="text-[#38BDF8] mx-auto mb-4" />
                    <h4 className="text-2xl font-bold text-white mb-2 font-display">
                      Ambassador Application Received!
                    </h4>
                    <p className="text-slate-300 text-sm max-w-md mx-auto">
                      Thank you for applying to represent <strong>{caData.university || 'your campus'}</strong>! We will contact shortlisted candidates with promotional materials and registration tracking codes.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleCaSubmit} className="space-y-5">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Ayesha Siddiqa"
                        value={caData.name}
                        onChange={(e) => setCaData({ ...caData, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#38BDF8]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                          Your University / College *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. SUST, DU, CU, etc."
                          value={caData.university}
                          onChange={(e) => setCaData({ ...caData, university: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                          Department & Academic Year *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. CSE, 3rd Year"
                          value={caData.department}
                          onChange={(e) => setCaData({ ...caData, department: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                          Email Address *
                        </label>
                        <input
                          required
                          type="email"
                          placeholder="ayesha@example.com"
                          value={caData.email}
                          onChange={(e) => setCaData({ ...caData, email: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                          WhatsApp / Phone *
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="01800-000000"
                          value={caData.phone}
                          onChange={(e) => setCaData({ ...caData, phone: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                        How will you promote LU CSE FEST on your campus? *
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="e.g. Programming club announcements, university Facebook groups, batch notice boards, poster placement..."
                        value={caData.strategy}
                        onChange={(e) => setCaData({ ...caData, strategy: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#38BDF8]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 rounded-xl font-bold text-sm transition-all shadow-lg hover:scale-[1.01]"
                      style={{
                        background: 'linear-gradient(90deg, #38BDF8, #1E4BAE)',
                        color: '#FFFFFF',
                      }}
                    >
                      Apply as Campus Ambassador →
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}