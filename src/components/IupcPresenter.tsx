'use client';

import PartnerLogo from './PartnerLogo';
import { useContent } from './ContentProvider';

/**
 * "<logo> Presents" line for every IUPC spot (IUPC hub, homepage card, register
 * hub card, pre-registration form, sponsors). The presenter is `iupc.poweredBy`
 * (default "Phitron"; Admin → Site Content → Fest & IUPC → Presented by).
 * Empty = nothing is shown.
 */
const SIZES = {
  sm: { logo: 16, text: 'text-[9px] tracking-[0.22em]', gap: 'gap-1.5' },
  md: { logo: 22, text: 'text-[10px] tracking-[0.25em]', gap: 'gap-2' },
  lg: { logo: 30, text: 'text-[11px] tracking-[0.3em]', gap: 'gap-2.5' },
} as const;

export default function IupcPresenter({ size = 'md', className = '' }: { size?: keyof typeof SIZES; className?: string }) {
  const name = useContent().iupc.poweredBy.trim();
  if (!name) return null;
  const s = SIZES[size];
  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      <PartnerLogo name={name} height={s.logo} textClassName="font-black text-white font-display" />
      <span className={`font-mono font-bold uppercase text-slate-400 ${s.text}`}>Presents</span>
    </span>
  );
}
