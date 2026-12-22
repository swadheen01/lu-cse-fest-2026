'use client';

import Link from '@/components/AppLink';
import { ArrowRight, Lock, ClipboardList, CreditCard } from 'lucide-react';
import { iupcFees } from '@/lib/data';
import { useContent } from './ContentProvider';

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

/**
 * Two-phase IUPC CTAs: Pre-Registration (free) and Registration (paid, shortlisted teams).
 * The active phase and fees are edited in Admin → Site Content → Fest & IUPC.
 */
export default function IupcRegistrationButtons({ align = 'start' }: { align?: 'start' | 'center' }) {
  const content = useContent();
  const fees = iupcFees(content);
  const center = align === 'center';

  return (
    <div className={`flex flex-col gap-2.5 pt-2 ${center ? 'items-center' : ''}`}>
      <div className={`flex flex-wrap gap-3 w-full max-w-xl ${center ? 'justify-center' : ''}`}>
        {content.iupc.activePhase === 'prereg' ? (
          <ActiveButton href="/register/iupc" phase="Phase 1 · Open Now" label="Pre-Register" Icon={ClipboardList} />
        ) : (
          <LockedButton phase="Phase 1 · Closed" label="Pre-Register" />
        )}
        {content.iupc.activePhase === 'registration' ? (
          <ActiveButton href="/iupc" phase="Phase 2 · Open Now" label="Final Registration" Icon={CreditCard} />
        ) : (
          <LockedButton
            phase={`Phase 2 · Opens ${content.timeline.find((t) => /final registration opens/i.test(t.title))?.date ?? content.iupc.slotPublication}`}
            label="Final Registration"
          />
        )}
      </div>
      <p className={`text-[11px] font-mono text-slate-500 ${center ? 'text-center' : ''}`}>
        Free pre-registration · Teams with a slot pay {fees.withoutCoachLabel} (no coach) or {fees.withCoachLabel} (with coach)
      </p>
    </div>
  );
}
