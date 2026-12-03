'use client';
import { RegistrationGate } from '@/components/SegmentRegistrationForm';
import UniversityInput from '@/components/UniversityInput';

import { useState } from 'react';
import { useContent } from '@/components/ContentProvider';
import { getSegment } from '@/lib/data';
import { submitRegistration } from '@/lib/registration';
import Link from 'next/link';
import {
  FileText,
  Users,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle2,
  Copy,
  CreditCard,
  Sparkles,
} from 'lucide-react';

interface Member {
  name: string;
  institution: string;
  studentId: string;
  email: string;
  phone: string;
  tshirt: string;
}

function PosterPresentationRegistrationPageForm() {
  const seg = getSegment(useContent(), 'poster-presentation');
  const FEE = seg?.entryFee ?? 'BDT 300 / team';
  const PAY_NO = seg?.paymentNumber || '01700-000002';
  const [projectTitle, setProjectTitle] = useState('');
  const [trackDomain, setTrackDomain] = useState('Artificial Intelligence & Machine Learning');
  const [abstractText, setAbstractText] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [supervisorDept, setSupervisorDept] = useState('');
  const [memberCount, setMemberCount] = useState<1 | 2 | 3>(1);

  const [members, setMembers] = useState<Member[]>([
    { name: '', institution: '', studentId: '', email: '', phone: '', tshirt: 'L' },
    { name: '', institution: '', studentId: '', email: '', phone: '', tshirt: 'M' },
    { name: '', institution: '', studentId: '', email: '', phone: '', tshirt: 'XL' },
  ]);

  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleMemberChange = (index: number, field: keyof Member, value: string) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const activeMembers = members.slice(0, memberCount);
    const refCode = `LU-POSTER-${Math.floor(100000 + Math.random() * 900000)}`;

    const teamRecord = {
      id: refCode,
      segment: 'Divisional Poster Presentation',
      slug: 'poster-presentation',
      teamName: projectTitle,
      university: activeMembers[0].institution || 'Leading University',
      projectTitle,
      trackDomain,
      abstract: abstractText,
      supervisor: { name: supervisorName, department: supervisorDept },
      contestants: activeMembers,
      status: 'confirmed',
      entryFee: FEE,
      regDeadline: 'January 20, 2027',
      contestDate: 'January 29, 2027',
      payment: { method: paymentMethod, sender: senderNumber, trxId },
      submittedAt: new Date().toLocaleDateString(),
    };

    const result = await submitRegistration(teamRecord);
    if (!result.ok) return; // error is shown as a toast
    setSubmittedRef(refCode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyRef = () => {
    if (submittedRef) {
      navigator.clipboard.writeText(submittedRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 bg-[var(--bg-primary)]">
      <div className="max-w-4xl mx-auto">
        {/* ── Segment Header Banner ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#38BDF8]/40 bg-[#161D2E] text-[#38BDF8] text-xs font-mono font-bold uppercase tracking-wider mb-4 shadow-sm">
            Divisional Level Academic &amp; Research Arena
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[var(--text-primary)] font-display tracking-tight mb-3">
            Poster <span className="text-[#38BDF8]">Presentation</span> Registration
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Research. Innovate. Communicate. — Exhibit groundbreaking engineering ideas, AI solutions, and prototypes before university scholars and industry judges.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-6 text-xs sm:text-sm font-mono text-slate-300">
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <Calendar size={14} className="text-[#38BDF8]" /> January 29, 2027
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <Users size={14} className="text-[#F5A623]" /> 1–3 Members / Team
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <DollarSign size={14} className="text-[#10B981]" /> {FEE}
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <Clock size={14} className="text-[#E8431A]" /> Deadline: Jan 20, 2027
            </span>
          </div>
        </div>

        {/* ── Success Confirmation Screen ── */}
        {submittedRef ? (
          <div className="rounded-3xl p-8 sm:p-12 dark:bg-[#111827] bg-white border border-[#38BDF8]/50 text-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center mx-auto mb-6 text-[#10B981]">
              <CheckCircle2 size={42} />
            </div>

            <h2 className="text-2xl sm:text-4xl font-black dark:text-white text-slate-900 font-display mb-3">
              Poster Presentation Entry Confirmed!
            </h2>
            <p className="text-slate-400 text-sm max-w-lg mx-auto mb-6">
              Your research paper and team entry for LU CSE FEST 2027 has been registered. Poster easel stands and booth numbers will be assigned in your dashboard.
            </p>

            <div className="max-w-md mx-auto p-4 rounded-2xl dark:bg-[#0D0F1A] bg-slate-100 border dark:border-slate-700 border-slate-300 mb-6">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 block mb-1">
                Your Presentation Reference ID
              </span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl sm:text-3xl font-mono font-bold text-[#38BDF8] tracking-wider">
                  {submittedRef}
                </span>
                <button
                  onClick={copyRef}
                  className="p-2 rounded-lg dark:bg-slate-800 bg-slate-200 dark:text-slate-300 text-slate-700 hover:text-white hover:bg-[#38BDF8] transition-colors"
                  title="Copy Reference"
                >
                  <Copy size={16} />
                </button>
              </div>
              {copied && <span className="text-xs text-[#10B981] mt-1 block">Copied to clipboard!</span>}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href={`/dashboard?teamId=${submittedRef}`}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold font-mono text-sm tracking-wider uppercase transition-all shadow-lg hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #38BDF8 0%, #1E4BAE 100%)',
                  color: '#FFFFFF',
                }}
              >
                Go to Team Dashboard &amp; Pass →
              </Link>
              <Link
                href="/events/poster-presentation"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold font-mono text-sm dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-700 border-slate-300 dark:text-slate-300 text-slate-800 hover:border-[#38BDF8] transition-colors"
              >
                Poster Event Details
              </Link>
            </div>
          </div>
        ) : (
          /* ── Poster Presentation Form ── */
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Step 1: Research Abstract & Domain */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                  <FileText size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    1. Research Topic &amp; Abstract
                  </h2>
                  <p className="text-xs text-slate-400">
                    Define your paper title, domain category, and brief methodology.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Research / Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Autonomous Drone Navigation using Edge AI in Sylhet Flood Scenarios"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Primary Domain Track *
                  </label>
                  <select
                    value={trackDomain}
                    onChange={(e) => setTrackDomain(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#38BDF8]"
                  >
                    <option value="Artificial Intelligence & Machine Learning">Artificial Intelligence &amp; ML</option>
                    <option value="IoT, Robotics & Embedded Systems">IoT, Robotics &amp; Embedded Systems</option>
                    <option value="Cloud Computing & Distributed Systems">Cloud &amp; Distributed Systems</option>
                    <option value="Cybersecurity & Cryptography">Cybersecurity &amp; Cryptography</option>
                    <option value="Healthcare & Agri-Tech Computing">Healthcare &amp; Agri-Tech Computing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Team Size (1–3 Members) *
                  </label>
                  <div className="flex gap-3">
                    {([1, 2, 3] as const).map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setMemberCount(num)}
                        className={`flex-1 py-2.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                          memberCount === num
                            ? 'bg-[#38BDF8] text-[#0D0F1A] border-[#38BDF8]'
                            : 'dark:bg-[#0D0F1A] bg-slate-50 dark:border-slate-700 border-slate-300 dark:text-slate-300 text-slate-700'
                        }`}
                      >
                        {num} Member{num > 1 ? 's' : ''}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Abstract / Summary (Max 300 Words) *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe problem statement, system architecture, methodology, key findings, and practical application..."
                    value={abstractText}
                    onChange={(e) => setAbstractText(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Faculty Supervisor Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Sabrina Akhter"
                    value={supervisorName}
                    onChange={(e) => setSupervisorName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Supervisor Department / Institution</label>
                  <input
                    type="text"
                    placeholder="e.g. Dept. of CSE, Leading University"
                    value={supervisorDept}
                    onChange={(e) => setSupervisorDept(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Member Details */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#F5A623]/15 border border-[#F5A623]/30 flex items-center justify-center text-[#F5A623]">
                  <Users size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    2. Author / Presenter Details ({memberCount} Registered)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Student researchers presenting at the exhibition booth.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {members.slice(0, memberCount).map((m, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-800 border-slate-300 space-y-3"
                  >
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#38BDF8] block">
                      Member {idx + 1} {idx === 0 ? '(Primary Author / Presenter)' : ''}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Author Name"
                          value={m.name}
                          onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Institution *</label>
                        <UniversityInput
                          id={`poster-inst-${idx}`}
                          required
                          placeholder="Start typing, e.g. Leading University / MC College"
                          value={m.institution}
                          onChange={(v) => handleMemberChange(idx, 'institution', v)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Student ID *</label>
                        <input
                          type="text"
                          required
                          placeholder="Student ID"
                          value={m.studentId}
                          onChange={(e) => handleMemberChange(idx, 'studentId', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Email *</label>
                        <input
                          type="email"
                          required
                          placeholder="email@address.com"
                          value={m.email}
                          onChange={(e) => handleMemberChange(idx, 'email', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          placeholder="+880 1XXXXXXXXX"
                          value={m.phone}
                          onChange={(e) => handleMemberChange(idx, 'phone', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">T-Shirt Size *</label>
                        <select
                          value={m.tshirt}
                          onChange={(e) => handleMemberChange(idx, 'tshirt', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                        >
                          {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                            <option key={s} value={s}>
                              {s} Size
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 3: Payment */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                  <CreditCard size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    3. Entry Fee Payment ({FEE})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Send Money ({FEE}) to the official festival coordinator account.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-800 border-slate-300 space-y-4">
                <div className="flex gap-4">
                  {(['bKash', 'Nagad'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`flex-1 py-3 rounded-xl border text-xs font-mono font-bold transition-all ${
                        paymentMethod === method
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                          : 'dark:border-slate-700 border-slate-300 dark:text-slate-400 text-slate-700'
                      }`}
                    >
                      {method} (Personal)
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded-xl dark:bg-[#161D2E] bg-sky-50/70 border border-[#38BDF8]/30 text-xs font-mono dark:text-slate-300 text-slate-800">
                  <p>Send Money to: <strong className="text-[#38BDF8]">{PAY_NO}</strong> ({paymentMethod} Personal)</p>
                  <p className="text-[11px] text-slate-400 mt-1">Reference: Write your project acronym as payment reference.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Sender Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Transaction ID (TrxID) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 9J2K4L1A"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#38BDF8]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl font-bold font-mono text-sm tracking-wider uppercase transition-all shadow-lg hover:scale-[1.02]"
                style={{
                  background: 'linear-gradient(135deg, #38BDF8 0%, #1E4BAE 100%)',
                  color: '#FFFFFF',
                }}
              >
                Complete Poster Presentation Registration →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function PosterPresentationRegistrationPage() {
  return (
    <RegistrationGate slug="poster-presentation">
      <PosterPresentationRegistrationPageForm />
    </RegistrationGate>
  );
}
