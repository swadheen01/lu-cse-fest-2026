'use client';
import UniversityInput from '@/components/UniversityInput';

import { useRef, useState } from 'react';
import { submitRegistration } from '@/lib/registration';
import Link from '@/components/AppLink';
import { ArrowLeft, CheckCircle2, Clock, Lock, MapPin, Minus, Plus, Users, CreditCard } from 'lucide-react';
import { useContent } from './ContentProvider';
import { SegmentSoonPage } from './SegmentLock';
import { getSegment, segmentHref, type Segment } from '@/lib/data';

interface Member {
  name: string;
  studentId: string;
  phone: string;
  email: string;
  gameUid?: string;
  inGameName?: string;
}

const emptyMember = (): Member => ({ name: '', studentId: '', phone: '', email: '' });

/** Extra per-player fields (become sheet columns, e.g. "Contestants 1 Game Uid"). */
const GAME_FIELDS: Record<string, { uid: string; ign: string }> = {
  'free-fire': { uid: 'Free Fire UID', ign: 'In-game Name' },
};

const inputCls =
  'w-full px-4 py-3 rounded-xl bg-[#0D0F1A] border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/15 transition';
const labelCls = 'block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5';

function Header({ s, fee }: { s: Segment; fee: string }) {
  return (
    <div className="text-center mb-10">
      <span className="lux-eyebrow lux-center">{s.categoryLabel}</span>
      <h1 className="mt-4 text-3xl sm:text-5xl font-black text-[var(--text-primary)] font-display leading-[1.05]">
        {s.shortTitle} <span className="lux-gold">Registration</span>
      </h1>
      <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs font-mono">
        {[s.date, s.teamSize, fee, s.regDeadline && `Deadline: ${s.regDeadline}`].filter(Boolean).map((t) => (
          <span key={t as string} className="btn-ghost px-3.5 py-1.5 rounded-full">{t}</span>
        ))}
      </div>
    </div>
  );
}

function Notice({ s, icon, title, children }: { s: Segment; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="lux-card rounded-[28px] p-8 sm:p-10 text-center" style={{ ['--lux-accent' as string]: s.accent }}>
      <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background: `${s.accent}18`, color: s.accent }}>
        {icon}
      </div>
      <h2 className="text-2xl font-black text-white font-display">{title}</h2>
      <div className="mt-3 text-sm text-slate-400 max-w-md mx-auto space-y-2">{children}</div>
      <Link href={segmentHref(s)} className="mt-7 inline-flex items-center gap-2 btn-ghost px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">
        <ArrowLeft size={14} /> Segment details
      </Link>
    </div>
  );
}

/** Unannounced segments (admin switch) show "announced soon" instead of the form. */
export default function SegmentRegistrationForm({ slug }: { slug: string }) {
  const s = getSegment(useContent(), slug);
  if (s && !s.announced) return <SegmentSoonPage />;
  return <SegmentRegistrationFormInner slug={slug} />;
}

function SegmentRegistrationFormInner({ slug }: { slug: string }) {
  const content = useContent();
  const s = getSegment(content, slug);

  const [teamName, setTeamName] = useState('');
  const [institution, setInstitution] = useState('');
  const [members, setMembers] = useState<Member[]>(() => Array.from({ length: s?.minMembers ?? 1 }, emptyMember));
  const [method, setMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [sender, setSender] = useState('');
  const [trxId, setTrxId] = useState('');
  const [ref, setRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  if (!s) {
    return (
      <div className="min-h-screen pt-40 pb-24 px-4 text-center">
        <h1 className="text-2xl font-bold text-white font-display">Segment not found</h1>
        <Link href="/register" className="mt-4 inline-block text-[#F5A623] hover:underline">Back to registration</Link>
      </div>
    );
  }

  const fee = s.entryFee;
  const needsPayment = !!s.paymentNumber && !/tba|free/i.test(fee);
  const isTeam = s.maxMembers > 1;
  const game = GAME_FIELDS[s.slug];

  const setMember = (i: number, k: keyof Member, v: string) =>
    setMembers((m) => m.map((x, idx) => (idx === i ? { ...x, [k]: v } : x)));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const code = `LU-${s.slug.replace(/[^a-z0-9]/g, '').slice(0, 8).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const record = {
      id: code,
      segment: s.title,
      slug: s.slug,
      teamName: isTeam ? teamName : members[0].name,
      university: institution,
      contestants: members.map(({ gameUid, inGameName, ...m }) => ({ ...m, ...(game ? { gameUid: gameUid ?? '', inGameName: inGameName ?? '' } : {}), tshirt: 'L' })),
      status: needsPayment ? 'payment_pending' : 'confirmed',
      entryFee: fee,
      regDeadline: s.regDeadline,
      contestDate: s.date,
      payment: needsPayment ? { method, sender, trxId } : undefined,
      submittedAt: new Date().toLocaleDateString(),
    };
    setSubmitting(true);
    const result = await submitRegistration(record, undefined, honeypot.current?.value ?? '');
    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }
    setRef(code);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  let body: React.ReactNode;
  if (s.registrationMode === 'none' || s.registrationStatus === 'upcoming') {
    body = (
      <Notice s={s} icon={<Clock size={28} />} title="Coming Soon">
        <p>Registration for {s.shortTitle} will open soon. Stay tuned.</p>
      </Notice>
    );
  } else if (s.registrationMode === 'onsite') {
    body = (
      <Notice s={s} icon={<MapPin size={28} />} title="On-site Registration">
        <p>Register at the venue on fest day. Entry fee: <strong className="text-white font-mono">{fee}</strong>.</p>
        {s.highlights.map((h) => <p key={h}>{h}</p>)}
      </Notice>
    );
  } else if (s.registrationStatus === 'closed') {
    body = (
      <Notice s={s} icon={<Lock size={28} />} title="Registration Closed">
        <p>Registration for {s.shortTitle} is now closed.</p>
      </Notice>
    );
  } else if (ref) {
    body = (
      <div className="lux-card rounded-[28px] p-8 sm:p-12 text-center" style={{ ['--lux-accent' as string]: '#10B981' }}>
        <CheckCircle2 size={48} className="mx-auto text-[#10B981] mb-5" />
        <h2 className="text-2xl sm:text-3xl font-black text-white font-display">Registration Submitted</h2>
        <p className="mt-2 text-sm text-slate-400">{needsPayment ? 'Your payment will be verified by the committee.' : 'You are registered.'}</p>
        <div className="mt-8">
          <Link href={`/events/${s.slug}`} className="btn-lux inline-flex px-7 py-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">
            {s.shortTitle} Details →
          </Link>
        </div>
      </div>
    );
  } else {
    body = (
      <form onSubmit={onSubmit} className="space-y-5">
        <section className="lux-card rounded-[28px] p-6 sm:p-8" style={{ ['--lux-accent' as string]: s.accent }}>
          <h2 className="flex items-center gap-2.5 text-lg font-bold text-white font-display mb-5">
            <Users size={18} style={{ color: s.accent }} /> {isTeam ? 'Team Details' : 'Participant Details'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isTeam && (
              <div>
                <label htmlFor="team" className={labelCls}>Team Name *</label>
                <input id="team" required value={teamName} onChange={(e) => setTeamName(e.target.value)} className={inputCls} />
              </div>
            )}
            <div className={isTeam ? '' : 'sm:col-span-2'}>
              <label htmlFor="inst" className={labelCls}>Institution *</label>
              <UniversityInput id="inst" required value={institution} onChange={setInstitution} className={inputCls} />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {members.map((m, i) => (
              <fieldset key={i} className="rounded-2xl p-4 sm:p-5 border border-white/[0.06] bg-white/[0.015]">
                <legend className="px-2 text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: s.accent }}>
                  {isTeam ? (i === 0 ? 'Member 1 · Team Leader' : `Member ${i + 1}`) : 'Your Details'}
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor={`n${i}`} className={labelCls}>Full Name *</label>
                    <input id={`n${i}`} required value={m.name} onChange={(e) => setMember(i, 'name', e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor={`id${i}`} className={labelCls}>Student ID *</label>
                    <input id={`id${i}`} required value={m.studentId} onChange={(e) => setMember(i, 'studentId', e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor={`p${i}`} className={labelCls}>Phone {i === 0 ? '*' : ''}</label>
                    <input id={`p${i}`} type="tel" required={i === 0} value={m.phone} onChange={(e) => setMember(i, 'phone', e.target.value)} placeholder="+880 1XXXXXXXXX" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor={`e${i}`} className={labelCls}>Email {i === 0 ? '*' : ''}</label>
                    <input id={`e${i}`} type="email" required={i === 0} value={m.email} onChange={(e) => setMember(i, 'email', e.target.value)} className={inputCls} />
                  </div>
                  {game && (
                    <>
                      <div>
                        <label htmlFor={`g${i}`} className={labelCls}>{game.uid} *</label>
                        <input id={`g${i}`} required inputMode="numeric" value={m.gameUid ?? ''} onChange={(e) => setMember(i, 'gameUid', e.target.value)} className={`${inputCls} font-mono`} />
                      </div>
                      <div>
                        <label htmlFor={`ign${i}`} className={labelCls}>{game.ign} *</label>
                        <input id={`ign${i}`} required value={m.inGameName ?? ''} onChange={(e) => setMember(i, 'inGameName', e.target.value)} className={inputCls} />
                      </div>
                    </>
                  )}
                </div>
              </fieldset>
            ))}
          </div>

          {s.maxMembers > s.minMembers && (
            <div className="mt-4 flex items-center gap-2">
              <button type="button" disabled={members.length >= s.maxMembers} onClick={() => setMembers((m) => [...m, emptyMember()])} className="btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold disabled:opacity-40">
                <Plus size={13} /> Add member
              </button>
              <button type="button" disabled={members.length <= s.minMembers} onClick={() => setMembers((m) => m.slice(0, -1))} className="btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold disabled:opacity-40">
                <Minus size={13} /> Remove
              </button>
              <span className="text-xs font-mono text-slate-500">{members.length} / {s.maxMembers}</span>
            </div>
          )}
        </section>

        {needsPayment && (
          <section className="lux-card rounded-[28px] p-6 sm:p-8" style={{ ['--lux-accent' as string]: '#F5A623' }}>
            <h2 className="flex items-center gap-2.5 text-lg font-bold text-white font-display mb-5">
              <CreditCard size={18} className="text-[#F5A623]" /> Payment · <span className="font-mono text-[#F5A623]">{fee}</span>
            </h2>
            <div className="flex gap-3 mb-4" role="radiogroup" aria-label="Payment method">
              {(['bKash'] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={method === m} onClick={() => setMethod(m)} className={`flex-1 py-3 rounded-xl text-xs font-mono font-bold ${method === m ? 'btn-lux' : 'btn-ghost'}`}>
                  {m}
                </button>
              ))}
            </div>
            <p className="mb-4 p-3 rounded-xl bg-[#F5A623]/[0.07] border border-[#F5A623]/25 text-xs font-mono text-slate-300">
              Send Money to <strong className="text-[#F5A623]">{s.paymentNumber}</strong> ({method} Personal), then enter the details below.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="snd" className={labelCls}>Sender Number *</label>
                <input id="snd" type="tel" required value={sender} onChange={(e) => setSender(e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />
              </div>
              <div>
                <label htmlFor="trx" className={labelCls}>Transaction ID *</label>
                <input id="trx" required value={trxId} onChange={(e) => setTrxId(e.target.value)} className={`${inputCls} font-mono uppercase`} />
              </div>
            </div>
          </section>
        )}

        <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
        {submitError && (
          <p role="alert" className="p-3 rounded-xl border border-[#E8431A]/40 bg-[#E8431A]/10 text-sm text-[#FCA5A5]">{submitError}</p>
        )}
        <button type="submit" disabled={submitting} className="btn-lux w-full py-4 rounded-2xl text-sm font-mono font-bold uppercase tracking-wider disabled:opacity-60">
          {submitting ? 'Submitting…' : 'Submit Registration →'}
        </button>
      </form>
    );
  }

  return (
    <div className="relative min-h-screen pt-36 pb-24 px-4 bg-[var(--bg-primary)] overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full blur-[150px] opacity-20" style={{ background: s.accent }} />
      <div className="relative max-w-3xl mx-auto">
        <Header s={s} fee={fee} />
        {body}
      </div>
    </div>
  );
}

/**
 * Wraps a hand-built registration form: shows it only while the segment's
 * registration is open online (Admin → Site Content → Segments → Status).
 * Otherwise shows the same Coming soon / Closed / On-site notice as the generic form.
 */
export function RegistrationGate({ slug, children }: { slug: string; children: React.ReactNode }) {
  const content = useContent();
  const s = getSegment(content, slug);
  if (s && !s.announced) return <SegmentSoonPage />;
  if (!s || (s.registrationMode === 'online' && s.registrationStatus === 'open')) return <>{children}</>;
  const notice =
    s.registrationMode === 'none' || s.registrationStatus === 'upcoming' ? (
      <Notice s={s} icon={<Clock size={28} />} title="Coming Soon"><p>Registration for {s.shortTitle} will open soon. Stay tuned.</p></Notice>
    ) : s.registrationStatus === 'closed' ? (
      <Notice s={s} icon={<Lock size={28} />} title="Registration Closed"><p>Registration for {s.shortTitle} is now closed.</p></Notice>
    ) : (
      <Notice s={s} icon={<MapPin size={28} />} title="On-site Registration"><p>Register at the venue on fest day. Entry fee: <strong className="text-white font-mono">{s.entryFee}</strong>.</p></Notice>
    );
  return (
    <div className="relative min-h-screen pt-32 sm:pt-36 pb-24 px-4">
      <div className="max-w-3xl mx-auto">
        <Header s={s} fee={s.entryFee} />
        {notice}
      </div>
    </div>
  );
}