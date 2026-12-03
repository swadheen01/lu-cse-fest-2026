'use client';

import { useState, useEffect, useRef, type MouseEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { X, ChevronRight, ChevronDown, Home, CalendarDays, Mail, Info, Handshake, Camera, LayoutGrid } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

import { useContent } from './ContentProvider';
import { segmentHref } from '@/lib/data';

// ── Top-level navigation (Events is a dropdown of every segment) ─────────────
const MAIN_LINKS = [
  { key: 'schedule', label: 'Schedule', href: '/#timeline', icon: CalendarDays },
  { key: 'contact', label: 'Contact', href: '/#contact', icon: Mail },
  { key: 'about', label: 'About', href: '/about', icon: Info },
  { key: 'sponsors', label: 'Sponsors', href: '/#sponsors', icon: Handshake },
] as const;

// ── Styles (theme-aware via `dark:`) ─────────────────────────────────────────
const pill = 'px-3.5 xl:px-4 py-1.5 rounded-full text-xs font-bold font-display tracking-wider uppercase transition-all duration-200 whitespace-nowrap inline-flex items-center gap-1';
const pillIdle = 'dark:text-slate-200 text-slate-700 dark:hover:text-white hover:text-slate-950 dark:hover:bg-white/10 hover:bg-slate-200/80';
const pillActive = 'bg-gradient-to-r from-[#F5A623] to-[#E8431A] text-[#0D0F1A] shadow-[0_0_14px_rgba(245,166,35,0.45)] font-black';
const drawerLink =
  'group flex items-center gap-3 px-3.5 py-3 rounded-xl border border-transparent text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:border-slate-200 dark:hover:border-white/10 transition-colors';
const drawerLinkActive = '!border-[#F5A623]/50 bg-amber-50 dark:bg-[#F5A623]/[0.08]';
const chevron = 'shrink-0 text-slate-400 group-hover:translate-x-1 group-hover:text-[#F5A623] transition-all';

export default function Navbar() {
  const pathname = usePathname();
  const { segments } = useContent();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const eventsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the drawer and the Events dropdown; clicking outside closes the dropdown
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setDrawerOpen(false); setEventsOpen(false); }
    };
    const onDown = (e: PointerEvent) => {
      if (eventsRef.current && !eventsRef.current.contains(e.target as Node)) setEventsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, []);

  // Prevent background scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  // Admin console has its own chrome
  if (pathname?.startsWith('/admin')) return null;

  const closeAll = () => { setDrawerOpen(false); setEventsOpen(false); };

  /** Logo / Home: on the homepage, glide back to the top instead of re-navigating. */
  const goHome = (e: MouseEvent) => {
    closeAll();
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.location.hash) history.replaceState(null, '', '/');
    }
  };

  /** "/#section" links: on the homepage, scroll smoothly (works even when the hash is unchanged). */
  const goSection = (e: MouseEvent, href: string) => {
    closeAll();
    if (pathname !== '/' || !href.startsWith('/#')) return;
    const el = document.getElementById(href.slice(2));
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', href);
  };

  const eventsActive = pathname.startsWith('/events') || pathname.startsWith('/iupc') || pathname.startsWith('/register');
  const isActive = (href: string) => !href.startsWith('/#') && pathname.startsWith(href);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'dark:bg-[#0B1020]/95 bg-white/95 backdrop-blur-2xl border-b dark:border-[#F5A623]/25 border-slate-300 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
            : 'dark:bg-[#0B1020]/85 bg-white/90 backdrop-blur-xl border-b dark:border-white/10 border-slate-200/90'
        }`}
      >
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[4.5rem] grid grid-cols-[1fr_auto] lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-3 xl:gap-6">
          {/* ── Brand (click → top of homepage) ── */}
          <Link href="/" onClick={goHome} aria-label="LU CSE FEST 2027 — home" className="justify-self-start flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <div className="relative w-10 h-7 sm:w-12 sm:h-9 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Image src="/logo-dark.png" alt="" width={48} height={36} className="logo-dark-theme object-contain" priority />
              <Image src="/logo-light.png" alt="" width={48} height={36} className="logo-light-theme object-contain" priority />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-black tracking-tight dark:text-white text-slate-900 font-display">
                LU <span className="text-[#F5A623]">CSE</span> FEST
              </span>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/35">2027</span>
            </div>
          </Link>

          {/* ── Desktop navigation ── */}
          <nav aria-label="Main" className="hidden lg:flex justify-self-center items-center p-1 rounded-full dark:bg-[#161D2E]/95 bg-slate-100/95 border dark:border-white/15 border-slate-300 shadow-sm backdrop-blur-md gap-0.5 xl:gap-1">
            <Link href="/" onClick={goHome} className={`${pill} ${pathname === '/' ? pillActive : pillIdle}`}>Home</Link>

            {/* Events dropdown */}
            <div
              ref={eventsRef}
              className="relative"
              onMouseEnter={() => setEventsOpen(true)}
              onMouseLeave={() => setEventsOpen(false)}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={eventsOpen}
                onClick={() => setEventsOpen((v) => !v)}
                className={`${pill} ${eventsActive ? pillActive : pillIdle}`}
              >
                Events <ChevronDown size={14} className={`transition-transform ${eventsOpen ? 'rotate-180' : ''}`} />
              </button>
              {eventsOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[300px]">
                  <div className="rounded-2xl p-2 border dark:border-white/10 border-slate-200 dark:bg-[#111827]/98 bg-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] backdrop-blur-xl">
                    {segments.map((s) => {
                      const href = segmentHref(s);
                      const active = pathname === href || pathname.startsWith(`${href}/`);
                      return (
                        <Link
                          key={s.slug}
                          href={href}
                          onClick={closeAll}
                          className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                            active ? 'bg-[#F5A623]/10 text-[#B86E05] dark:text-[#F5A623]' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <span className="w-6 flex justify-center" aria-hidden="true"><span className="w-2 h-2 rounded-full" style={{ background: s.accent, boxShadow: `0 0 8px ${s.accent}` }} /></span>
                          <span className="flex-1 truncate">{s.shortTitle}</span>
                          <ChevronRight size={15} className={chevron} />
                        </Link>
                      );
                    })}
                    <div className="mt-1 pt-1 border-t dark:border-white/10 border-slate-200">
                      <Link href="/events" onClick={closeAll} className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider text-[#B86E05] dark:text-[#F5A623] hover:bg-[#F5A623]/10">
                        All Events <ChevronRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {MAIN_LINKS.map((l) => (
              <Link key={l.key} href={l.href} onClick={(e) => goSection(e, l.href)} className={`${pill} ${isActive(l.href) ? pillActive : pillIdle}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* ── Right actions ── */}
          <div className="justify-self-end flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Register CTA balances the bar on wide screens */}
            <Link
              href="/register"
              onClick={closeAll}
              className="hidden xl:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-black font-display tracking-wider uppercase whitespace-nowrap text-[#0D0F1A] shadow-[0_0_18px_rgba(245,166,35,0.35)] hover:shadow-[0_0_26px_rgba(245,166,35,0.6)] hover:scale-[1.03] transition-all"
              style={{ background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)' }}
            >
              Register <ChevronRight size={14} className="stroke-[3]" />
            </Link>
            <ThemeToggle />
            {/* Menu button: phones & tablets (desktop has the full bar) */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full border dark:border-slate-700 border-slate-300 dark:bg-[#161D2E] bg-slate-100 hover:border-[#F5A623] transition-all shadow-sm group"
              aria-label="Open menu"
              title="Menu"
            >
              <span className="flex flex-col gap-1 w-4 items-center">
                <span className="w-4 h-0.5 rounded-full bg-[#F5A623]" />
                <span className="w-3 h-0.5 rounded-full bg-[#38BDF8] transition-all group-hover:w-4" />
                <span className="w-4 h-0.5 rounded-full bg-[#E8431A]" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile / tablet drawer ── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end lg:hidden">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />

          <div className="relative w-full max-w-md dark:bg-[#0B1020] bg-white h-full shadow-[0_0_50px_rgba(0,0,0,0.85)] border-l dark:border-[#F5A623]/35 border-slate-200 flex flex-col z-10 overflow-y-auto">
            <div className="px-6 h-16 sm:h-[72px] border-b dark:border-slate-800 border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-lg font-bold font-display dark:text-white text-slate-900">Menu</span>
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded-full dark:bg-slate-800 bg-slate-100 flex items-center justify-center dark:text-slate-300 text-slate-600 hover:text-white hover:bg-[#E8431A] transition-colors"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <nav aria-label="Mobile" className="p-5 space-y-7 flex-1">
              <Link href="/" onClick={goHome} className={`${drawerLink} ${pathname === '/' ? drawerLinkActive : ''}`}>
                <Home size={18} className="w-6 shrink-0 text-[#B86E05] dark:text-[#F5A623]" />
                <span className="flex-1">Home</span>
                <ChevronRight size={16} className={chevron} />
              </Link>

              <div>
                <p className="px-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#B86E05] dark:text-[#F5A623] mb-2">Events</p>
                <div className="space-y-0.5">
                  {segments.map((s) => {
                    const href = segmentHref(s);
                    const active = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                      <Link key={s.slug} href={href} onClick={closeAll} className={`${drawerLink} ${active ? drawerLinkActive : ''}`}>
                        <span className="w-6 flex justify-center shrink-0" aria-hidden="true"><span className="w-2 h-2 rounded-full" style={{ background: s.accent, boxShadow: `0 0 8px ${s.accent}` }} /></span>
                        <span className="flex-1 truncate">{s.shortTitle}</span>
                        <ChevronRight size={16} className={chevron} />
                      </Link>
                    );
                  })}
                  <Link href="/events" onClick={closeAll} className={`${drawerLink} ${pathname === '/events' ? drawerLinkActive : ''}`}>
                    <LayoutGrid size={18} className="w-6 shrink-0 text-slate-400" />
                    <span className="flex-1">All Events</span>
                    <ChevronRight size={16} className={chevron} />
                  </Link>
                </div>
              </div>

              <div>
                <p className="px-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#0369A1] dark:text-[#38BDF8] mb-2">More</p>
                <div className="space-y-0.5">
                  {MAIN_LINKS.map(({ key, label, href, icon: Icon }) => (
                    <Link key={key} href={href} onClick={(e) => goSection(e, href)} className={`${drawerLink} ${isActive(href) ? drawerLinkActive : ''}`}>
                      <Icon size={18} className="w-6 shrink-0 text-[#0369A1] dark:text-[#38BDF8]" />
                      <span className="flex-1">{key === 'about' ? 'About LUCC' : label}</span>
                      <ChevronRight size={16} className={chevron} />
                    </Link>
                  ))}
                  <Link href="/#previous-events" onClick={(e) => goSection(e, '/#previous-events')} className={drawerLink}>
                    <Camera size={18} className="w-6 shrink-0 text-[#0369A1] dark:text-[#38BDF8]" />
                    <span className="flex-1">Previous Events</span>
                    <ChevronRight size={16} className={chevron} />
                  </Link>
                </div>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
