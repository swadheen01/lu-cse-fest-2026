'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function SplashScreen() {
  const [mounted, setMounted] = useState(false);
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [statusText, setStatusText] = useState('Initializing festival portal...');

  useEffect(() => {
    try {
      if (sessionStorage.getItem('lu-splash-seen')) {
        setHidden(true);
        return;
      }
    } catch {}

    setMounted(true);

    const timer1 = setTimeout(() => {
      setStatusText('Connecting to Leading University, Sylhet...');
    }, 700);

    const timer2 = setTimeout(() => {
      setStatusText('Welcome to LU CSE FEST 2027');
    }, 1400);

    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 2200);

    const hideTimer = setTimeout(() => {
      setHidden(true);
      try {
        sessionStorage.setItem('lu-splash-seen', 'true');
      } catch {}
    }, 2900);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const handleDismiss = () => {
    setFading(true);
    try {
      sessionStorage.setItem('lu-splash-seen', 'true');
    } catch {}
    setTimeout(() => setHidden(true), 500);
  };

  if (!mounted || hidden) return null;

  return (
    <div
      role="dialog"
      data-preserve-color="true"
      aria-label="Welcome to LU CSE FEST 2027"
      aria-modal="true"
      onClick={handleDismiss}
      className={`splash-screen fixed inset-0 z-[100] flex flex-col items-center justify-center px-4 select-none cursor-pointer overflow-hidden transition-all duration-700 ease-out ${
        fading
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 40%, #111827 0%, #070913 80%)',
      }}
    >
      {/* ── Ambient Twilight Lighting Blobs ── */}
      <div
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-35 blur-[160px] animate-pulse"
        style={{
          background: 'radial-gradient(circle, #F5A623 0%, #1E4BAE 60%, transparent 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute bottom-10 right-1/4 w-[400px] h-[400px] rounded-full opacity-20 blur-[140px]"
        style={{ background: '#38BDF8' }}
      />

      {/* ── Skip Button (Top Right) ── */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDismiss();
        }}
        className="absolute top-6 right-6 z-20 px-4 py-2 rounded-full border border-slate-700/80 bg-[#161D2E]/80 backdrop-blur-md text-xs font-mono font-medium text-slate-300 hover:text-white hover:border-[#F5A623] transition-all flex items-center gap-1.5"
      >
        <span>Skip Intro</span>
        <ArrowRight size={12} />
      </button>

      {/* ── Center Content ── */}
      <div className="relative z-10 max-w-lg w-full flex flex-col items-center text-center">
        {/* University Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#F5A623]/30 bg-[#161D2E]/90 backdrop-blur-md mb-8 shadow-[0_0_25px_rgba(245,166,35,0.18)]">
          <span className="w-2 h-2 rounded-full bg-[#F5A623] animate-ping" />
          <span className="text-xs sm:text-sm font-mono font-bold tracking-wider text-slate-200 uppercase">
            Leading University, Sylhet
          </span>
        </div>

        {/* Department Name */}
        <p className="text-xs uppercase tracking-widest text-[#38BDF8] font-mono font-semibold mb-6">
          Department of Computer Science & Engineering
        </p>

        {/* ── Brand Logo Floating Freely with Multilayer Glow (No Square Box) ── */}
        <div className="relative mb-8 group flex items-center justify-center">
          <div className="absolute -inset-10 rounded-full bg-gradient-to-r from-[#F5A623]/40 via-[#38BDF8]/30 to-[#E8431A]/40 blur-3xl opacity-80 animate-pulse" />
          <div className="relative w-56 h-36 sm:w-72 sm:h-44 flex items-center justify-center transform transition-transform duration-500 hover:scale-105">
            <Image
              src="/logo-dark.png"
              alt="Leading University CSE Fest Official Logo"
              width={280}
              height={180}
              priority
              className="object-contain w-full h-full filter drop-shadow-[0_12px_30px_rgba(245,166,35,0.4)]"
            />
          </div>
        </div>

        {/* Fest Title */}
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-none mb-3 font-display">
          LU <span className="text-[#F5A623] text-glow-gold">CSE FEST</span>{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5A623] via-[#E8431A] to-[#38BDF8]">
            2027
          </span>
        </h1>

        <p className="text-sm sm:text-base font-mono text-slate-300 italic mb-8">
          &ldquo;Where Sylhet Codes.&rdquo;
        </p>

        {/* ── High-Tech Animated Loading Strip ── */}
        <div className="w-64 sm:w-80 space-y-2">
          <div className="relative w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden border border-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F5A623] via-[#E8431A] to-[#38BDF8] animate-[splash-progress_2.2s_ease-out_forwards] shadow-[0_0_12px_#F5A623]"
              style={{ width: '100%' }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Sparkles size={11} className="text-[#F5A623] animate-spin" />
              {statusText}
            </span>
            <span className="text-[#F5A623] font-bold">LUCC</span>
          </div>
        </div>

        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-8 opacity-75">
          Tap anywhere or press Skip to enter
        </p>
      </div>
    </div>
  );
}
