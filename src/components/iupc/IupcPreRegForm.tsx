'use client';
import UniversityInput from '@/components/UniversityInput';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Loader2,
  Lock,
  User,
  UserPlus,
  UserX,
} from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import { getSegment, iupcFees } from '@/lib/data';
import { submitRegistration } from '@/lib/registration';

// ── Types & constants ───────────────────────────────────────────────────────
interface Member {
  name: string;
  whatsapp: string;
  email: string;
  tshirt: string;
  cf: string;
}
interface Draft {
  agreed: boolean;
  university: string;
  teamName: string;
  includeCoach: boolean;
  coach: { name: string; designation: string; profile: string };
  members: [Member, Member, Member];
}

const DRAFT_KEY = 'lu-iupc-prereg-draft';
const TSHIRT_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];
const STEPS = [
  { label: 'Guidelines', icon: BookOpen },
  { label: 'Team', icon: Building2 },
  { label: 'Coach', icon: GraduationCap },
  { label: 'Member 1', icon: User },
  { label: 'Member 2', icon: User },
  { label: 'Member 3', icon: User },
];

const emptyMember = (): Member => ({ name: '', whatsapp: '', email: '', tshirt: '', cf: '' });
const emptyDraft = (): Draft => ({
  agreed: false,
  university: '',
  teamName: '',
  includeCoach: true,
  coach: { name: '', designation: '', profile: '' },
  members: [emptyMember(), emptyMember(), emptyMember()],
});

function loadDraft(): { draft: Draft; step: number } {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { draft: { ...emptyDraft(), ...parsed.draft }, step: Math.min(5, Math.max(0, Number(parsed.step) || 0)) };
    }
  } catch {
    /* ignore */
  }
  return { draft: emptyDraft(), step: 0 };
}

/** Unguessable-enough reference ID, e.g. LU27-IUPC-4F9K2Q */
function makeTeamId() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `LU27-IUPC-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

const cleanPhone = (v: string) => v.replace(/[\s()-]/g, '');
const isBdMobile = (v: string) => /^(\+?88)?01[3-9]\d{8}$/.test(cleanPhone(v));
const isCfHandle = (v: string) => /^[A-Za-z0-9_.-]{3,24}$/.test(v.trim());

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

// ── Component ───────────────────────────────────────────────────────────────
export default function IupcPreRegForm() {
  const content = useContent();
  const iupc = getSegment(content, 'iupc');
  const fees = iupcFees(content);

  // Rendered client-only (see page.tsx), so reading localStorage here is safe.
  const [{ draft: initialDraft, step: initialStep }] = useState(loadDraft);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [step, setStep] = useState(initialStep);
  const [maxReached, setMaxReached] = useState(initialStep);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const stepperRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Persist draft so teams can finish later
  useEffect(() => {
    if (doneId) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ draft, step }));
    } catch {
      /* ignore */
    }
  }, [draft, step, doneId]);

  const go = (n: number) => {
    setError(null);
    setStep(n);
    setMaxReached((m) => Math.max(m, n));
  };

  // Every step lands at the same spot: step bar just under the fixed navbar, the
  // form right below it, so nobody has to scroll to find the next part.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const nav = stepperRef.current;
    if (!nav) return;
    const header = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
    const top = nav.getBoundingClientRect().top + window.scrollY - header - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    // Put the cursor in the first field without causing another jump
    const first = formRef.current?.querySelector<HTMLElement>('input:not([type=hidden]):not([tabindex="-1"]), select, textarea');
    if (first && window.matchMedia('(pointer: fine)').matches) first.focus({ preventScroll: true });
  }, [step]);

  const setMember = (i: number, k: keyof Member, v: string) =>
    setDraft((d) => {
      const members = [...d.members] as Draft['members'];
      members[i] = { ...members[i], [k]: v };
      return { ...d, members };
    });

  const validateMember = (i: number): string | null => {
    const m = draft.members[i];
    if (!isBdMobile(m.whatsapp)) return 'Enter a valid Bangladeshi WhatsApp number (e.g. 01712345678).';
    if (!isCfHandle(m.cf)) return 'Codeforces handle should be 3–24 letters, digits, _ . or -';
    for (let j = 0; j < i; j++) {
      const o = draft.members[j];
      if (o.email.trim().toLowerCase() === m.email.trim().toLowerCase()) return `This email is already used by Member ${j + 1}.`;
      if (cleanPhone(o.whatsapp) === cleanPhone(m.whatsapp)) return `This WhatsApp number is already used by Member ${j + 1}.`;
      if (o.cf.trim().toLowerCase() === m.cf.trim().toLowerCase()) return `This Codeforces handle is already used by Member ${j + 1}.`;
    }
    return null;
  };

  const onNext = async (e: React.FormEvent) => {
    e.preventDefault(); // native `required` checks have already passed
    if (step >= 3) {
      const msg = validateMember(step - 3);
      if (msg) return setError(msg);
    }
    if (step < 5) return go(step + 1);
    await submit();
  };

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    const id = makeTeamId();
    const feeLabel = draft.includeCoach ? fees.withCoachLabel : fees.withoutCoachLabel;
    const record = {
      id,
      slug: 'iupc',
      segment: iupc?.title ?? 'IUPC',
      teamName: draft.teamName.trim(),
      university: draft.university.trim(),
      includeCoach: draft.includeCoach,
      coach: draft.includeCoach ? draft.coach : null,
      contestants: draft.members.map((m) => ({
        name: m.name.trim(),
        phone: cleanPhone(m.whatsapp),
        whatsapp: cleanPhone(m.whatsapp),
        email: m.email.trim(),
        tshirt: m.tshirt,
        cfHandle: m.cf.trim(),
      })),
      status: 'prereg',
      entryFee: `${feeLabel} / team (${draft.includeCoach ? 'with coach' : 'without coach'}) — payable after shortlisting`,
      regDeadline: iupc?.regDeadline,
      contestDate: iupc?.date,
      submittedAt: new Date().toLocaleDateString(),
    };
    const fields: Record<string, string> = {
      'Coach Included': draft.includeCoach ? 'Yes' : 'No',
      'Coach Name': draft.includeCoach ? draft.coach.name.trim() : '',
      'Coach Designation': draft.includeCoach ? draft.coach.designation.trim() : '',
      'Coach Profile': draft.includeCoach ? draft.coach.profile.trim() : '',
    };
    draft.members.forEach((m, i) => {
      const n = i + 1;
      fields[`Member ${n} Name`] = m.name.trim();
      fields[`Member ${n} WhatsApp`] = cleanPhone(m.whatsapp);
      fields[`Member ${n} Email`] = m.email.trim();
      fields[`Member ${n} T-shirt`] = m.tshirt;
      fields[`Member ${n} Codeforces`] = m.cf.trim();
    });

    const result = await submitRegistration(record, fields, honeypot.current?.value ?? '');
    setSubmitting(false);
    if (!result.ok) return setError(result.error);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setDoneId(id);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── Closed state ──
  const closed = content.iupc.activePhase !== 'prereg' || iupc?.registrationStatus !== 'open';

  return (
    <div className="relative min-h-screen pt-36 pb-24 px-4 bg-[var(--bg-primary)] overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full blur-[150px] opacity-20" style={{ background: 'radial-gradient(circle, #F5A623, #1E4BAE 60%, transparent)' }} />

      <div ref={topRef} className="relative max-w-3xl mx-auto scroll-mt-28">
        <header className="text-center mb-10">
          <span className="lux-eyebrow lux-center">IUPC · Phase 1</span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-black text-[var(--text-primary)] font-display leading-[1.05]">
            Team <span className="lux-gold">Pre-Registration</span>
          </h1>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs font-mono">
            <span className="btn-ghost px-3.5 py-1.5 rounded-full">Free now</span>
            <span className="btn-ghost px-3.5 py-1.5 rounded-full">Deadline: {iupc?.regDeadline}</span>
            <span className="btn-ghost px-3.5 py-1.5 rounded-full">Slot allocation: {content.iupc.slotPublication}</span>
          </div>
        </header>

        {closed ? (
          <div className="lux-card rounded-[28px] p-10 text-center">
            <Lock size={36} className="mx-auto text-slate-400 mb-4" />
            <h2 className="text-2xl font-black text-white font-display">Pre-registration is closed</h2>
            <p className="mt-2 text-sm text-slate-400">Follow the IUPC page for the shortlist and next steps.</p>
            <Link href="/iupc" className="mt-6 inline-flex btn-ghost px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">IUPC Details →</Link>
          </div>
        ) : doneId ? (
          <div className="lux-card rounded-[28px] p-8 sm:p-12 text-center" style={{ ['--lux-accent' as string]: '#10B981' }}>
            <CheckCircle2 size={52} className="mx-auto text-[#10B981] mb-5" />
            <h2 className="text-2xl sm:text-4xl font-black text-white font-display">Pre-Registration Submitted</h2>
            <p className="mt-3 text-sm text-slate-400 max-w-md mx-auto">
              <strong className="text-white">{draft.teamName}</strong> from {draft.university} is pre-registered. Slot allocation is announced on {content.iupc.slotPublication}; teams with a slot then pay {draft.includeCoach ? fees.withCoachLabel : fees.withoutCoachLabel} to confirm.
            </p>
            <div className="mt-6 inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#0D0F1A] border border-slate-700">
              <span className="text-xl sm:text-2xl font-mono font-bold text-[#F5A623] tracking-wider">{doneId}</span>
              <button type="button" aria-label="Copy team ID" className="p-2 text-slate-400 hover:text-[#F5A623]" onClick={() => { navigator.clipboard?.writeText(doneId); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
                <Copy size={16} />
              </button>
            </div>
            {copied && <p className="mt-2 text-xs text-[#10B981]">Copied</p>}
            <p className="mt-3 text-xs text-slate-500">Save this Team ID — you will need it later.</p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
              <Link href={`/dashboard?teamId=${doneId}`} className="btn-lux px-7 py-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">Team Dashboard →</Link>
              <Link href={iupc?.showTeams ? '/iupc#teams' : '/iupc'} className="btn-ghost px-7 py-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">
                {iupc?.showTeams ? 'Registered Teams' : 'IUPC Details'}
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* ── Stepper ── */}
            <nav ref={stepperRef} aria-label="Form progress" className="mb-6">
              <div className="flex items-center justify-between gap-1">
                {STEPS.map((s, i) => {
                  const done = i < step;
                  const current = i === step;
                  const reachable = i <= maxReached;
                  return (
                    <div key={s.label} className="flex-1 flex items-center">
                      <button
                        type="button"
                        disabled={!reachable || submitting}
                        onClick={() => go(i)}
                        aria-current={current ? 'step' : undefined}
                        aria-label={`Step ${i + 1}: ${s.label}`}
                        className={`relative shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                          current ? 'btn-lux scale-110' : done ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/40' : 'border border-slate-700 text-slate-500'
                        } ${reachable && !current ? 'hover:border-[#F5A623]' : ''}`}
                      >
                        {done ? <Check size={15} /> : i + 1}
                      </button>
                      {i < STEPS.length - 1 && <span className={`flex-1 h-px mx-1 ${i < step ? 'bg-[#10B981]/50' : 'bg-slate-800'}`} />}
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-center text-xs font-mono text-slate-400">
                Step {step + 1} of 6 · <span className="text-[#F5A623]">{STEPS[step].label}</span>
                <span className="text-slate-600"> · draft saved automatically</span>
              </p>
            </nav>

            <form ref={formRef} key={step} onSubmit={onNext} className="lux-card rounded-[28px] p-6 sm:p-9" noValidate={false}>
              {/* Honeypot (hidden from people) */}
              <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />

              {/* 1 — Guidelines */}
              {step === 0 && (
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white font-display mb-1">Registration Guidelines</h2>
                  <p className="text-sm text-slate-400 mb-6">Please read before you continue.</p>
                  <ol className="space-y-3">
                    {content.iupc.guidelines.map((g, i) => (
                      <li key={i} className="flex gap-3 text-sm text-slate-300 leading-relaxed">
                        <span className="shrink-0 w-6 h-6 rounded-full bg-[#F5A623]/12 text-[#F5A623] text-[11px] font-mono font-bold flex items-center justify-center">{i + 1}</span>
                        {g}
                      </li>
                    ))}
                  </ol>
                  <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="lux-spec"><dt>Team</dt><dd>3 + coach (opt.)</dd></div>
                    <div className="lux-spec"><dt>Fee (no coach)</dt><dd className="font-mono">{fees.withoutCoachLabel}</dd></div>
                    <div className="lux-spec"><dt>Fee (with coach)</dt><dd className="font-mono">{fees.withCoachLabel}</dd></div>
                    <div className="lux-spec"><dt>Prize Pool</dt><dd className="font-mono">{iupc?.prizePool}</dd></div>
                  </dl>
                  <label className="mt-7 flex items-start gap-3 cursor-pointer p-4 rounded-2xl border border-white/[0.07] bg-white/[0.02]">
                    <input type="checkbox" required checked={draft.agreed} onChange={(e) => setDraft((d) => ({ ...d, agreed: e.target.checked }))} className="mt-0.5 w-4 h-4 accent-[#F5A623]" />
                    <span className="text-sm text-slate-300">I have read the guidelines and confirm that the information I submit will be accurate.</span>
                  </label>
                </div>
              )}

              {/* 2 — University & Team */}
              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="text-xl sm:text-2xl font-black text-white font-display">University &amp; Team</h2>
                  <Field id="uni" label="University Name *">
                    <UniversityInput id="uni" required maxLength={160} value={draft.university} onChange={(v) => setDraft((d) => ({ ...d, university: v }))} className={inputCls} />
                  </Field>
                  <Field id="team" label="Team Name *" hint="Shown publicly in the registered team list.">
                    <input id="team" required maxLength={60} value={draft.teamName} onChange={(e) => setDraft((d) => ({ ...d, teamName: e.target.value }))} placeholder="e.g. LU_Null_Pointers" className={inputCls} />
                  </Field>
                </div>
              )}

              {/* 3 — Coach */}
              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="text-xl sm:text-2xl font-black text-white font-display">Coach Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Coach option">
                    {[
                      { value: true, title: 'With Coach', fee: fees.withCoachLabel, Icon: UserPlus },
                      { value: false, title: 'Without Coach', fee: fees.withoutCoachLabel, Icon: UserX },
                    ].map((o) => {
                      const sel = draft.includeCoach === o.value;
                      return (
                        <button
                          key={o.title}
                          type="button"
                          role="radio"
                          aria-checked={sel}
                          onClick={() => setDraft((d) => ({ ...d, includeCoach: o.value }))}
                          className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${sel ? 'border-[#F5A623] bg-[#F5A623]/[0.08]' : 'border-slate-700 hover:border-[#F5A623]/50'}`}
                        >
                          <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${sel ? 'bg-[#F5A623] text-[#0D0F1A]' : 'bg-slate-800 text-slate-400'}`}><o.Icon size={18} /></span>
                          <span className="flex-1 text-sm font-bold text-white">{o.title}</span>
                          <span className="font-mono font-black text-sm text-[#F5A623]">{o.fee}</span>
                        </button>
                      );
                    })}
                  </div>
                  {draft.includeCoach ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field id="cname" label="Coach Name *">
                        <input id="cname" required maxLength={100} value={draft.coach.name} onChange={(e) => setDraft((d) => ({ ...d, coach: { ...d.coach, name: e.target.value } }))} placeholder="e.g. Md. Ashraful Islam" className={inputCls} />
                      </Field>
                      <Field id="cdes" label="Designation *">
                        <input id="cdes" required maxLength={120} value={draft.coach.designation} onChange={(e) => setDraft((d) => ({ ...d, coach: { ...d.coach, designation: e.target.value } }))} placeholder="e.g. Assistant Professor, Dept. of CSE" className={inputCls} />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field id="cprof" label="Coach Profile (optional)" hint="LinkedIn or university faculty profile link.">
                          <input id="cprof" type="url" maxLength={300} value={draft.coach.profile} onChange={(e) => setDraft((d) => ({ ...d, coach: { ...d.coach, profile: e.target.value } }))} placeholder="https://" className={inputCls} />
                        </Field>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">No coach — your team will pay {fees.withoutCoachLabel} after shortlisting.</p>
                  )}
                </div>
              )}

              {/* 4–6 — Members */}
              {step >= 3 && (() => {
                const i = step - 3;
                const m = draft.members[i];
                return (
                  <div className="space-y-5">
                    <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                      Team Member {i + 1}{i === 0 && <span className="ml-2 align-middle text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded-full bg-[#F5A623]/15 text-[#F5A623]">Team Leader</span>}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <Field id={`n${i}`} label="Full Name *">
                          <input id={`n${i}`} required maxLength={100} autoComplete="name" value={m.name} onChange={(e) => setMember(i, 'name', e.target.value)} className={inputCls} />
                        </Field>
                      </div>
                      <Field id={`w${i}`} label="WhatsApp Number *">
                        <input id={`w${i}`} type="tel" required inputMode="tel" autoComplete="tel" value={m.whatsapp} onChange={(e) => setMember(i, 'whatsapp', e.target.value)} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
                      </Field>
                      <Field id={`e${i}`} label="Email *">
                        <input id={`e${i}`} type="email" required maxLength={120} autoComplete="email" value={m.email} onChange={(e) => setMember(i, 'email', e.target.value)} className={inputCls} />
                      </Field>
                      <Field id={`t${i}`} label="T-shirt Size *">
                        <select id={`t${i}`} required value={m.tshirt} onChange={(e) => setMember(i, 'tshirt', e.target.value)} className={inputCls}>
                          <option value="" disabled>Select size</option>
                          {TSHIRT_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </Field>
                      <Field id={`c${i}`} label="Codeforces Handle *">
                        <input id={`c${i}`} required maxLength={24} autoCapitalize="none" spellCheck={false} value={m.cf} onChange={(e) => setMember(i, 'cf', e.target.value)} placeholder="e.g. tourist" className={`${inputCls} font-mono`} />
                      </Field>
                    </div>
                  </div>
                );
              })()}

              {error && (
                <div role="alert" className="mt-6 flex items-start gap-2 p-3 rounded-xl border border-[#E8431A]/40 bg-[#E8431A]/10 text-sm text-[#FCA5A5]">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
                </div>
              )}

              {/* Nav buttons */}
              <div className="mt-8 flex items-center justify-between gap-3">
                <button type="button" onClick={() => go(step - 1)} disabled={step === 0 || submitting} className="btn-ghost inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider disabled:opacity-30">
                  <ArrowLeft size={14} /> Back
                </button>
                <button type="submit" disabled={submitting} className="btn-lux inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider disabled:opacity-60">
                  {submitting ? <><Loader2 size={14} className="animate-spin" /> Submitting…</> : step === 5 ? <>Submit Pre-Registration <Check size={14} /></> : <>Next <ArrowRight size={14} /></>}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
