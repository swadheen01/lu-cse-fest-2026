'use client';

import Link from '@/components/AppLink';
import { ArrowRight, Lock, ClipboardList, CreditCard } from 'lucide-react';
import { iupcFees } from '@/lib/data';
import { iupcState } from '@/lib/content/iupcDates';
import { useContent } from './ContentProvider';
import { showSoon } from './SegmentLock';

const CARD = 'relative flex-1 min-w-[220px] flex items-center gap-3 px-5 py-4 rounded-2xl font-mono text-left';

function ActiveButton({ href, phase, label, Icon }: { href: string; phase: string; label: string; Icon: typeof ClipboardList }) {
  return (
    <Link href={href} className={`${CARD} btn-lux group`}>
      <Icon size={20} className="shrink-0" />
      <span className="flex-1">
        <span className="block text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">{phase}</span>
        <span className="block text-sm font-black uppercase tracking-wider">{label}</span>
      </span>
      <ArrowRight size={16} className="stroke-[3] group-hover:translate-x-1 transition-transform" />
      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400" />
    </Link>
  );
}

function LockedButton({ phase, label }: { phase: string; label: string }) {
  return (
    <span className={`${CARD} border border-dashed border-slate-700 text-slate-500 cursor-default`} aria-disabled="true">
      <Lock size={18} className="shrink-0" />
      <span>
        <span className="block text-[10px] font-bold uppercase tracking-[0.2em]">{phase}</span>
        <span className="block text-sm font-bold uppercase tracking-wider">{label}</span>
      </span>
    </span>
  );
}

/** Popup text while final registration is not open yet. */
function finalSoon(opensOn: string) {
  showSoon({
    title: 'Final registration will start soon',
    sub: opensOn ? `Teams that got a slot can register here from ${opensOn}.` : 'Teams that got a slot can register here once it opens.',
  });
}

/** Clickable but not open yet: highlighted, opens "Final registration will start soon". */
function SoonButton({ phase, label, Icon, opensOn }: { phase: string; label: string; Icon: typeof ClipboardList; opensOn: string }) {
  return (
    <button type="button" onClick={() => finalSoon(opensOn)} className={`${CARD} btn-lux group`}>
      <Icon size={20} className="shrink-0" />
      <span className="flex-1">
        <span className="block text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">{phase}</span>
        <span className="block text-sm font-black uppercase tracking-wider">{label}</span>
      </span>
      <ArrowRight size={16} className="stroke-[3] group-hover:translate-x-1 transition-transform" />
      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#F5A623] animate-ping" />
      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#F5A623]" />
    </button>
  );
}

/**
 * Compact IUPC register button for segment cards (/register hub, /events/iupc):
 * Pre-Register while phase 1 is open, Final Registration otherwise (opens the
 * "will start soon" popup until phase 2 is open).
 */
export function IupcRegisterCta({ className = '' }: { className?: string }) {
  const content = useContent();
  const st = iupcState(content);
  const base = `inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap ${className}`;
  if (st.preOpen) return <Link href="/register/iupc" className={`${base} btn-lux`}>Pre-Register <ArrowRight size={14} className="stroke-[2.5]" /></Link>;
  if (st.finalOpen) return <Link href="/register/iupc/final" className={`${base} btn-lux`}>Final Registration <ArrowRight size={14} className="stroke-[2.5]" /></Link>;
  if (st.finalEnded) return <span className={`${base} border border-dashed border-slate-700 text-slate-400 cursor-default`} aria-disabled="true"><Lock size={14} /> Registration Closed</span>;
  return (
    <button type="button" onClick={() => finalSoon(st.finalOpensOn)} className={`${base} btn-lux`}>
      Final Registration <ArrowRight size={14} className="stroke-[2.5]" />
    </button>
  );
}

/**
 * Two-phase IUPC CTAs: Pre-Registration (free) and Registration (paid, shortlisted teams).
 * The active phase and fees are edited in Admin → Site Content → Fest & IUPC.
 */
export default function IupcRegistrationButtons({ align = 'start' }: { align?: 'start' | 'center' }) {
  const content = useContent();
  const fees = iupcFees(content);
  const center = align === 'center';
  // A phase is open only when Fest & IUPC → Active phase picks it AND the IUPC segment's registration is Open
  const st = iupcState(content);
  const { preOpen, finalOpen } = st;
  const phase2 = content.iupc.activePhase === 'registration';
  const opens = st.finalOpenRaw.replace(/,?\s*\d{4}$/, ''); // "Dec 25" (keeps the label on one line)
  return (
    <div className={`flex flex-col gap-2.5 pt-2 ${center ? 'items-center' : ''}`}>
      <div className={`flex flex-wrap gap-3 w-full max-w-xl ${center ? 'justify-center' : ''}`}>
        {/* Pre-registration is over once Phase 2 is active: only Final Registration is shown */}
        {preOpen ? (
          <ActiveButton href="/register/iupc" phase="Phase 1 · Open Now" label="Pre-Register" Icon={ClipboardList} />
        ) : !phase2 && (
          <LockedButton phase="Phase 1 · Closed" label="Pre-Register" />
        )}
        {finalOpen ? (
          <ActiveButton href="/register/iupc/final" phase="Phase 2 · Open Now" label="Final Registration" Icon={CreditCard} />
        ) : preOpen ? (
          <LockedButton phase={`Phase 2 · Opens ${opens}`} label="Final Registration" />
        ) : st.finalEnded ? (
          <LockedButton phase="Phase 2 · Closed" label="Final Registration" />
        ) : (
          <SoonButton phase={st.finalOpensOn ? `Phase 2 · Opens ${opens}` : 'Phase 2 · Starting soon'} label="Final Registration" Icon={CreditCard} opensOn={st.finalOpensOn} />
        )}
      </div>
      <p className={`text-[11px] font-mono text-slate-500 ${center ? 'text-center' : ''}`}>
        {phase2 ? 'Selected teams' : 'Free pre-registration · Teams with a slot'} pay {fees.withoutCoachLabel} (no coach) or {fees.withCoachLabel} (with coach)
      </p>
    </div>
  );
}
