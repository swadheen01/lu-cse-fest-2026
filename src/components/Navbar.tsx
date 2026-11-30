'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronRight, Camera } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

import { useContent } from './ContentProvider';
import { segmentHref } from '@/lib/data';

// ── Drawer link styles (theme-aware via `dark:`) ────────────────────────────
const drawerLink =
  'group flex items-center gap-3 px-3.5 py-3 rounded-xl border border-transparent text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:border-slate-200 dark:hover:border-white/10 transition-colors';
const drawerLinkActive = '!border-[#F5A623]/50 bg-amber-50 dark:bg-[#F5A623]/[0.08]';

export default function Navbar() {
  const pathname = usePathname();
  const content = useContent();
  // Segment links are admin-editable (label + "show in navbar" per segment)
  const SEGMENT_LINKS: { label: string; href: string; isFlagship?: boolean }[] = [
    { label: 'HOME', href: '/' },
    ...content.segments
      .filter((s) => s.showInNav)
      .map((s) => ({ label: s.navLabel.replace(/-/g, '‑'), href: segmentHref(s), isFlagship: s.isFlagship })),
  ];
  const [scrolled, setScrolled] = useState(false);
  const [othersOpen, setOthersOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOthersOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (othersOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [othersOpen]);

  // Admin console has its own chrome
  if (pathname?.startsWith('/admin')) return null;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'dark:bg-[#0D0F1A]/95 bg-white/95 backdrop-blur-2xl border-b dark:border-[#F5A623]/25 border-slate-300 shadow-[0_12px_40px_rgba(0,0,0,0.5)]'
            : 'dark:bg-[#0D0F1A]/90 bg-white/90 backdrop-blur-xl border-b dark:border-white/10 border-slate-200/90'
        }`}
      >
        {/* ── Slimmer & Balanced Navbar Container (h-[72px] / 4.5rem) ── */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* ── Brand Logo & University Identity ── */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 group shrink-0 mr-3 xl:mr-6"
            onClick={() => setOthersOpen(false)}
          >
            <div className="relative w-10 h-7 sm:w-12 sm:h-9 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Image
                src="/logo-dark.png"
                alt="LU CSE FEST"
                width={48}
                height={36}
                className="logo-dark-theme object-contain"
                priority
              />
              <Image
                src="/logo-light.png"
                alt="LU CSE FEST"
                width={48}
                height={36}
                className="logo-light-theme object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black tracking-tight dark:text-white text-slate-900 font-display">
                  LU <span className="text-[#F5A623]">CSE</span> FEST
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/35">
                  2027
                </span>
              </div>
              <span className="text-[10px] text-[#94A3B8] font-mono tracking-wider hidden sm:block">
                Leading University, Sylhet
              </span>
            </div>
          </Link>

          {/* ── Center Segments Navigation Bar (Slimmer capsule with 1-line labels) ── */}
          <nav className="hidden lg:flex items-center flex-nowrap ml-auto mr-2 xl:mr-5 p-1 rounded-full dark:bg-[#161D2E]/95 bg-slate-100/95 border dark:border-white/15 border-slate-300 shadow-sm backdrop-blur-md gap-0.5 xl:gap-1">
            {SEGMENT_LINKS.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 xl:px-3.5 py-1.5 rounded-full text-xs font-bold font-display tracking-wider uppercase transition-all duration-200 relative whitespace-nowrap shrink-0 inline-flex items-center justify-center ${
                    isActive
                      ? 'bg-gradient-to-r from-[#F5A623] to-[#E8431A] text-[#0D0F1A] shadow-[0_0_14px_rgba(245,166,35,0.45)] font-black'
                      : 'dark:text-slate-200 text-slate-700 dark:hover:text-white hover:text-slate-950 dark:hover:bg-white/10 hover:bg-slate-200/80'
                  }`}
                >
                  <span className="whitespace-nowrap shrink-0">{link.label}</span>
                  {link.isFlagship && !isActive && (
                    <span className="absolute -top-1 -right-0.5 w-2 h-2 rounded-full bg-[#F5A623] animate-ping" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* ── Right Actions: Theme Toggle & Three-Line Others Menu Button ── */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* ── Three-Line Button for Others Menu ── */}
            <button
              onClick={() => setOthersOpen(true)}
              className="flex items-center gap-2 h-10 sm:h-auto px-3 sm:py-1.5 rounded-full border dark:border-slate-700 border-slate-300 dark:bg-[#161D2E] bg-slate-100 hover:border-[#F5A623] dark:hover:border-[#F5A623] dark:text-slate-100 text-slate-900 transition-all shadow-sm hover:scale-105 group"
              aria-label="Open Others Menu"
              title="Open Others Menu"
            >
              <div className="flex flex-col gap-1 w-4 justify-center items-center">
                <span className="w-4 h-0.5 rounded-full bg-[#F5A623] transition-all group-hover:w-4" />
                <span className="w-3 h-0.5 rounded-full bg-[#38BDF8] transition-all group-hover:w-4" />
                <span className="w-4 h-0.5 rounded-full bg-[#E8431A] transition-all group-hover:w-4" />
              </div>
              <span className="hidden sm:inline text-xs font-mono font-bold uppercase tracking-wider dark:text-slate-100 text-slate-900">
                Menu
              </span>
            </button>
          </div>
        </div>

      </header>

      {/* ── "Others Menu" Slide-Over Drawer & Modal ── */}
      {othersOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop Blur Overlay */}
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
            onClick={() => setOthersOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-md dark:bg-[#0D0F1A] bg-white h-full shadow-[0_0_50px_rgba(0,0,0,0.85)] border-l dark:border-[#F5A623]/35 border-slate-200 flex flex-col z-10 animate-in slide-in-from-right duration-300 overflow-y-auto">
            {/* Drawer Header */}
            <div className="p-6 border-b dark:border-slate-800 border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5A623]/15 border border-[#F5A623]/40 flex items-center justify-center text-[#F5A623]">
                  <Menu size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display dark:text-white text-slate-900 leading-tight">
                    Menu
                  </h2>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setOthersOpen(false)}
                className="w-9 h-9 rounded-full dark:bg-slate-800 bg-slate-100 flex items-center justify-center dark:text-slate-300 text-slate-600 hover:text-white hover:bg-[#E8431A] transition-colors"
                aria-label="Close Menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Body Content */}
            <div className="p-6 space-y-8 flex-1">
              {/* Segments */}
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#B86E05] dark:text-[#F5A623] mb-3">
                  Segments
                </p>
                <div className="space-y-1">
                  <Link href="/" onClick={() => setOthersOpen(false)} className={`${drawerLink} ${pathname === '/' ? drawerLinkActive : ''}`}>
                    <span className="w-6 text-center text-base shrink-0" aria-hidden="true">🏠</span>
                    <span className="flex-1 truncate">Home</span>
                    <ChevronRight size={16} className="shrink-0 text-slate-400 group-hover:translate-x-1 group-hover:text-[#F5A623] transition-all" />
                  </Link>
                  {content.segments.map((s) => {
                    const href = segmentHref(s);
                    const isActive = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                      <Link key={s.slug} href={href} onClick={() => setOthersOpen(false)} className={`${drawerLink} ${isActive ? drawerLinkActive : ''}`}>
                        <span className="w-6 text-center text-base shrink-0" aria-hidden="true">{s.emoji}</span>
                        <span className="flex-1 truncate">{s.shortTitle}</span>
                        <ChevronRight size={16} className="shrink-0 text-slate-400 group-hover:translate-x-1 group-hover:text-[#F5A623] transition-all" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* LUCC */}
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#0369A1] dark:text-[#38BDF8] mb-3">
                  LUCC
                </p>
                <Link href="/#previous-events" onClick={() => setOthersOpen(false)} className={drawerLink}>
                  <Camera size={18} className="w-6 shrink-0 text-[#B86E05] dark:text-[#F5A623]" />
                  <span className="flex-1 truncate">Previous Events</span>
                  <ChevronRight size={16} className="shrink-0 text-slate-400 group-hover:translate-x-1 group-hover:text-[#F5A623] transition-all" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
