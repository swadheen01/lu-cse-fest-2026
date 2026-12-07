'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

/**
 * Logo-only splash. Shown on every full load of the homepage (open / refresh),
 * not on in-app navigation — the layout mounts this once per page load.
 * Click or press any key to skip.
 */
export default function SplashScreen() {
  // Decided from the URL on the server render too, so the overlay is in the first paint
  // (no flash of the page underneath). In-app navigation never re-mounts this component.
  const pathname = usePathname();
  const [phase, setPhase] = useState<'off' | 'in' | 'out'>(pathname === '/' ? 'in' : 'off');

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== 'in') return;
    // The bar fill and the fade-out both run in CSS from first paint (see .splash-screen),
    // so they stay smooth however long hydration takes. Here we only unmount once faded.
    const el = ref.current;
    const done = () => setPhase('off');
    if (el && Number(getComputedStyle(el).opacity) < 0.05) { done(); return; }
    const onEnd = (e: AnimationEvent) => { if (e.target === el && e.animationName === 'splash-failsafe') done(); };
    el?.addEventListener('animationend', onEnd);
    const skip = () => setPhase('out');
    window.addEventListener('keydown', skip);
    return () => { el?.removeEventListener('animationend', onEnd); window.removeEventListener('keydown', skip); };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'out') return;
    const t = setTimeout(() => setPhase('off'), 600);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === 'off') return null;

  return (
    <div
      ref={ref}
      role="presentation"
      aria-hidden="true"
      data-preserve-color="true"
      onClick={() => setPhase('out')}
      className={`splash-screen fixed inset-0 z-[100] flex items-center justify-center px-6 cursor-pointer transition-all duration-500 ease-out ${
        phase === 'out' ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{ background: 'radial-gradient(circle at 50% 45%, #121A33 0%, #070913 75%)' }}
    >
      <div className="relative flex flex-col items-center">
        <div className="absolute -inset-10 rounded-full bg-gradient-to-r from-[#F5A623]/25 via-[#38BDF8]/15 to-[#E8431A]/25 blur-3xl" />
        {/* Kept well below the PNG's native 950px width so it stays sharp on high-DPI screens */}
        <Image
          src="/logo-dark.png"
          alt=""
          width={280}
          height={183}
          priority
          className="splash-logo relative w-[min(56vw,280px)] h-auto object-contain drop-shadow-[0_10px_28px_rgba(245,166,35,0.3)]"
        />
        <div className="relative mt-7 h-[3px] w-[min(40vw,160px)] rounded-full bg-white/10 overflow-hidden">
          <div className="splash-bar relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#F5A623] via-[#E8431A] to-[#38BDF8]">
            <span className="splash-glint" />
          </div>
        </div>
      </div>
    </div>
  );
}
