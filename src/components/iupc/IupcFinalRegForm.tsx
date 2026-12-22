'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/AppLink';
import { AlertCircle, Building2, Check, CheckCircle2, CreditCard, GraduationCap, Loader2, Lock, User } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import { formatBDT, getSegment } from '@/lib/data';
import { submitRegistration } from '@/lib/registration';
import UniversityInput from '@/components/UniversityInput';
import IupcPresenter from '@/components/IupcPresenter';
import { SegmentSoonPage } from '@/components/SegmentLock';

/**
 * IUPC Phase 2 — final registration (teams that got a slot pay the fee).
 * Opens by itself when Admin → Fest & IUPC → Active phase = "Phase 2" and the IUPC
 * segment's registration is Open. Rows go to their own sheet ("iupc-final").
 */

interface Draft {
  university: string;
  teamName: string;
  leader: { name: string; whatsapp: string; email: string };
  withCoach: boolean | null;
  coach: { name: string; whatsapp: string };
  method: 'bKash' | 'Nagad';
  sender: string;
  trxId: string;
  agreed: boolean;
}

const DRAFT_KEY = 'lu-iupc-final-draft';
const emptyDraft = (): Draft => ({
  university: '',
  teamName: '',
  leader: { name: '', whatsapp: '', email: '' },
  withCoach: null,
  coach: { name: '', whatsapp: '' },
  method: 'bKash',
  sender: '',
  trxId: '',
  agreed: false,
});

function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<Draft>;
      const base = emptyDraft();
      return { ...base, ...d, leader: { ...base.leader, ...d.leader }, coach: { ...base.coach, ...d.coach }, trxId: '', agreed: false };
    }
  } catch {
    /* ignore */
  }
  return emptyDraft();
}

const cleanPhone = (v: string) => v.replace(/[\s()-]/g, '');
const isBdMobile = (v: string) => /^(\+?88)?01[3-9]\d{8}$/.test(cleanPhone(v));
const isTrxId = (v: string) => /^[A-Za-z0-9]{6,20}$/.test(v.trim());

const inputCls =
  'w-full px-4 py-3 rounded-xl bg-[#0D0F1A] border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/15 transition';
const labelCls = 'block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5';

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

function Section({ n, title, Icon, children }: { n: number; title: string; Icon: typeof User; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 pt-7 first:pt-0 border-t first:border-t-0 border-white/[0.06]">
      <legend className="flex items-center gap-3 mb-4">
        <span className="w-8 h-8 rounded-full bg-[#F5A623]/12 text-[#F5A623] flex items-center justify-center"><Icon size={15} /></span>
        <span className="text-lg sm:text-xl font-black text-white font-display">{n}. {title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export default function IupcFinalRegForm() {
  const content = useContent();
  const iupc = getSegment(content, 'iupc');
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submitted) return;
    try {
      const { trxId: _t, agreed: _a, ...keep } = draft;
      void _t; void _a;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(keep));
    } catch {
      /* ignore */
    }
  }, [draft, submitted]);

  if (iupc && !iupc.announced) return <SegmentSoonPage />;

  const open = content.iupc.activePhase === 'registration' && iupc?.registrationStatus === 'open';
  const payTo = (iupc?.paymentNumber ?? '').trim();
  const fee = draft.withCoach === null ? null : draft.withCoach ? content.iupc.feeWithCoach : content.iupc.feeWithoutCoach;
  const slotUnis = content.iupc.slots.published ? content.iupc.slots.rows.filter((r) => r.slots > 0).map((r) => r.university) : [];
  const set = (fn: (d: Draft) => Draft) => setDraft(fn);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); // native `required` checks have already passed
    setError(null);
    if (!payTo) return setError('The payment number is not published yet. Please try again later.');
    if (draft.withCoach === null) return setError('Choose whether your team comes with a coach.');
    if (!isBdMobile(draft.leader.whatsapp)) return setError('Enter a valid WhatsApp number for the team leader (e.g. 01712345678).');
    if (draft.withCoach && !isBdMobile(draft.coach.whatsapp)) return setError('Enter a valid WhatsApp number for the coach (e.g. 01712345678).');
    if (!isBdMobile(draft.sender)) return setError(`Enter the ${draft.method} number you paid from (e.g. 01712345678).`);
    if (!isTrxId(draft.trxId)) return setError('Transaction ID should be 6–20 letters and digits, exactly as in the payment SMS.');

    setSubmitting(true);
    const amount = formatBDT(fee ?? 0);
    const record = {
      slug: 'iupc',
      phase: 'final',
      segment: iupc?.title ?? 'IUPC',
      teamName: draft.teamName.trim(),
      university: draft.university.trim(),
      entryFee: amount,
    };
    const fields: Record<string, string> = {
      'Leader Name': draft.leader.name.trim(),
      'Leader WhatsApp': cleanPhone(draft.leader.whatsapp),
      'Leader Email': draft.leader.email.trim(),
      'Coach Attending': draft.withCoach ? 'Yes' : 'No',
      'Coach Name': draft.withCoach ? draft.coach.name.trim() : '',
      'Coach WhatsApp': draft.withCoach ? cleanPhone(draft.coach.whatsapp) : '',
      'Amount': amount,
      'Payment Method': draft.method,
      'Paid To': payTo,
      'Sender Number': cleanPhone(draft.sender),
      'TrxID': draft.trxId.trim().toUpperCase(),
    };
    const result = await submitRegistration(record, fields, honeypot.current?.value ?? '');
    setSubmitting(false);
    if (!result.ok) return setError(result.error);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setSubmitted(true);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative min-h-screen pt-36 pb-24 px-4 bg-[var(--bg-primary)] overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full blur-[150px] opacity-20" style={{ background: 'radial-gradient(circle, #F5A623, #1E4BAE 60%, transparent)' }} />

      <div ref={topRef} className="relative max-w-3xl mx-auto scroll-mt-28">
        <header className="text-center mb-10">
          <IupcPresenter size="md" className="mb-4" />
          <div><span className="lux-eyebrow lux-center">IUPC · Phase 2</span></div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-black text-[var(--text-primary)] font-display leading-[1.05]">
            Final <span className="lux-gold">Registration</span>
          </h1>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs font-mono">
            <span className="btn-ghost px-3.5 py-1.5 rounded-full">{formatBDT(content.iupc.feeWithoutCoach)} without coach</span>
            <span className="btn-ghost px-3.5 py-1.5 rounded-full">{formatBDT(content.iupc.feeWithCoach)} with coach</span>
          </div>
        </header>

        {!open ? (
          <div className="lux-card rounded-[28px] p-10 text-center">
            <Lock size={36} className="mx-auto text-slate-400 mb-4" />
            <h2 className="text-2xl font-black text-white font-display">Final registration will start soon</h2>
            <p className="mt-2 text-sm text-slate-400">
              Only teams that got a slot can register. Slot allocation: <span className="font-mono text-[#F5A623]">{content.iupc.slotPublication}</span>.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/iupc#slots" className="inline-flex btn-ghost px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">Slot Allocation →</Link>
            </div>
          </div>
        ) : submitted ? (
          <div className="lux-card rounded-[28px] p-8 sm:p-12 text-center" style={{ ['--lux-accent' as string]: '#10B981' }}>
            <CheckCircle2 size={52} className="mx-auto text-[#10B981] mb-5" />
            <h2 className="text-2xl sm:text-4xl font-black text-white font-display">Final Registration Submitted</h2>
            <p className="mt-3 text-sm text-slate-400 max-w-md mx-auto">
              <strong className="text-white">{draft.teamName}</strong> from {draft.university}: we received your payment details. A confirmation email is on its way to the team leader ({draft.leader.email}). The committee will verify the transaction and confirm your slot.
            </p>
            <div className="mt-8 flex justify-center">
              <Link href="/iupc" className="btn-lux px-7 py-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">IUPC Details</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="lux-card rounded-[28px] p-6 sm:p-9 space-y-7">
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
            <p className="text-sm text-slate-400">
              For teams that got a slot. Use the <strong className="text-slate-200">same team name and university</strong> as in pre-registration.
              <span className="text-slate-600"> · Draft saved automatically</span>
            </p>

            <Section n={1} title="Team" Icon={Building2}>
              <Field id="uni" label="University Name *" hint={slotUnis.length ? 'Universities that got a slot.' : undefined}>
                {slotUnis.length ? (
                  <select id="uni" required value={draft.university} onChange={(e) => set((d) => ({ ...d, university: e.target.value }))} className={inputCls}>
                    <option value="" disabled>Select your university</option>
                    {slotUnis.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                ) : (
                  <UniversityInput id="uni" required maxLength={160} value={draft.university} onChange={(v) => set((d) => ({ ...d, university: v }))} className={inputCls} />
                )}
              </Field>
              <Field id="team" label="Team Name *" hint="Exactly as in pre-registration.">
                <input id="team" required maxLength={60} value={draft.teamName} onChange={(e) => set((d) => ({ ...d, teamName: e.target.value }))} placeholder="e.g. LU_Null_Pointers" className={inputCls} />
              </Field>
            </Section>

            <Section n={2} title="Team Leader" Icon={User}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Field id="lname" label="Full Name *">
                    <input id="lname" required maxLength={100} autoComplete="name" value={draft.leader.name} onChange={(e) => set((d) => ({ ...d, leader: { ...d.leader, name: e.target.value } }))} className={inputCls} />
                  </Field>
                </div>
                <Field id="lwa" label="WhatsApp Number *">
                  <input id="lwa" type="tel" required inputMode="tel" autoComplete="tel" value={draft.leader.whatsapp} onChange={(e) => set((d) => ({ ...d, leader: { ...d.leader, whatsapp: e.target.value } }))} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
                </Field>
                <Field id="lemail" label="Email *">
                  <input id="lemail" type="email" required maxLength={120} autoComplete="email" value={draft.leader.email} onChange={(e) => set((d) => ({ ...d, leader: { ...d.leader, email: e.target.value } }))} className={inputCls} />
                </Field>
              </div>
            </Section>

            <Section n={3} title="Coach" Icon={GraduationCap}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Coach">
                {([
                  [true, 'With coach', content.iupc.feeWithCoach],
                  [false, 'Without coach', content.iupc.feeWithoutCoach],
                ] as const).map(([v, label, amount]) => {
                  const on = draft.withCoach === v;
                  return (
                    <button
                      key={label}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => set((d) => ({ ...d, withCoach: v }))}
                      className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition ${on ? 'border-[#F5A623] bg-[#F5A623]/10' : 'border-slate-700 hover:border-slate-500'}`}
                    >
                      <span className="text-sm font-bold text-white">{label}</span>
                      <span className={`font-mono text-sm ${on ? 'text-[#F5A623]' : 'text-slate-400'}`}>{formatBDT(amount)}</span>
                    </button>
                  );
                })}
              </div>
              {draft.withCoach && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field id="cname" label="Coach Name *">
                    <input id="cname" required maxLength={100} value={draft.coach.name} onChange={(e) => set((d) => ({ ...d, coach: { ...d.coach, name: e.target.value } }))} className={inputCls} />
                  </Field>
                  <Field id="cwa" label="Coach WhatsApp *">
                    <input id="cwa" type="tel" required inputMode="tel" value={draft.coach.whatsapp} onChange={(e) => set((d) => ({ ...d, coach: { ...d.coach, whatsapp: e.target.value } }))} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
                  </Field>
                </div>
              )}
            </Section>

            <Section n={4} title="Payment" Icon={CreditCard}>
              <div className="flex gap-3">
                {(['bKash', 'Nagad'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={draft.method === m}
                    onClick={() => set((d) => ({ ...d, method: m }))}
                    className={`flex-1 py-3 rounded-xl border text-xs font-mono font-bold transition ${draft.method === m ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="p-4 rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/[0.06] text-sm text-slate-300 space-y-1">
                {payTo ? (
                  <p>
                    Send Money <strong className="font-mono text-[#F5A623]">{fee === null ? '(choose coach option)' : formatBDT(fee)}</strong> to{' '}
                    <strong className="font-mono text-[#38BDF8]">{payTo}</strong> ({draft.method} Personal), then enter the details below.
                  </p>
                ) : (
                  <p className="text-[#F5A623]">The payment number will be shown here soon.</p>
                )}
                <p className="text-[11px] text-slate-500">Keep the payment SMS until your slot is confirmed.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="sender" label={`${draft.method} Number You Paid From *`}>
                  <input id="sender" type="tel" required inputMode="tel" value={draft.sender} onChange={(e) => set((d) => ({ ...d, sender: e.target.value }))} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
                </Field>
                <Field id="trx" label="Transaction ID (TrxID) *">
                  <input id="trx" required maxLength={20} autoCapitalize="characters" spellCheck={false} value={draft.trxId} onChange={(e) => set((d) => ({ ...d, trxId: e.target.value }))} placeholder="e.g. 9J2K4L1A7B" className={`${inputCls} font-mono uppercase`} />
                </Field>
              </div>
            </Section>

            <label className="flex items-start gap-3 cursor-pointer p-4 rounded-2xl border border-white/[0.07] bg-white/[0.02]">
              <input type="checkbox" required checked={draft.agreed} onChange={(e) => set((d) => ({ ...d, agreed: e.target.checked }))} className="mt-0.5 w-4 h-4 accent-[#F5A623]" />
              <span className="text-sm text-slate-300">Our team got a slot, and the information and payment details above are correct.</span>
            </label>

            {error && (
              <div role="alert" className="flex items-start gap-2 p-3 rounded-xl border border-[#E8431A]/40 bg-[#E8431A]/10 text-sm text-[#FCA5A5]">
                <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
              </div>
            )}

            <button type="submit" disabled={submitting || !payTo} className="btn-lux w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-xs font-mono font-bold uppercase tracking-wider disabled:opacity-60">
              {submitting ? <><Loader2 size={14} className="animate-spin" /> Submitting…</> : <>Submit Final Registration <Check size={14} /></>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
