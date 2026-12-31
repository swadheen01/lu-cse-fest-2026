'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/AppLink';
import { AlertCircle, Building2, Check, CheckCircle2, CreditCard, DownloadCloud, GraduationCap, Loader2, Lock, User, Users } from 'lucide-react';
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

interface Member {
  name: string;
  whatsapp: string;
  email: string;
  tshirt: string;
  cf: string;
}
interface Draft {
  university: string;
  teamName: string;
  /** The team's name as it wants it now (starts as the listed name; editable). */
  newName: string;
  withCoach: boolean | null;
  coach: { name: string; designation: string; email: string; whatsapp: string };
  members: [Member, Member, Member];
  /** bKash number given to this team (from "Load my team details"), and for which team. */
  payTo: string;
  payFor: string;
  sender: string;
  trxId: string;
  agreed: boolean;
}

const DRAFT_KEY = 'lu-iupc-final-draft-v2';
const TSHIRT_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];
const emptyMember = (): Member => ({ name: '', whatsapp: '', email: '', tshirt: '', cf: '' });
const emptyDraft = (): Draft => ({
  university: '',
  teamName: '',
  newName: '',
  withCoach: null,
  coach: { name: '', designation: '', email: '', whatsapp: '' },
  members: [emptyMember(), emptyMember(), emptyMember()],
  payTo: '',
  payFor: '',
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
      const members = (Array.isArray(d.members) ? d.members : []).slice(0, 3).map((m) => ({ ...emptyMember(), ...m }));
      while (members.length < 3) members.push(emptyMember());
      return { ...base, ...d, coach: { ...base.coach, ...d.coach }, members: members as Draft['members'], trxId: '', agreed: false };
    }
  } catch {
    /* ignore */
  }
  return emptyDraft();
}

/**
 * A draft saved before the selected list was ON can hold a typed team name that is not on the list.
 * The dropdown cannot show it (it looks as if a listed team is picked) and the server refuses it, so clear it.
 */
function fitToList(d: Draft, sel: { published: boolean; rows: { team: string; university: string }[] }): Draft {
  if (!sel.published || !sel.rows.length) return d;
  const uniOk = sel.rows.some((r) => r.university === d.university);
  const teamOk = sel.rows.some((r) => r.university === d.university && r.team === d.teamName);
  if (uniOk && (teamOk || !d.teamName)) return d;
  return { ...d, university: uniOk ? d.university : '', teamName: '', newName: '', payTo: '', payFor: '' };
}

const cleanPhone = (v: string) => v.replace(/[\s()-]/g, '');
const teamKey = (team: string, uni: string) => `${team.trim().toLowerCase()}|${uni.trim().toLowerCase()}`;
const isBdMobile = (v: string) => /^(\+?88)?01[3-9]\d{8}$/.test(cleanPhone(v));
const isTrxId = (v: string) => /^[A-Za-z0-9]{6,20}$/.test(v.trim());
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
  const [draft, setDraft] = useState<Draft>(() => fitToList(loadDraft(), content.iupc.selected));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lookup, setLookup] = useState<{ state: 'idle' | 'busy' | 'ok' | 'miss'; msg: string }>({ state: 'idle', msg: '' });
  const [payFull, setPayFull] = useState(false);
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
  // Each team pays to its own bKash number (one number per 10 teams), given when it loads its pre-registration
  const payTo = draft.payTo && draft.payFor === teamKey(draft.teamName, draft.university) ? draft.payTo : '';
  const fee = draft.withCoach === null ? null : draft.withCoach ? content.iupc.feeWithCoach : content.iupc.feeWithoutCoach;
  // Published selected list → pick university, then team from it (names then match the list exactly)
  const selected = content.iupc.selected.published ? content.iupc.selected.rows : [];
  const selUnis = [...new Set(selected.map((r) => r.university))];
  const selTeams = selected.filter((r) => r.university === draft.university).map((r) => r.team);
  const slotUnis = selected.length ? selUnis : content.iupc.slots.published ? content.iupc.slots.rows.filter((r) => r.slots > 0).map((r) => r.university) : [];
  const set = (fn: (d: Draft) => Draft) => setDraft(fn);

  const setMember = (i: number, k: keyof Member, v: string) =>
    set((d) => {
      const members = [...d.members] as Draft['members'];
      members[i] = { ...members[i], [k]: v };
      return { ...d, members };
    });

  /** Fill the form from the team's pre-registration (everything stays editable). */
  const loadPrereg = async () => {
    const leaderEmail = draft.members[0].email.trim();
    if (!draft.university.trim() || !draft.teamName.trim() || !leaderEmail) {
      setLookup({ state: 'miss', msg: 'Enter university, team name and team leader email first.' });
      return;
    }
    setLookup({ state: 'busy', msg: '' });
    try {
      const res = await fetch('/api/iupc/prereg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ team: draft.teamName, university: draft.university, email: leaderEmail }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        found?: boolean; team?: Record<string, string>; error?: string; bkash?: string; bkashFull?: boolean;
        partial?: boolean; source?: 'prereg' | 'list' | 'both' | 'none';
      };
      if (!res.ok || (!data.found && !data.bkash)) {
        setLookup({ state: 'miss', msg: data.error ?? 'Could not find your pre-registration. Check team name, university and team leader email.' });
        return;
      }
      const t = data.team ?? {};
      const g = (k: string) => (t[k] ?? '').trim();
      setPayFull(!!data.bkashFull);
      set((d) => ({
        ...d,
        payTo: (data.bkash ?? '').trim(),
        payFor: teamKey(d.teamName, d.university),
        coach: {
          name: g('Coach Name') || d.coach.name,
          designation: g('Coach Designation') || d.coach.designation,
          email: g('Coach Email') || d.coach.email,
          whatsapp: g('Coach WhatsApp') || d.coach.whatsapp,
        },
        members: [0, 1, 2].map((i) => {
          const n = i + 1;
          const m = d.members[i];
          return {
            name: g(`Member ${n} Name`) || m.name,
            whatsapp: g(`Member ${n} WhatsApp`) || m.whatsapp,
            email: g(`Member ${n} Email`) || m.email,
            tshirt: TSHIRT_SIZES.includes(g(`Member ${n} T-shirt`).toUpperCase()) ? g(`Member ${n} T-shirt`).toUpperCase() : m.tshirt,
            cf: g(`Member ${n} Codeforces`) || m.cf,
          };
        }) as Draft['members'],
      }));
      if (!data.found) {
        setLookup({ state: 'ok', msg: 'Your team is on the selected list, but we have no saved details for it. Fill in every field below.' });
        return;
      }
      if (data.partial) {
        setLookup({ state: 'ok', msg: 'Names loaded from your confirmed team list. Emails and phone numbers are not shown for privacy: enter them below, and check every field.' });
        return;
      }
      setLookup({ state: 'ok', msg: data.source === 'list' ? 'Team details loaded from your confirmed team list. Check every field below and edit anything that changed.' : 'Team details loaded. Check every field below and edit anything that changed.' });
    } catch {
      setLookup({ state: 'miss', msg: 'Network error. Please try again.' });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); // native `required` checks have already passed
    setError(null);
    if (selected.length && !selTeams.includes(draft.teamName)) return setError('Choose your university and team from the lists in step 1. To use a new team name, type it in "Team Name (edit if needed)".');
    if (!payTo) return setError('Press "Load my team details" in step 1 to get your bKash number first.');
    if (draft.withCoach === null) return setError('Choose whether your team comes with a coach.');
    if (draft.withCoach && !isBdMobile(draft.coach.whatsapp)) return setError('Enter a valid WhatsApp number for the coach (e.g. 01712345678).');
    for (let i = 0; i < 3; i++) {
      const m = draft.members[i];
      if (!isBdMobile(m.whatsapp)) return setError(`Member ${i + 1}: enter a valid WhatsApp number (e.g. 01712345678).`);
      if (!isCfHandle(m.cf)) return setError(`Member ${i + 1}: Codeforces handle should be 3–24 letters, digits, _ . or -`);
    }
    if (!isBdMobile(draft.sender)) return setError('Enter the bKash number you paid from (e.g. 01712345678).');
    if (!isTrxId(draft.trxId)) return setError('Transaction ID should be 6–20 letters and digits, exactly as in the payment SMS.');

    setSubmitting(true);
    const amount = formatBDT(fee ?? 0);
    const record = {
      slug: 'iupc',
      phase: 'final',
      segment: iupc?.title ?? 'IUPC',
      teamName: draft.teamName.trim(),
      // A changed name is saved in its own column; Team Name stays the listed name (payments and bKash match on it)
      newTeamName: selected.length && draft.newName.trim() !== draft.teamName.trim() ? draft.newName.trim() : '',
      university: draft.university.trim(),
      entryFee: amount,
    };
    const fields: Record<string, string> = {
      'Coach Attending': draft.withCoach ? 'Yes' : 'No',
      'Coach Name': draft.withCoach ? draft.coach.name.trim() : '',
      'Coach Designation': draft.withCoach ? draft.coach.designation.trim() : '',
      'Coach Email': draft.withCoach ? draft.coach.email.trim() : '',
      'Coach WhatsApp': draft.withCoach ? cleanPhone(draft.coach.whatsapp) : '',
    };
    draft.members.forEach((m, i) => {
      const n = i + 1;
      fields[`Member ${n} Name`] = m.name.trim();
      fields[`Member ${n} WhatsApp`] = cleanPhone(m.whatsapp);
      fields[`Member ${n} Email`] = m.email.trim();
      fields[`Member ${n} T-shirt`] = m.tshirt;
      fields[`Member ${n} Codeforces`] = m.cf.trim();
    });
    Object.assign(fields, {
      'Amount': amount,
      'Payment Method': 'bKash',
      'Paid To': payTo,
      'Sender Number': cleanPhone(draft.sender),
      'TrxID': draft.trxId.trim().toUpperCase(),
    });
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
              <strong className="text-white">{draft.teamName}</strong> from {draft.university}: we received your payment details. A confirmation email is on its way to the team leader ({draft.members[0].email}). The committee will verify the transaction and confirm your slot.
            </p>
            <div className="mt-8 flex justify-center">
              <Link href="/iupc" className="btn-lux px-7 py-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">IUPC Details</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="lux-card rounded-[28px] p-6 sm:p-9 space-y-7">
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
            <p className="text-sm text-slate-400">
              {selected.length ? (
                <>For selected teams. Pick your <strong className="text-slate-200">university and team</strong> from the list, then load your details and check them.</>
              ) : (
                <>For teams that got a slot. Use the <strong className="text-slate-200">same team name and university</strong> as in pre-registration, then load your details and check them.</>
              )}
              <span className="text-slate-600"> · Draft saved automatically</span>
            </p>

            <Section n={1} title="Find Your Team" Icon={Building2}>
              <Field id="uni" label="University Name *" hint={selected.length ? 'Universities with selected teams.' : slotUnis.length ? 'Universities that got a slot.' : undefined}>
                {slotUnis.length ? (
                  <select id="uni" required value={draft.university} onChange={(e) => set((d) => ({ ...d, university: e.target.value, teamName: selected.length ? '' : d.teamName, newName: selected.length ? '' : d.newName }))} className={inputCls}>
                    <option value="" disabled>Select your university</option>
                    {slotUnis.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                ) : (
                  <UniversityInput id="uni" required maxLength={160} value={draft.university} onChange={(v) => set((d) => ({ ...d, university: v }))} className={inputCls} />
                )}
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="team" label="Team Name *" hint={selected.length ? 'Selected teams of your university.' : 'As in pre-registration.'}>
                  {selected.length ? (
                    <select id="team" required value={draft.teamName} disabled={!draft.university} onChange={(e) => set((d) => ({ ...d, teamName: e.target.value, newName: e.target.value }))} className={`${inputCls} disabled:opacity-60`}>
                      <option value="" disabled>{draft.university ? 'Select your team' : 'Select university first'}</option>
                      {selTeams.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  ) : (
                    <input id="team" required maxLength={60} value={draft.teamName} onChange={(e) => set((d) => ({ ...d, teamName: e.target.value }))} placeholder="e.g. LU_Null_Pointers" className={inputCls} />
                  )}
                </Field>
                <Field id="lemail" label="Team Leader Email *" hint="Member 1's email from pre-registration (or any team email your university sent us).">
                  <input id="lemail" type="email" required maxLength={120} autoComplete="email" value={draft.members[0].email} onChange={(e) => setMember(0, 'email', e.target.value)} className={inputCls} />
                </Field>
              </div>
              {selected.length > 0 && draft.teamName && (
                <Field
                  id="newname"
                  label="Team Name (edit if needed)"
                  hint={
                    draft.newName.trim() && draft.newName.trim() !== draft.teamName
                      ? `Listed as “${draft.teamName}”. Your new name is sent to the organisers with this registration.`
                      : 'Your team name as on the selected list. Change it here only if your team uses a different name now.'
                  }
                >
                  <input id="newname" maxLength={60} value={draft.newName} onChange={(e) => set((d) => ({ ...d, newName: e.target.value }))} placeholder={draft.teamName} className={inputCls} />
                </Field>
              )}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button type="button" onClick={loadPrereg} disabled={lookup.state === 'busy'} className="btn-ghost inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider disabled:opacity-60">
                  {lookup.state === 'busy' ? <Loader2 size={14} className="animate-spin" /> : <DownloadCloud size={14} />} Load my team details
                </button>
                <span className="text-[11px] text-slate-500">Fills in coach and members from your pre-registration and your university&apos;s confirmed list. You can edit everything.</span>
              </div>
              {lookup.msg && (
                <p role="status" className={`text-xs ${lookup.state === 'ok' ? 'text-emerald-400' : 'text-[#F5A623]'}`}>{lookup.msg}</p>
              )}
            </Section>

            <Section n={2} title="Coach" Icon={GraduationCap}>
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
                  <Field id="cdes" label="Designation *">
                    <input id="cdes" required maxLength={120} value={draft.coach.designation} onChange={(e) => set((d) => ({ ...d, coach: { ...d.coach, designation: e.target.value } }))} className={inputCls} />
                  </Field>
                  <Field id="cemail" label="Coach Email *">
                    <input id="cemail" type="email" required maxLength={120} value={draft.coach.email} onChange={(e) => set((d) => ({ ...d, coach: { ...d.coach, email: e.target.value } }))} className={inputCls} />
                  </Field>
                  <Field id="cwa" label="Coach WhatsApp *">
                    <input id="cwa" type="tel" required inputMode="tel" value={draft.coach.whatsapp} onChange={(e) => set((d) => ({ ...d, coach: { ...d.coach, whatsapp: e.target.value } }))} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
                  </Field>
                </div>
              )}
            </Section>

            <Section n={3} title="Team Members" Icon={Users}>
              {draft.members.map((m, i) => (
                <div key={i} className="p-4 sm:p-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] space-y-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-white">
                    <User size={14} className="text-[#F5A623]" /> Member {i + 1}
                    {i === 0 && <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#F5A623]/15 text-[#F5A623]">Team Leader</span>}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <Field id={`n${i}`} label="Full Name *">
                        <input id={`n${i}`} required maxLength={100} value={m.name} onChange={(e) => setMember(i, 'name', e.target.value)} className={inputCls} />
                      </Field>
                    </div>
                    <Field id={`w${i}`} label="WhatsApp Number *">
                      <input id={`w${i}`} type="tel" required inputMode="tel" value={m.whatsapp} onChange={(e) => setMember(i, 'whatsapp', e.target.value)} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
                    </Field>
                    {i === 0 ? (
                      <Field id="e0" label="Email *" hint="Edit it in step 1 (Team Leader Email).">
                        <input id="e0" type="email" readOnly tabIndex={-1} value={m.email} className={`${inputCls} opacity-70`} />
                      </Field>
                    ) : (
                      <Field id={`e${i}`} label="Email *">
                        <input id={`e${i}`} type="email" required maxLength={120} value={m.email} onChange={(e) => setMember(i, 'email', e.target.value)} className={inputCls} />
                      </Field>
                    )}
                    <Field id={`t${i}`} label="T-shirt Size *">
                      <select id={`t${i}`} required value={m.tshirt} onChange={(e) => setMember(i, 'tshirt', e.target.value)} className={inputCls}>
                        <option value="" disabled>Select size</option>
                        {TSHIRT_SIZES.map((z) => <option key={z} value={z}>{z}</option>)}
                      </select>
                    </Field>
                    <Field id={`c${i}`} label="Codeforces Handle *">
                      <input id={`c${i}`} required maxLength={24} autoCapitalize="none" spellCheck={false} value={m.cf} onChange={(e) => setMember(i, 'cf', e.target.value)} className={`${inputCls} font-mono`} />
                    </Field>
                  </div>
                </div>
              ))}
            </Section>

            <Section n={4} title="Payment" Icon={CreditCard}>
              <div className="p-4 rounded-xl border border-[#E2136E]/35 bg-[#E2136E]/[0.07] text-sm text-slate-300 space-y-1.5">
                <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#F472B6]">bKash only · Send Money</p>
                {payTo ? (
                  <p>
                    Send Money <strong className="font-mono text-[#F5A623]">{fee === null ? '(choose coach option)' : formatBDT(fee)}</strong> to your team&apos;s bKash number{' '}
                    <strong className="font-mono text-lg text-white tracking-wider">{payTo}</strong> (bKash Personal), then enter the details below.
                  </p>
                ) : payFull ? (
                  <p className="text-[#F5A623]">All payment numbers are full right now. Please contact the organisers{content.fest.contactPhone ? ` (${content.fest.contactPhone})` : ''}.</p>
                ) : (
                  <p className="text-[#F5A623]">Your team&apos;s bKash number appears here after you press <strong>Load my team details</strong> in step 1.</p>
                )}
                <p className="text-[11px] text-slate-500">Each team has its own payment number — pay only to the number shown here. Keep the payment SMS until your slot is confirmed.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="sender" label="bKash Number You Paid From *">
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
