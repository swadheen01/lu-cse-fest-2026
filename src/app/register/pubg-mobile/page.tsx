'use client';
import { RegistrationGate } from '@/components/SegmentRegistrationForm';
import UniversityInput from '@/components/UniversityInput';

import { useState } from 'react';
import { useContent } from '@/components/ContentProvider';
import { getSegment } from '@/lib/data';
import { submitRegistration } from '@/lib/registration';
import Link from 'next/link';
import {
  Gamepad2,
  Users,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle2,
  Copy,
  CreditCard,
  ShieldAlert,
} from 'lucide-react';

interface Player {
  name: string;
  ign: string;
  uid: string;
  device: string;
}

function PubgMobileRegistrationPageForm() {
  const seg = getSegment(useContent(), 'pubg-mobile');
  const FEE = seg?.entryFee ?? 'BDT 400 / squad';
  const PAY_NO = seg?.paymentNumber || '01700-000007';
  const [squadName, setSquadName] = useState('');
  const [clanTag, setClanTag] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [captainInstitution, setCaptainInstitution] = useState('');
  const [captainPhone, setCaptainPhone] = useState('');
  const [captainEmail, setCaptainEmail] = useState('');
  const [captainDiscord, setCaptainDiscord] = useState('');

  const [players, setPlayers] = useState<Player[]>([
    { name: '', ign: '', uid: '', device: '' },
    { name: '', ign: '', uid: '', device: '' },
    { name: '', ign: '', uid: '', device: '' },
    { name: '', ign: '', uid: '', device: '' },
  ]);

  const [substitute, setSubstitute] = useState<Player>({ name: '', ign: '', uid: '', device: '' });

  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [deviceRulesChecked, setDeviceRulesChecked] = useState(false);

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePlayerChange = (index: number, field: keyof Player, value: string) => {
    const updated = [...players];
    updated[index] = { ...updated[index], [field]: value };
    setPlayers(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceRulesChecked) {
      alert('Please confirm the mobile hardware rules.');
      return;
    }

    const refCode = `LU-PUBG-${Math.floor(100000 + Math.random() * 900000)}`;

    const teamRecord = {
      id: refCode,
      segment: 'Divisional E-Sports: PUBG Mobile',
      slug: 'pubg-mobile',
      teamName: squadName,
      university: captainInstitution || 'Sylhet Division Squad',
      clanTag,
      captain: { name: captainName, phone: captainPhone, email: captainEmail, discord: captainDiscord },
      contestants: players.map((p) => ({ name: `${p.name} (${p.ign})`, studentId: p.uid })),
      substitute,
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
      <div className="max-w-4xl mx-auto">
        {/* ── Segment Header Banner ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#A855F7]/40 bg-[#161D2E] text-[#A855F7] text-xs font-mono font-bold uppercase tracking-wider mb-4 shadow-sm">
            Divisional E-Sports Championship
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[var(--text-primary)] font-display tracking-tight mb-3">
            PUBG Mobile <span className="text-[#A855F7]">Squad Arena</span> Registration
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Drop In. Survive. Conquer. — High-octane battle royale tournament for elite mobile squads across Sylhet division.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-6 text-xs sm:text-sm font-mono text-slate-300">
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <Calendar size={14} className="text-[#A855F7]" /> January 29, 2027
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-800 border-slate-300">
              <Users size={14} className="text-[#F5A623]" /> 4 Players (+1 Sub)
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
          <div className="rounded-3xl p-8 sm:p-12 dark:bg-[#111827] bg-white border border-[#A855F7]/50 text-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center mx-auto mb-6 text-[#10B981]">
              <CheckCircle2 size={42} />
            </div>

            <h2 className="text-2xl sm:text-4xl font-black dark:text-white text-slate-900 font-display mb-3">
              PUBG Squad Registration Confirmed!
            </h2>
            <p className="text-slate-400 text-sm max-w-lg mx-auto mb-6">
              Your squad slot has been booked. Custom tournament room passwords and schedule briefings will be posted in your team dashboard.
            </p>

            <div className="max-w-md mx-auto p-4 rounded-2xl dark:bg-[#0D0F1A] bg-slate-100 border dark:border-slate-700 border-slate-300 mb-6">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 block mb-1">
                Your Squad Reference ID
              </span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl sm:text-3xl font-mono font-bold text-[#A855F7] tracking-wider">
                  {submittedRef}
                </span>
                <button
                  onClick={copyRef}
                  className="p-2 rounded-lg dark:bg-slate-800 bg-slate-200 dark:text-slate-300 text-slate-700 hover:text-white hover:bg-[#A855F7] transition-colors"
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
                  background: 'linear-gradient(135deg, #A855F7 0%, #E8431A 100%)',
                  color: '#FFFFFF',
                }}
              >
                Go to Team Dashboard &amp; Pass →
              </Link>
              <Link
                href="/events/pubg-mobile"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold font-mono text-sm dark:bg-[#161D2E] bg-slate-100 border dark:border-slate-700 border-slate-300 dark:text-slate-300 text-slate-800 hover:border-[#A855F7] transition-colors"
              >
                PUBG Tournament Rules
              </Link>
            </div>
          </div>
        ) : (
          /* ── PUBG Registration Form ── */
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Squad & Captain Info */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#A855F7]/15 border border-[#A855F7]/30 flex items-center justify-center text-[#A855F7]">
                  <Gamepad2 size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    1. Squad Identity &amp; Captain Contacts
                  </h2>
                  <p className="text-xs text-slate-400">
                    Official clan name and captain contact details for custom room credentials.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Squad / Clan Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. A1 eSports Sylhet"
                    value={squadName}
                    onChange={(e) => setSquadName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#A855F7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Clan Tag (Short)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. [A1]"
                    value={clanTag}
                    onChange={(e) => setClanTag(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#A855F7]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Captain Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Captain Name"
                    value={captainName}
                    onChange={(e) => setCaptainName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#A855F7]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Institution / College *</label>
                  <UniversityInput
                    id="pubg-inst"
                    required
                    placeholder="Start typing, e.g. Leading University / MC College"
                    value={captainInstitution}
                    onChange={setCaptainInstitution}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#A855F7]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Captain WhatsApp / Mobile *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+880 1XXXXXXXXX"
                    value={captainPhone}
                    onChange={(e) => setCaptainPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#A855F7]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Captain Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="captain@example.com"
                    value={captainEmail}
                    onChange={(e) => setCaptainEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#A855F7]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Captain Discord Username</label>
                  <input
                    type="text"
                    placeholder="username#0000"
                    value={captainDiscord}
                    onChange={(e) => setCaptainDiscord(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-sm focus:outline-none focus:border-[#A855F7]"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: 4 Main Squad Players + Substitute */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#F5A623]/15 border border-[#F5A623]/30 flex items-center justify-center text-[#F5A623]">
                  <Users size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    2. Squad Roster (4 Main Players + 1 Sub)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Exact character IGNs and UID digits as shown in-game.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {players.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-800 border-slate-300 space-y-3"
                  >
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#A855F7] block">
                      Player {idx + 1} {idx === 0 ? '(Captain / In-Game IGL)' : ''}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Player Name"
                          value={p.name}
                          onChange={(e) => handlePlayerChange(idx, 'name', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">In-Game Name (IGN) *</label>
                        <input
                          type="text"
                          required
                          placeholder="Exact IGN"
                          value={p.ign}
                          onChange={(e) => handlePlayerChange(idx, 'ign', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Character ID (UID) *</label>
                        <input
                          type="text"
                          required
                          placeholder="5123456789"
                          value={p.uid}
                          onChange={(e) => handlePlayerChange(idx, 'uid', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Device Model *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Poco F4 / iPhone 13"
                          value={p.device}
                          onChange={(e) => handlePlayerChange(idx, 'device', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Substitute Player */}
                <div className="p-5 rounded-2xl dark:bg-[#0D0F1A] bg-slate-50 border border-dashed dark:border-slate-800 border-slate-300 space-y-3">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block">
                    Substitute Player (Optional 5th Slot)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="Sub Name"
                        value={substitute.name}
                        onChange={(e) => setSubstitute({ ...substitute, name: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">In-Game Name (IGN)</label>
                      <input
                        type="text"
                        placeholder="Sub IGN"
                        value={substitute.ign}
                        onChange={(e) => setSubstitute({ ...substitute, ign: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Character ID (UID)</label>
                      <input
                        type="text"
                        placeholder="Sub UID"
                        value={substitute.uid}
                        onChange={(e) => setSubstitute({ ...substitute, uid: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Device Model</label>
                      <input
                        type="text"
                        placeholder="e.g. OnePlus 9"
                        value={substitute.device}
                        onChange={(e) => setSubstitute({ ...substitute, device: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Hardware Policy & Fee Payment */}
            <div className="p-6 sm:p-8 rounded-3xl dark:bg-[#111827] bg-white border dark:border-slate-800 border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b dark:border-slate-800 border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                  <CreditCard size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900">
                    3. Hardware Declaration &amp; Entry Fee ({FEE})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Strict mobile gaming rules and official payment verification.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl dark:bg-[#161D2E] bg-amber-50/70 border border-[#F5A623]/30 text-xs space-y-2">
                <p className="font-bold dark:text-white text-slate-900 flex items-center gap-1.5">
                  <ShieldAlert size={15} className="text-[#E8431A]" /> Official Fair Play Guidelines:
                </p>
                <p className="text-slate-400">
                  Matches are hosted on official tournament custom rooms. Strictly mobile handheld devices only. Tablets/iPads, triggers, emulators, and scripts are strictly disqualified on spot.
                </p>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={deviceRulesChecked}
                  onChange={(e) => setDeviceRulesChecked(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded text-[#A855F7] focus:ring-[#A855F7]"
                />
                <span className="text-xs text-slate-400 leading-relaxed">
                  I agree that our squad members will compete exclusively on eligible mobile phones without emulators, triggers, or third-party aids.
                </span>
              </label>

              {/* Payment Box */}
              <div className="p-4 rounded-2xl dark:bg-[#0D0F1A] bg-slate-50 border dark:border-slate-800 border-slate-300 space-y-4">
                <div className="flex gap-4">
                  {(['bKash', 'Nagad'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`flex-1 py-3 rounded-xl border text-xs font-mono font-bold transition-all ${
                        paymentMethod === method
                          ? 'border-[#A855F7] bg-[#A855F7]/15 text-[#A855F7]'
                          : 'dark:border-slate-700 border-slate-300 dark:text-slate-400 text-slate-700'
                      }`}
                    >
                      {method} (Personal)
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded-xl dark:bg-[#161D2E] bg-purple-50/70 border border-[#A855F7]/30 text-xs font-mono dark:text-slate-300 text-slate-800">
                  <p>Send Money ({FEE}) to: <strong className="text-[#A855F7]">{PAY_NO}</strong> ({paymentMethod} Personal)</p>
                  <p className="text-[11px] text-slate-400 mt-1">Reference: Use your Squad Name as reference.</p>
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
                      className="w-full px-4 py-2.5 rounded-xl dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Transaction ID (TrxID) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 8K1M9P2Z"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl dark:bg-[#161D2E] bg-white border dark:border-slate-700 border-slate-300 dark:text-white text-slate-900 text-xs focus:outline-none focus:border-[#A855F7]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl font-bold font-mono text-sm tracking-wider uppercase transition-all shadow-lg hover:scale-[1.02]"
                style={{
                  background: 'linear-gradient(135deg, #A855F7 0%, #E8431A 100%)',
                  color: '#FFFFFF',
                }}
              >
                Complete PUBG Squad Registration →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function PubgMobileRegistrationPage() {
  return (
    <RegistrationGate slug="pubg-mobile">
      <PubgMobileRegistrationPageForm />
    </RegistrationGate>
  );
}
