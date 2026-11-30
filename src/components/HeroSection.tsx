'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronDown, MapPin, Calendar, Flame } from 'lucide-react';
import { useContent } from './ContentProvider';

const TAGLINES = [
  'Code. Compete. Celebrate at LU CSE Fest.',
  'The Ultimate Battleground for Tech Minds.',
  'Empowering Innovation, Algorithms & Esports.',
];

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(target: number): TimeLeft {
  const diff = (Number.isFinite(target) ? target : 0) - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export default function HeroSection() {
  const { fest } = useContent();
  const target = new Date(fest.festDateISO).getTime();
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [displayed, setDisplayed] = useState('Code. Compete. Celebrate at LU CSE Fest.');
  const [typing, setTyping] = useState(true);

  // Initialize with realistic countdown for SSR, hydrated dynamically on client
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 119, hours: 14, minutes: 35, seconds: 20 });

  // Typewriter effect
  useEffect(() => {
    const current = TAGLINES[taglineIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (typing) {
      if (displayed.length < current.length) {
        timeout = setTimeout(() => {
          setDisplayed(current.slice(0, displayed.length + 1));
        }, 55);
      } else {
        timeout = setTimeout(() => setTyping(false), 2400);
      }
    } else {
      if (displayed.length > 0) {
        timeout = setTimeout(() => {
          setDisplayed(displayed.slice(0, -1));
        }, 30);
      } else {
        setTaglineIndex((i) => (i + 1) % TAGLINES.length);
        setTyping(true);
      }
    }

    return () => clearTimeout(timeout);
  }, [displayed, typing, taglineIndex]);

  // Real-time countdown timer
  useEffect(() => {
    setTimeLeft(getTimeLeft(target));
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(target));
    }, 1000);
    return () => clearInterval(interval);
  }, [target]);

  const countdownBlocks = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <section className="relative min-h-[96vh] flex flex-col items-center justify-center text-center px-4 pt-32 pb-24 overflow-hidden hero-gradient grid-pattern">
      {/* ── Atmospheric Ambient Surma Dusk Glows ── */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] sm:w-[1000px] h-[600px] rounded-full opacity-30 blur-[150px]"
        style={{
          background: 'radial-gradient(circle, #F5A623 0%, #1E4BAE 60%, transparent 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full opacity-20 blur-[140px]"
        style={{ background: '#38BDF8' }}
      />
      <div
        className="pointer-events-none absolute bottom-10 -left-32 w-[500px] h-[500px] rounded-full opacity-20 blur-[140px]"
        style={{ background: '#E8431A' }}
      />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center">
        {/* ── Institution & Tag Badge ── */}
        <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-[#F5A623]/35 bg-[#161D2E]/90 backdrop-blur-md mb-8 shadow-[0_0_25px_rgba(245,166,35,0.18)] hover:border-[#F5A623] transition-all">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F5A623] animate-ping" />
          <span className="text-xs sm:text-sm font-mono font-bold tracking-wider text-slate-200 uppercase">
            🎓 Leading University · Department of CSE · Sylhet
          </span>
        </div>

        {/* ── Brand Logo Floating Freely (No Square Border) ── */}
        <div className="relative mb-6 group flex items-center justify-center">
          <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-[#F5A623]/30 via-[#38BDF8]/20 to-[#E8431A]/30 blur-2xl opacity-60 group-hover:opacity-90 transition-opacity" />
          <div className="relative w-44 h-28 sm:w-56 sm:h-36 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <Image
              src="/logo-dark.png"
              alt="LU CSE FEST 2027 Logo"
              width={220}
              height={140}
              className="logo-dark-theme object-contain filter drop-shadow-[0_6px_20px_rgba(245,166,35,0.25)]"
              priority
            />
            <Image
              src="/logo-light.png"
              alt="LU CSE FEST 2027 Logo"
              width={220}
              height={140}
              className="logo-light-theme object-contain filter drop-shadow-[0_6px_20px_rgba(30,75,174,0.18)]"
              priority
            />
          </div>
        </div>

        {/* ── Main Fest Heading ── */}
        <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white tracking-tight leading-[1.05] mb-3 font-display">
          LU <span className="text-[#F5A623] text-glow-gold">CSE FEST</span>{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5A623] via-[#E8431A] to-[#38BDF8]">
            2027
          </span>
        </h1>

        {/* ── Organiser Credit ── */}
        <div className="flex flex-col items-center gap-1 mb-6">
          <p className="text-xs sm:text-sm font-mono tracking-widest uppercase text-slate-400">
            Organised by
          </p>
          <p className="text-sm sm:text-base font-semibold text-[#38BDF8] tracking-wide">
            Leading University Computer Club
            <span className="text-slate-500 font-normal"> (LUCC)</span>
          </p>
        </div>

        {/* ── Typewriter Tagline ── */}
        <div className="h-12 flex items-center justify-center mb-8">
          <p className="text-xl sm:text-3xl font-mono text-[#38BDF8] font-semibold tracking-wide">
            {displayed}
            <span className="inline-block w-2.5 h-6 ml-1.5 bg-[#F5A623] animate-pulse align-middle" />
          </p>
        </div>

        {/* ── Event Details Strip ── */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm font-mono text-slate-300 mb-12">
          <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#161D2E]/90 border border-slate-700/80 shadow-sm">
            <Calendar size={16} className="text-[#F5A623]" /> {fest.datesLabel}
          </span>
          <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#161D2E]/90 border border-slate-700/80 shadow-sm">
            <MapPin size={16} className="text-[#38BDF8]" /> Ragib Nagar, South Surma, Sylhet
          </span>
          <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#161D2E]/90 border border-slate-700/80 shadow-sm">
            <Flame size={16} className="text-[#E8431A]" /> Flagship IUPC
          </span>
        </div>

        {/* ── Chronometer Countdown Timer ── */}
        <div className="grid grid-cols-4 gap-3 sm:gap-6 max-w-2xl w-full mb-12 px-2">
          {countdownBlocks.map((block) => (
            <div
              key={block.label}
              className="countdown-card relative p-3.5 sm:p-6 rounded-2xl bg-gradient-to-b from-[#161D2E] to-[#0E1526] border border-[#F5A623]/35 shadow-[0_12px_35px_rgba(0,0,0,0.55)] flex flex-col items-center justify-center group hover:border-[#F5A623] transition-all hover:-translate-y-1"
            >
              <div className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-[#F5A623] to-transparent" />
              <span className="text-3xl sm:text-5xl md:text-6xl font-black font-mono text-[#F5A623] tracking-wider text-glow-gold">
                {pad(block.value)}
              </span>
              <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest text-[#94A3B8] mt-2">
                {block.label}
              </span>
            </div>
          ))}
        </div>

        {/* ── High-Impact Call-to-Action Buttons ── */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-4 rounded-xl text-sm font-bold font-mono tracking-wider uppercase transition-all duration-300 shadow-[0_0_35px_rgba(245,166,35,0.4)] hover:shadow-[0_0_55px_rgba(245,166,35,0.7)] hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
              color: '#0D0F1A',
            }}
          >
            <span>Register for Segments</span>
            <ArrowRight size={18} className="stroke-[3]" />
          </Link>

          <Link
            href="/events"
            className="btn-secondary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 rounded-xl text-sm font-semibold font-mono tracking-wide text-white border border-slate-700 bg-[#161D2E]/90 backdrop-blur-md hover:border-[#F5A623] hover:text-[#F5A623] transition-all hover:scale-105"
          >
            Explore All Segments →
          </Link>
        </div>

        {/* Scroll indicator */}
        <div className="mt-16 flex flex-col items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
          <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">
            Scroll to Explore
          </span>
          <ChevronDown size={18} className="text-[#F5A623] animate-bounce" />
        </div>
      </div>
    </section>
  );
}
