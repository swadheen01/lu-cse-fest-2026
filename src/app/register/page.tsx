'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { SEGMENTS } from '@/lib/data';
import {
  Users,
  ShieldAlert,
  Save,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  QrCode,
  AlertCircle,
  Copy,
  Info,
} from 'lucide-react';

interface Contestant {
  name: string;
  email: string;
  phone: string;
  studentId: string;
  tshirt: string;
  cfHandle?: string;
  vjudgeHandle?: string;
}

function RegisterContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const preselectedSegment = searchParams.get('segment') || 'iupc';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSegmentSlug, setSelectedSegmentSlug] = useState(preselectedSegment);
  const selectedSegment = SEGMENTS.find((s) => s.slug === selectedSegmentSlug) || SEGMENTS[0];

  // Team & Coach info
  const [teamName, setTeamName] = useState('');
  const [university, setUniversity] = useState('');
  const [coachName, setCoachName] = useState('');
  const [coachEmail, setCoachEmail] = useState('');
  const [coachPhone, setCoachPhone] = useState('');

  // Contestants (default 3 for IUPC)
  const [contestants, setContestants] = useState<Contestant[]>([
    { name: '', email: '', phone: '', studentId: '', tshirt: 'L', cfHandle: '', vjudgeHandle: '' },
    { name: '', email: '', phone: '', studentId: '', tshirt: 'M', cfHandle: '', vjudgeHandle: '' },
    { name: '', email: '', phone: '', studentId: '', tshirt: 'XL', cfHandle: '', vjudgeHandle: '' },
  ]);

  // Payment fields (for non-two-phase segments)
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');

  const [draftSavedNotice, setDraftSavedNotice] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Restore draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('lu_cse_fest_reg_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.teamName) setTeamName(parsed.teamName);
        if (parsed.university) setUniversity(parsed.university);
        if (parsed.coachName) setCoachName(parsed.coachName);
        if (parsed.contestants) setContestants(parsed.contestants);
      }
    } catch {}
  }, []);

  const saveDraft = () => {
    const draft = {
      selectedSegmentSlug,
      teamName,
      university,
      coachName,
      contestants,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem('lu_cse_fest_reg_draft', JSON.stringify(draft));
    setDraftSavedNotice(true);
    setTimeout(() => setDraftSavedNotice(false), 3000);
  };

  const handleContestantChange = (index: number, field: keyof Contestant, value: string) => {
    const updated = [...contestants];
    updated[index] = { ...updated[index], [field]: value };
    setContestants(updated);
  };

  const isIUPC = selectedSegment.slug === 'iupc';
  const isLuOnly =
    (selectedSegment as any).category === 'intra' || (selectedSegment as any).eligibility === 'lu-only';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refCode = `LU27-${selectedSegment.shortTitle.toUpperCase().replace(/\s+/g, '')}-${Math.floor(
      1000 + Math.random() * 9000,
    )}`;
    setSubmittedRef(refCode);

    // Save mock team to local storage for the dashboard
    const teamRecord = {
      id: refCode,
      segment: selectedSegment.title,
      slug: selectedSegment.slug,
      teamName: teamName || `${contestants[0]?.name || 'Contestant'}'s Team`,
      university: isLuOnly ? 'Leading University, Sylhet' : university || 'Leading University',
      status: isIUPC ? 'prereg' : 'confirmed',
      entryFee: selectedSegment.entryFee,
      contestants,
      submittedAt: new Date().toLocaleDateString(),
    };
    localStorage.setItem(`team_${refCode}`, JSON.stringify(teamRecord));
  };

  return (
    <div className="min-h-screen py-16 px-4" style={{ background: '#0D0F1A' }}>
      <div className="max-w-4xl mx-auto">
        {/* ── Page Header ── */}
        <div className="text-center mb-10">
          <p className="text-[#38BDF8] uppercase tracking-widest text-xs font-semibold mb-2 font-mono">
            Registration & Team Portal
          </p>
          <h1
            className="text-3xl sm:text-5xl font-black text-white mb-3"
            style={{ fontFamily: 'var(--font-display, "Space Grotesk", sans-serif)' }}
          >
            Register for <span className="text-[#F5A623]">LU CSE FEST</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            Fill in your team details accurately. You can save your draft at any point and return later.
          </p>
        </div>

        {/* ── Progress Stepper ── */}
        {!submittedRef && (
          <div className="flex items-center justify-between max-w-xl mx-auto mb-10 px-4">
            {[
              { num: 1, label: 'Select Event' },
              { num: 2, label: 'Team Details' },
              { num: 3, label: isIUPC ? 'Review & Slot' : 'Payment' },
            ].map((s, idx) => (
              <div key={s.num} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                    step >= s.num
                      ? 'bg-[#F5A623] text-[#0D0F1A] shadow-[0_0_12px_rgba(245,166,35,0.4)]'
                      : 'border border-slate-700 text-slate-500 bg-[#111827]'
                  }`}
                >
                  {s.num}
                </div>
                <span
                  className={`text-xs font-medium hidden sm:inline ${
                    step >= s.num ? 'text-white' : 'text-slate-500'
                  }`}
                >
                  {s.label}
                </span>
                {idx < 2 && <div className="w-12 sm:w-20 h-px bg-slate-800 mx-2" />}
              </div>
            ))}
          </div>
        )}

        {/* ── Draft notification ── */}
        {draftSavedNotice && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 text-xs font-mono flex items-center gap-2 justify-center">
            <CheckCircle size={16} /> Progress saved to this browser! You can safely refresh or return anytime.
          </div>
        )}

        {/* ── SUCCESS VIEW ── */}
        {submittedRef ? (
          <div className="rounded-3xl p-8 sm:p-12 border border-[#F5A623]/40 bg-[#111827] text-center shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-[#F5A623]/10 border border-[#F5A623]/40 text-[#F5A623] flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2 font-display">
              Registration Received!
            </h2>
            <p className="text-slate-300 text-sm max-w-md mx-auto mb-6">
              Your application has been logged into the LU CSE FEST registration system for{' '}
              <strong className="text-[#F5A623]">{selectedSegment.title}</strong>.
            </p>

            <div className="max-w-xs mx-auto p-4 rounded-xl bg-[#0D0F1A] border border-slate-700 mb-8">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Your Reference ID</p>
              <p className="text-2xl font-bold font-mono text-[#38BDF8] tracking-wider">
                {submittedRef}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Keep this ID safe for check-in</p>
            </div>

            {isIUPC && (
              <div className="max-w-md mx-auto p-4 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-left text-xs text-slate-300 mb-8 space-y-2">
                <p className="font-semibold text-white flex items-center gap-1.5">
                  <Info size={14} className="text-[#38BDF8]" /> Two-Phase IUPC State Notice:
                </p>
                <p>
                  Status is currently <strong className="text-slate-200">Pre-Registered</strong>. Slot allocation will be published on <strong>January 18, 2027</strong>. Upon being shortlisted, your dashboard will unlock the payment step.
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href={`/dashboard?teamId=${submittedRef}`}
                className="px-8 py-3.5 rounded-xl font-bold text-sm transition-all shadow-lg hover:scale-105"
                style={{
                  background: 'linear-gradient(90deg, #F5A623, #E8431A)',
                  color: '#0D0F1A',
                }}
              >
                Go to Team Dashboard →
              </Link>
              <Link
                href="/"
                className="px-6 py-3.5 rounded-xl font-semibold text-sm border border-slate-700 text-slate-300 hover:bg-slate-800 transition-all"
              >
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl p-6 sm:p-10 border border-slate-800 bg-[#111827]">
            {/* ── STEP 1: Select Segment ── */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1 font-display">
                    Select Your Competition Segment
                  </h2>
                  <p className="text-slate-400 text-xs">
                    Choose the event you or your team wish to participate in.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SEGMENTS.map((seg) => {
                    const isSelected = seg.slug === selectedSegmentSlug;
                    const isNational = seg.category === 'national';
                    return (
                      <div
                        key={seg.slug}
                        onClick={() => setSelectedSegmentSlug(seg.slug)}
                        className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#F5A623] bg-[#F5A623]/5 shadow-[0_0_20px_rgba(245,166,35,0.15)]'
                            : 'border-slate-800 bg-[#161D2E] hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <span className="text-2xl">{seg.emoji}</span>
                          <span
                            className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                              seg.category === 'national'
                                ? 'badge-national'
                                : seg.category === 'esports'
                                ? 'badge-gaming'
                                : seg.category === 'outdoor'
                                ? 'badge-intra'
                                : 'badge-national'
                            }`}
                          >
                            {seg.categoryLabel}
                          </span>
                        </div>
                        <h3 className="text-white font-bold text-base">{seg.title}</h3>
                        <p className="text-[#94A3B8] text-xs mt-1 line-clamp-2">{seg.tagline}</p>
                        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-400">{seg.teamSize}</span>
                          <span className="text-[#F5A623] font-bold">{seg.entryFee}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-sm bg-[#F5A623] text-[#0D0F1A] hover:bg-[#F5A623]/90 transition-all font-mono"
                  >
                    Continue to Details <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 2: Team & Contestant Details ── */}
            {step === 2 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(3);
                }}
                className="space-y-8"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold text-white font-display">
                      {selectedSegment.title} — Team Details
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Required Team Size: <strong className="text-white">{selectedSegment.teamSize}</strong> · Fee: <strong className="text-[#F5A623]">{selectedSegment.entryFee}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={saveDraft}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono border border-slate-700 text-slate-300 hover:text-white hover:border-[#F5A623] transition-all"
                  >
                    <Save size={14} /> Save Draft
                  </button>
                </div>

                {/* Warning for LU-only events */}
                {isLuOnly && (
                  <div className="p-4 rounded-xl bg-[#F5A623]/10 border border-[#F5A623]/30 flex items-start gap-3">
                    <ShieldAlert size={18} className="text-[#F5A623] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#F5A623] leading-relaxed">
                      <strong>Intra-LU Segment:</strong> This event is exclusively for Leading University students. Please enter valid LU Student ID numbers for all members (e.g. 2112020000). External participants are not eligible.
                    </p>
                  </div>
                )}

                {/* Team Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                      Team Name *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Leading BitWizards"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                      University / Institution *
                    </label>
                    <input
                      required
                      type="text"
                      disabled={isLuOnly}
                      value={isLuOnly ? 'Leading University, Sylhet' : university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="e.g. BUET, SUST, Leading University"
                      className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0D0F1A] text-white text-sm focus:outline-none focus:border-[#F5A623] disabled:opacity-70"
                    />
                  </div>
                </div>

                {/* Coach Details for IUPC */}
                {isIUPC && (
                  <div className="p-5 rounded-2xl bg-[#0D0F1A] border border-slate-800 space-y-4">
                    <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                      <Users size={16} className="text-[#38BDF8]" /> Official Coach Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Coach Full Name *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="Faculty / Mentor Name"
                          value={coachName}
                          onChange={(e) => setCoachName(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Coach Email *
                        </label>
                        <input
                          required
                          type="email"
                          placeholder="coach@university.edu"
                          value={coachEmail}
                          onChange={(e) => setCoachEmail(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Coach Phone *
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="01700-000000"
                          value={coachPhone}
                          onChange={(e) => setCoachPhone(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Contestants List */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                    Contestant Details ({isIUPC ? '3 Members Required' : 'Member Information'})
                  </h3>

                  {(isIUPC ? contestants : contestants.slice(0, 1)).map((c, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-[#0D0F1A] border border-slate-800 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#F5A623]">
                          Member #{idx + 1} {idx === 0 && '(Team Leader)'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-slate-400 mb-1">
                            Full Name *
                          </label>
                          <input
                            required
                            type="text"
                            placeholder="Contestant Name"
                            value={c.name}
                            onChange={(e) => handleContestantChange(idx, 'name', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#F5A623]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono text-slate-400 mb-1">
                            Student ID / Roll *
                          </label>
                          <input
                            required
                            type="text"
                            placeholder={isLuOnly ? 'e.g. 2112020000' : 'e.g. 20210001'}
                            value={c.studentId}
                            onChange={(e) =>
                              handleContestantChange(idx, 'studentId', e.target.value)
                            }
                            className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#F5A623]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono text-slate-400 mb-1">
                            T-Shirt Size *
                          </label>
                          <select
                            value={c.tshirt}
                            onChange={(e) => handleContestantChange(idx, 'tshirt', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#F5A623]"
                          >
                            <option value="S">S (36")</option>
                            <option value="M">M (38")</option>
                            <option value="L">L (40")</option>
                            <option value="XL">XL (42")</option>
                            <option value="XXL">XXL (44")</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-mono text-slate-400 mb-1">
                            Email *
                          </label>
                          <input
                            required
                            type="email"
                            placeholder="student@example.com"
                            value={c.email}
                            onChange={(e) => handleContestantChange(idx, 'email', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#F5A623]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono text-slate-400 mb-1">
                            Mobile Phone *
                          </label>
                          <input
                            required
                            type="tel"
                            placeholder="01700-000000"
                            value={c.phone}
                            onChange={(e) => handleContestantChange(idx, 'phone', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#F5A623]"
                          />
                        </div>
                      </div>

                      {isIUPC && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-800/60">
                          <div>
                            <label className="block text-[11px] font-mono text-slate-400 mb-1">
                              Codeforces Handle (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. tourist"
                              value={c.cfHandle || ''}
                              onChange={(e) =>
                                handleContestantChange(idx, 'cfHandle', e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#38BDF8]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono text-slate-400 mb-1">
                              VJudge Handle (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. code_warrior"
                              value={c.vjudgeHandle || ''}
                              onChange={(e) =>
                                handleContestantChange(idx, 'vjudgeHandle', e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#38BDF8]"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono border border-slate-700 text-slate-300 hover:text-white"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-sm bg-[#F5A623] text-[#0D0F1A] hover:bg-[#F5A623]/90 transition-all font-mono"
                  >
                    Proceed to Review & Step 3 <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {/* ── STEP 3: Review & Payment / Two-Phase State ── */}
            {step === 3 && (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white font-display">
                    Review Application & Submission
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Event: <strong className="text-white">{selectedSegment.title}</strong> · Team: <strong className="text-[#F5A623]">{teamName || 'Your Team'}</strong>
                  </p>
                </div>

                {isIUPC ? (
                  /* Two-Phase IUPC Information */
                  <div className="p-6 rounded-2xl bg-[#0D0F1A] border border-[#38BDF8]/40 space-y-4">
                    <div className="flex items-center gap-2 text-[#38BDF8] font-bold text-sm font-mono">
                      <Info size={18} /> Two-Phase National Contest Protocol
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      National IUPC requires pre-registration for university slot evaluation. <strong>No payment is taken at this initial sign-up step.</strong>
                    </p>
                    <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 text-xs text-slate-400 space-y-2">
                      <div className="flex items-center gap-2 text-white font-semibold">
                        <span>1. Pre-Registered</span> → <span>2. Slot Allocated (Jan 18)</span> → <span>3. Payment (৳500)</span> → <span>4. Confirmed</span>
                      </div>
                      <p>
                        Once shortlists drop on January 18, you will receive an SMS/Email to log in to your Team Dashboard and complete the fee payment.
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Instant Mobile Banking Payment */
                  <div className="p-6 rounded-2xl bg-[#0D0F1A] border border-slate-800 space-y-5">
                    <div>
                      <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2 mb-2">
                        <CreditCard size={16} className="text-[#F5A623]" /> Mobile Banking Payment ({selectedSegment.entryFee})
                      </h3>
                      <p className="text-xs text-slate-400">
                        Send the exact registration fee to our official account, then enter your transaction reference below.
                      </p>
                    </div>

                    {/* bKash / Nagad Numbers */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div
                        onClick={() => setPaymentMethod('bKash')}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'bKash'
                            ? 'border-[#E2136E] bg-[#E2136E]/10'
                            : 'border-slate-800 bg-[#111827]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#E2136E]">bKash Merchant</p>
                        <p className="text-lg font-bold font-mono text-white mt-1">01700-000000</p>
                        <p className="text-[11px] text-slate-400">Counter: 1 · Ref: Fest</p>
                      </div>

                      <div
                        onClick={() => setPaymentMethod('Nagad')}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'Nagad'
                            ? 'border-[#F7941D] bg-[#F7941D]/10'
                            : 'border-slate-800 bg-[#111827]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#F7941D]">Nagad Merchant</p>
                        <p className="text-lg font-bold font-mono text-white mt-1">01800-000000</p>
                        <p className="text-[11px] text-slate-400">Type: Merchant Pay</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Sender Mobile Number *
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="e.g. 017xxxxxxxx"
                          value={senderNumber}
                          onChange={(e) => setSenderNumber(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs focus:outline-none focus:border-[#F5A623]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Transaction ID (TrxID) *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. 9J29AK1L"
                          value={trxId}
                          onChange={(e) => setTrxId(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-700 bg-[#111827] text-white text-xs font-mono uppercase focus:outline-none focus:border-[#F5A623]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono border border-slate-700 text-slate-300 hover:text-white"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm transition-all shadow-lg hover:scale-105"
                    style={{
                      background: 'linear-gradient(90deg, #F5A623, #E8431A)',
                      color: '#0D0F1A',
                    }}
                  >
                    {isIUPC ? 'Submit Pre-Registration →' : 'Complete Registration & Pay →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-32 text-center text-slate-400 font-mono">
          Loading registration portal...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}