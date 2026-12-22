'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Image from 'next/image';
import HomeBackdrop from './HomeBackdrop';
import CampusSlider from './CampusSlider';
import CountdownOrbit, { type TimeLeft } from './CountdownOrbit';
import PartnerLogo from './PartnerLogo';
import Link from '@/components/AppLink';
import { ArrowRight, ArrowUpRight, Calendar, Trophy, Layers } from 'lucide-react';
import { useContent } from './ContentProvider';

const TAGLINES = [
  'Code. Compete. Celebrate at LU CSE Fest.',
  'The Ultimate Battleground for Tech Minds.',
  'Empowering Innovation, Algorithms & Esports.',
];

const ZERO_TIME: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

/** Re-render once per second for the countdown. */
const subscribeSeconds = (onTick: () => void) => {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
};

function getTimeLeft(target: number, now: number): TimeLeft {
  const diff = (Number.isFinite(target) ? target : 0) - now;
  if (diff <= 0) return ZERO_TIME;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export default function HeroSection() {
  const { fest, segments, iupc: iupcInfo } = useContent();
  const target = new Date(fest.festDateISO).getTime();
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [displayed, setDisplayed] = useState('Code. Compete. Celebrate at LU CSE Fest.');
  const [typing, setTyping] = useState(true);

  // Countdown ticks from the real clock (one snapshot per second). The server/hydration
  // snapshot is 0 → zeros for a moment (hidden by the splash) instead of a made-up number.
  const nowSec = useSyncExternalStore(subscribeSeconds, () => Math.floor(Date.now() / 1000), () => 0);
  const timeLeft: TimeLeft = nowSec ? getTimeLeft(target, nowSec * 1000) : ZERO_TIME;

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
        // Short pause on the empty prompt, then start the next line
        timeout = setTimeout(() => {
          setTaglineIndex((i) => (i + 1) % TAGLINES.length);
          setTyping(true);
        }, 250);
      }
    }

    return () => clearTimeout(timeout);
  }, [displayed, typing, taglineIndex]);

  const iupc = segments.find((s) => s.slug === 'iupc');
  // Countdown-bar link follows the IUPC phase (pre-registration → slots → final registration)
  const iupcRegOpen = iupc?.registrationStatus === 'open';
  const iupcStrip =
    iupcInfo.activePhase === 'prereg' && iupcRegOpen
      ? { href: '/register/iupc', text: 'pre-registration open' }
      : iupcInfo.activePhase === 'registration' && iupcRegOpen
        ? { href: '/register/iupc/final', text: 'final registration open' }
        : iupcInfo.slots.published && iupcInfo.slots.rows.length
          ? { href: '/iupc#slots', text: 'slot allocation published' }
          : { href: '/iupc#slots', text: `slot allocation · ${iupcInfo.slotPublication}` };
  const facts = [
    { icon: Calendar, label: 'Dates', value: fest.datesLabel },
    { icon: Trophy, label: 'Prize pool', value: fest.totalPrizePool },
    { icon: Layers, label: 'Segments', value: `${segments.length} arenas` },
  ];

  return (
    <section className="hero-wrap hero-v3 relative min-h-[100svh] flex flex-col px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-8 sm:pb-10 overflow-hidden">
      <div className="hero-mesh" aria-hidden="true" />
      {/* Floating motifs on every screen (a little fainter on phones, see .hero-bd) */}
      <div className="hero-bd"><HomeBackdrop /></div>

      <div className="relative z-10 w-full max-w-7xl mx-auto flex-1 flex flex-col">
        {/* ── Countdown bar (top of the hero) ── */}
        <div className="hero-strip">
          <span className="hero-strip-label">
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-[#10B981] animate-ping opacity-70" />
              <span className="relative w-2 h-2 rounded-full bg-[#10B981]" />
            </span>
            Countdown to Day 1
          </span>
          <CountdownOrbit time={timeLeft} variant="strip" />
          {iupc && (
            <Link href={iupcStrip.href} className="hero-strip-link group">
              <span><b>IUPC</b> {iupcStrip.text}</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        <div className="flex-1 grid lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-16 items-center pt-8 lg:pt-10">
          {/* ── Left: identity + CTAs ── */}
          <div className="hero-left text-center sm:text-left">
            {/* Logo + wordmark lockup: logo centred above the title */}
            <div className="hero-lockup inline-flex flex-col items-center">
              <div className="hero-logo-box mb-4 sm:mb-6">
                <div className="hero-logo relative w-36 h-[6rem] sm:w-48 sm:h-[8rem]">
                  <Image src="/logo-dark.png" alt="LU CSE FEST 2027 Logo" width={192} height={128} className="logo-dark-theme object-contain" priority />
                  <Image src="/logo-light.png" alt="LU CSE FEST 2027 Logo" width={192} height={128} className="logo-light-theme object-contain" priority />
                </div>
              </div>

              <h1 className="hero-title text-center">
                <span className="block">LU CSE</span>
                <span className="block whitespace-nowrap">
                  <span className="hero-accent">FEST</span> <span className="hero-year">2027</span>
                </span>
              </h1>

              {/* Sits under "2027", right-aligned with the wordmark */}
              <p className="hero-org self-end mt-3 flex items-center gap-2.5 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.2em] hero-muted">
                Organised by <PartnerLogo name="LUCC" height={24} />
              </p>
            </div>

            <div className="hero-tag h-9 sm:h-10 mt-2 hidden sm:flex items-center">
              <p className="hero-typed text-[13px] sm:text-lg font-mono font-semibold whitespace-nowrap">
                <span className="text-[#E8431A] mr-2">&gt;</span>
                {displayed}
                <span className="inline-block w-2 h-4 sm:h-5 ml-1 bg-[#F5A623] animate-pulse align-middle" />
              </p>
            </div>

            {/* ── Call-to-action buttons (visible on first screen) ── */}
            <div className="hero-cta mt-7 sm:mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <Link href="/register" className="btn-cut btn-lux inline-flex items-center justify-center gap-3 px-8 py-3.5 text-sm font-bold font-mono tracking-wider uppercase">
                <span>Register for Segments</span>
                <ArrowRight size={18} className="stroke-[3]" />
              </Link>
              <Link href="/events" className="btn-cut btn-ghost inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold font-mono tracking-wide">
                Explore All Segments <ArrowUpRight size={16} />
              </Link>
            </div>

            <p className="sm:hidden mt-4 flex items-center justify-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] hero-muted">
              <Calendar size={12} className="text-[#F5A623]" /> {fest.datesLabel}
            </p>

            <dl className="hero-facts mt-8 hidden sm:grid grid-cols-3 max-w-lg">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="hero-fact">
                  <dt className="flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.18em] hero-muted">
                    <Icon size={12} className="text-[#F5A623]" /> {label}
                  </dt>
                  <dd className="mt-1 text-[13px] sm:text-[15px] font-semibold leading-snug hero-strong">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* ── Right: campus photo slider ── */}
          <CampusSlider name={fest.venueName} />
        </div>
      </div>
    </section>
  );
}
