'use client';
import { RegistrationGate } from '@/components/SegmentRegistrationForm';
import UniversityInput from '@/components/UniversityInput';

import { useState } from 'react';
import { useContent } from '@/components/ContentProvider';
import { getSegment } from '@/lib/data';
import { submitRegistration } from '@/lib/registration';
import Link from 'next/link';
import {
  Smartphone,
  User,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle2,
  Copy,
  CreditCard,
} from 'lucide-react';

function EfootballRegistrationPageForm() {
  const seg = getSegment(useContent(), 'efootball');
  const FEE = seg?.entryFee ?? 'BDT 100 / player';
  const PAY_NO = seg?.paymentNumber || '01700-000009';
  const [playerName, setPlayerName] = useState('');
  const [institution, setInstitution] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [efootballUsername, setEfootballUsername] = useState('');
  const [efootballUid, setEfootballUid] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [deviceOs, setDeviceOs] = useState<'Android' | 'iOS'>('Android');

  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const refCode = `LU-EFOOT-${Math.floor(100000 + Math.random() * 900000)}`;

    const teamRecord = {
      id: refCode,
      segment: 'Divisional E-Sports: eFootball Mobile',
      slug: 'efootball',
      teamName: `${playerName} (${efootballUsername})`,
      university: institution || 'Leading University',
      contestants: [{ name: playerName, studentId, email, phone, tshirt: 'L' }],
      efootballDetails: { efootballUsername, efootballUid, deviceModel, deviceOs },
      status: 'confirmed',
      entryFee: FEE,
      regDeadline: 'January 22, 2027',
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
      <div className="max-w-3xl mx-auto">
        {/* ── Segment Header Banner ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#F5A623]/40 bg-[#161D2E] text-[#F5A623] text-xs font-mono font-bold uppercase tracking-wider mb-4 shadow-sm">
            Divisional Mobile E-Sports
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[var(--text-primary)] font-display tracking-tight mb-3">
            eFootball <span className="text-[#F5A623]">Mobile</span> Registration
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            Master The Pitch. Own The Game. — Direct 1v1 mobile knockout matches on high-speed fest arena Wi-Fi.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-6 text-xs sm:text-sm font-mono text-slate-300">
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <Calendar size={14} className="text-[#F5A623]" /> January 29, 2027
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <User size={14} className="text-[#38BDF8]" /> Solo 1v1 Mobile
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <DollarSign size={14} className="text-[#10B981]" /> {FEE}
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <Clock size={14} className="text-[#E8431A]" /> Deadline: Jan 22, 2027
            </span>
          </div>
        </div>

        {/* ── Confirmation Screen ── */}
        {submittedRef ? (
          <div className="rounded-3xl p-8 sm:p-12 dark:bg-[#111827] bg-white border border-[#F5A623]/50 text-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center mx-auto mb-6 text-[#10B981]">
              <CheckCircle2 size={42} />
            </div>

            <h2 className="text-2xl sm:text-4xl font-black dark:text-white text-slate-900 font-display mb-3">
              eFootball Registration Confirmed!
            </h2>
            <p className="text-slate-400 text-sm max-w-lg mx-auto mb-6">
              Your mobile entry is registered for the knockout tournament. Room IDs and bracket timings will appear in your player dashboard.
            </p>

            <div className="max-w-md mx-auto p-4 rounded-2xl dark:bg-[#0D0F1A] bg-slate-100 border dark:border-slate-700 border-slate-300 mb-6">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 block mb-1">
                Your Player Reference ID
              </span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl sm:text-3xl font-mono font-bold text-[#F5A623] tracking-wider">
                  {submittedRef}
                </span>
                <button
                  onClick={copyRef}
                  className="p-2 rounded-lg dark:bg-slate-800 bg-slate-200 dark:text-slate-300 text-slate-700 hover:text-white hover:bg-[#F5A623] transition-colors"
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
                  background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
                  color: '#0D0F1A',
                }}
              >
                Go to Player Dashboard &amp; Pass →
              </Link>
              <Link
                href="/events/efootball"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold font-mono text-sm dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-700 border-slate-300 dark:text-slate-300 text-slate-800 hover:border-[#F5A623] transition-colors"
              >
                eFootball Rules &amp; Schedule
              </Link>
            </div>
          </div>
        ) : (
          /* ── eFootball Registration Form ── */
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Player Information */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#F5A623]/15 border border-[#F5A623]/30 flex items-center justify-center text-[#F5A623]">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    1. Competitor Profile
                  </h2>
                  <p className="text-xs text-slate-400">
                    Student identity and WhatsApp number for match room alerts.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Competitor Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fahim Shahriar"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Institution / University *
                  </label>
                  <UniversityInput
                    id="ef-inst"
                    required
                    value={institution}
                    onChange={setInstitution}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Student ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="Student ID"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">WhatsApp / Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+880 1XXXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="player@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
              </div>
            </div>

            {/* In-Game eFootball Identity */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    2. In-Game ID &amp; Device Details
                  </h2>
                  <p className="text-xs text-slate-400">
                    Exact in-game credentials used for direct friend match invites.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    eFootball In-Game Username *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Username in game"
                    value={efootballUsername}
                    onChange={(e) => setEfootballUsername(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    eFootball User ID (UID Digits) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 123-456-789"
                    value={efootballUid}
                    onChange={(e) => setEfootballUid(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Found in Extras &gt; User Information &gt; User Details</span>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mobile Device Model *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Samsung Galaxy S23 / iPhone 14"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Operating System *</label>
                  <div className="flex gap-3">
                    {(['Android', 'iOS'] as const).map((os) => (
                      <button
                        key={os}
                        type="button"
                        onClick={() => setDeviceOs(os)}
                        className={`flex-1 py-2.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                          deviceOs === os
                            ? 'bg-[#F5A623] text-[#0D0F1A] border-[#F5A623]'
                            : 'dark:bg-[#0D0F1A] bg-slate-50 dark:border-slate-700 border-slate-300 dark:text-slate-300 text-slate-700'
                        }`}
                      >
                        {os}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Fee Payment */}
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
                    Send Money ({FEE}) to secure your tournament spot.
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
                          ? 'border-[#F5A623] bg-[#F5A623]/15 text-[#F5A623]'
                          : 'dark:border-slate-700 border-slate-300 dark:text-slate-400 text-slate-700'
                      }`}
                    >
                      {method} (Personal)
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded-xl dark:bg-[#161D2E] bg-amber-50/70 border border-[#F5A623]/30 text-xs font-mono dark:text-slate-300 text-slate-800">
                  <p>Send Money ({FEE}) to: <strong className="text-[#F5A623]">{PAY_NO}</strong> ({paymentMethod} Personal)</p>
                  <p className="text-[11px] text-slate-400 mt-1">Reference: Use your eFootball Username as reference.</p>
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
                      className="w-full px-4 py-2.5 rounded-xl dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#F5A623]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Transaction ID (TrxID) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 5M8N2P1Q"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#F5A623]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl font-bold font-mono text-sm tracking-wider uppercase transition-all shadow-lg hover:scale-[1.02]"
                style={{
                  background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
                  color: '#0D0F1A',
                }}
              >
                Complete eFootball Registration →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function EfootballRegistrationPage() {
  return (
    <RegistrationGate slug="efootball">
      <EfootballRegistrationPageForm />
    </RegistrationGate>
  );
}
