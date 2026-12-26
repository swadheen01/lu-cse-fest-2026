'use client';

import { useRef, useState } from 'react';
import { CreditCard, Minus, Plus, Shield, Users } from 'lucide-react';
import { submitRegistration } from '@/lib/registration';
import type { Segment } from '@/lib/data';
import { inputCls, labelCls } from './formStyles';

interface Player { name: string; ign: string; uid: string }
const emptyPlayer = (): Player => ({ name: '', ign: '', uid: '' });

/**
 * Free Fire squad registration (rulebook: squad name & logo, team leader + WhatsApp,
 * Sylhet Division origin / residence, 4 players + up to 2 substitutes with in-game name
 * and Free Fire UID, bKash Send Money + TrxID). No institution: eligibility is by residence.
 */
export default function FreeFireForm({ s, onDone }: { s: Segment; onDone: () => void }) {
  const players = Math.max(1, s.minMembers);
  const maxSubs = Math.max(0, s.maxMembers - players);

  const [squad, setSquad] = useState('');
  const [logo, setLogo] = useState('');
  const [leader, setLeader] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [residence, setResidence] = useState('');
  const [team, setTeam] = useState<Player[]>(() => Array.from({ length: players }, emptyPlayer));
  const [subs, setSubs] = useState<Player[]>([]);
  const [sender, setSender] = useState('');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  const needsPayment = !!s.paymentNumber && !/tba|free/i.test(s.entryFee);

  const edit = (list: 'team' | 'subs', i: number, k: keyof Player, v: string) =>
    (list === 'team' ? setTeam : setSubs)((rows) => rows.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const fields: Record<string, string> = {
      'Team Leader Name': leader.trim(),
      'Team Leader WhatsApp': whatsapp.trim(),
      'Sylhet Origin / Residence': residence.trim(),
      'Squad Logo Link': logo.trim(),
    };
    const put = (label: string, rows: Player[]) =>
      rows.forEach((p, i) => {
        fields[`${label} ${i + 1} Name`] = p.name.trim();
        fields[`${label} ${i + 1} In-game Name`] = p.ign.trim();
        fields[`${label} ${i + 1} Free Fire UID`] = p.uid.trim();
      });
    put('Player', team);
    put('Substitute', subs);
    if (needsPayment) {
      fields['Payment Method'] = 'bKash';
      fields['Sender Number'] = sender.trim();
      fields['Transaction ID'] = trxId.trim().toUpperCase();
    }
    const record = {
      segment: s.title,
      slug: s.slug,
      teamName: squad.trim(),
      university: '',
      entryFee: s.entryFee,
      payment: needsPayment ? { method: 'bKash', sender: sender.trim(), trxId: trxId.trim() } : undefined,
    };
    setSubmitting(true);
    const result = await submitRegistration(record, fields, honeypot.current?.value ?? '');
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onDone();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const playerFields = (list: 'team' | 'subs', p: Player, i: number) => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label htmlFor={`${list}n${i}`} className={labelCls}>Full Name *</label>
        <input id={`${list}n${i}`} required value={p.name} onChange={(e) => edit(list, i, 'name', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label htmlFor={`${list}g${i}`} className={labelCls}>In-game Name *</label>
        <input id={`${list}g${i}`} required value={p.ign} onChange={(e) => edit(list, i, 'ign', e.target.value)} className={inputCls} />
      </div>
      <div>
        <label htmlFor={`${list}u${i}`} className={labelCls}>Free Fire UID *</label>
        <input id={`${list}u${i}`} required inputMode="numeric" value={p.uid} onChange={(e) => edit(list, i, 'uid', e.target.value)} className={`${inputCls} font-mono`} />
      </div>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="lux-card rounded-[28px] p-6 sm:p-8" style={{ ['--lux-accent' as string]: s.accent }}>
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-white font-display mb-5">
          <Shield size={18} style={{ color: s.accent }} /> Squad Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ff-squad" className={labelCls}>Squad / Team Name *</label>
            <input id="ff-squad" required value={squad} onChange={(e) => setSquad(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ff-logo" className={labelCls}>Squad Logo Link</label>
            <input id="ff-logo" type="url" value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="https://drive.google.com/…" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ff-leader" className={labelCls}>Team Leader Full Name *</label>
            <input id="ff-leader" required value={leader} onChange={(e) => setLeader(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ff-wa" className={labelCls}>Team Leader WhatsApp Number *</label>
            <input id="ff-wa" type="tel" required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ff-res" className={labelCls}>Sylhet Division Origin / Current Residence *</label>
            <input id="ff-res" required value={residence} onChange={(e) => setResidence(e.target.value)} placeholder="Example: Sylhet Sadar, South Surma, Moulvibazar, etc." className={inputCls} />
            <p className="mt-1.5 text-[11px] text-slate-500">Open to players who are from Sylhet Division or living there.</p>
          </div>
        </div>
      </section>

      <section className="lux-card rounded-[28px] p-6 sm:p-8" style={{ ['--lux-accent' as string]: s.accent }}>
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-white font-display mb-5">
          <Users size={18} style={{ color: s.accent }} /> Players
        </h2>
        <div className="space-y-4">
          {team.map((p, i) => (
            <fieldset key={`t${i}`} className="rounded-2xl p-4 sm:p-5 border border-white/[0.06] bg-white/[0.015]">
              <legend className="px-2 text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: s.accent }}>Player {i + 1}</legend>
              {playerFields('team', p, i)}
            </fieldset>
          ))}
          {subs.map((p, i) => (
            <fieldset key={`s${i}`} className="rounded-2xl p-4 sm:p-5 border border-dashed border-white/[0.1] bg-white/[0.01]">
              <legend className="px-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">Substitute {i + 1}</legend>
              {playerFields('subs', p, i)}
            </fieldset>
          ))}
        </div>
        {maxSubs > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" disabled={subs.length >= maxSubs} onClick={() => setSubs((r) => [...r, emptyPlayer()])} className="btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold disabled:opacity-40">
              <Plus size={13} /> Add substitute
            </button>
            {subs.length > 0 && (
              <button type="button" onClick={() => setSubs((r) => r.slice(0, -1))} className="btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold">
                <Minus size={13} /> Remove
              </button>
            )}
            <span className="text-xs font-mono text-slate-500">Substitutes (optional): {subs.length} / {maxSubs}</span>
          </div>
        )}
      </section>

      {needsPayment && (
        <section className="lux-card rounded-[28px] p-6 sm:p-8" style={{ ['--lux-accent' as string]: '#F5A623' }}>
          <h2 className="flex items-center gap-2.5 text-lg font-bold text-white font-display mb-5">
            <CreditCard size={18} className="text-[#F5A623]" /> Payment · <span className="font-mono text-[#F5A623]">{s.entryFee}</span>
          </h2>
          <p className="mb-4 p-3 rounded-xl bg-[#F5A623]/[0.07] border border-[#F5A623]/25 text-xs font-mono text-slate-300">
            Send Money to <strong className="text-[#F5A623]">{s.paymentNumber}</strong> (bKash Personal), then enter the details below.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="ff-snd" className={labelCls}>bKash Sender Number *</label>
              <input id="ff-snd" type="tel" required value={sender} onChange={(e) => setSender(e.target.value)} placeholder="01XXXXXXXXX" className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label htmlFor="ff-trx" className={labelCls}>Transaction ID (TrxID) *</label>
              <input id="ff-trx" required value={trxId} onChange={(e) => setTrxId(e.target.value)} className={`${inputCls} font-mono uppercase`} />
            </div>
          </div>
        </section>
      )}

      <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
      {error && <p role="alert" className="p-3 rounded-xl border border-[#E8431A]/40 bg-[#E8431A]/10 text-sm text-[#FCA5A5]">{error}</p>}
      <button type="submit" disabled={submitting} className="btn-lux w-full py-4 rounded-2xl text-sm font-mono font-bold uppercase tracking-wider disabled:opacity-60">
        {submitting ? 'Submitting…' : 'Submit Registration →'}
      </button>
    </form>
  );
}
