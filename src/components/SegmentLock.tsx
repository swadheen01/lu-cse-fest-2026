'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from '@/components/AppLink';
import { Lock, X } from 'lucide-react';
import type { Segment } from '@/lib/data';

export const SOON_TEXT = 'Segment will be announced soon';

/**
 * Segments with `announced: false` (admin switch) are teased, not shown:
 * their content is blurred and clicking says "Segment will be announced soon".
 */

const SOON_EVENT = 'lu:segment-soon';
type SoonMessage = { title: string; sub: string };
const DEFAULT_SOON: SoonMessage = { title: SOON_TEXT, sub: 'Stay tuned — details will be revealed here.' };
/** Open the global "soon" dialog (works from menus that unmount on blur). Default: "Segment will be announced soon". */
export const showSoon = (msg?: Partial<SoonMessage>) =>
  window.dispatchEvent(new CustomEvent<SoonMessage>(SOON_EVENT, { detail: { ...DEFAULT_SOON, ...msg } }));

/** Single global host for the dialog — mounted once in layout.tsx. */
export function SoonHost() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<SoonMessage>(DEFAULT_SOON);
  useEffect(() => {
    const show = (e: Event) => { setMsg((e as CustomEvent<SoonMessage>).detail ?? DEFAULT_SOON); setOpen(true); };
    window.addEventListener(SOON_EVENT, show);
    return () => window.removeEventListener(SOON_EVENT, show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return <SoonDialog open={open} msg={msg} onClose={() => setOpen(false)} />;
}

/** Small modal shown when a locked segment is clicked. */
function SoonDialog({ open, msg, onClose }: { open: boolean; msg: SoonMessage; onClose: () => void }) {
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div className="soon-overlay" role="dialog" aria-modal="true" aria-label={msg.title} onClick={onClose}>
      <div className="soon-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="soon-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        <span className="soon-icon"><Lock size={22} /></span>
        <p className="soon-title">{msg.title}</p>
        <p className="soon-sub">{msg.sub}</p>
        <button type="button" onClick={onClose} className="btn-lux mt-5 px-6 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">Okay</button>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Link to a segment. Announced → normal <Link>. Locked → same markup with the
 * content blurred (`.seg-blur`) and a click that opens the "announced soon" dialog.
 */
export function SegmentLink({
  segment,
  href,
  className = '',
  style,
  children,
  overlay = false,
  onNavigate,
}: {
  segment: Pick<Segment, 'announced'>;
  href: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  /** Show a small "Announcing soon" badge over the blurred content (cards). */
  overlay?: boolean;
  /** Extra click handler for announced links (e.g. close a menu). */
  onNavigate?: () => void;
}) {
  if (segment.announced) {
    return <Link href={href} className={className} style={style} onClick={onNavigate}>{children}</Link>;
  }
  return (
    <button
      type="button"
      className={`${className} seg-locked text-left`}
      style={style}
      onClick={(e) => { e.preventDefault(); showSoon(); }}
      aria-label={SOON_TEXT}
    >
      <span className="seg-blur" aria-hidden="true">{children}</span>
      {overlay && (
        <span className="seg-soon-badge"><Lock size={12} /> Announcing soon</span>
      )}
    </button>
  );
}

/** Full-page notice for a locked segment's own pages (/events/<slug>, /register/<slug>). */
export function SegmentSoonPage() {
  return (
    <div className="relative min-h-screen pt-36 pb-24 px-4 flex items-start justify-center">
      <div className="lux-card max-w-lg w-full rounded-[28px] p-8 sm:p-10 text-center" style={{ ['--lux-accent' as string]: '#F5A623' }}>
        <span className="soon-icon mx-auto"><Lock size={24} /></span>
        <h1 className="mt-5 text-2xl sm:text-3xl font-black text-white font-display">{SOON_TEXT}</h1>
        <p className="mt-3 text-sm text-slate-400">Stay tuned — details will be revealed here.</p>
        <div className="mt-7 flex flex-wrap gap-3 justify-center">
          <Link href="/events" className="btn-lux px-6 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">All Events</Link>
          <Link href="/" className="btn-ghost px-6 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider">Home</Link>
        </div>
      </div>
    </div>
  );
}
