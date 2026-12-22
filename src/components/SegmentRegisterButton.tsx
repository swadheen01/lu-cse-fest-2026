import Link from '@/components/AppLink';
import { ArrowRight, Clock, Lock, MapPin } from 'lucide-react';
import { registerHref, type Segment } from '@/lib/data';
import { IupcRegisterCta } from './IupcRegistrationButtons';

interface Props {
  segment: Segment;
  className?: string;
  label?: string;
}

/** Register CTA that reflects the segment's registration mode/status. */
export default function SegmentRegisterButton({ segment, className = '', label }: Props) {
  const base = `inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap ${className}`;
  const muted = `${base} border border-dashed border-slate-700 text-slate-400 cursor-default`;

  if (segment.registrationMode === 'none' || segment.registrationStatus === 'upcoming') {
    return (
      <span className={muted} aria-disabled="true">
        <Clock size={14} /> Coming Soon
      </span>
    );
  }
  // IUPC has two phases: show Pre-Register / Final Registration like the /iupc page
  if (segment.slug === 'iupc' && segment.registrationMode === 'online') return <IupcRegisterCta className={className} />;
  if (segment.registrationMode === 'onsite') {
    return (
      <Link href={registerHref(segment)} className={`${base} btn-ghost`}>
        <MapPin size={14} /> On-site Registration
      </Link>
    );
  }
  if (segment.registrationStatus === 'closed') {
    return (
      <span className={muted} aria-disabled="true">
        <Lock size={14} /> Registration Closed
      </span>
    );
  }
  return (
    <Link href={registerHref(segment)} className={`${base} btn-lux`}>
      {label ?? (segment.slug === 'iupc' ? 'Pre-Register' : 'Register')} <ArrowRight size={14} className="stroke-[2.5]" />
    </Link>
  );
}
