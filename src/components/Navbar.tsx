'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'IUPC Hub', href: '/iupc', highlight: true },
  { label: 'All Segments', href: '/events' },
  { label: 'Logistics', href: '/logistics' },
  { label: 'Volunteer', href: '/volunteer' },
  { label: 'QR Pass', href: '/dashboard' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0D0F1A]/95 backdrop-blur-xl border-b border-[#F5A623]/20 shadow-[0_10px_35px_rgba(0,0,0,0.6)]'
            : 'bg-[#0D0F1A]/80 backdrop-blur-md border-b border-white/5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* ── Brand Logo & University Identity ── */}
          <Link
            href="/"
            className="flex items-center gap-3.5 group"
            onClick={() => setMobileOpen(false)}
          >
            <div className="relative w-12 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Image
                src="/logo-dark.png"
                alt="LU CSE FEST"
                width={48}
                height={34}
                className="logo-dark-theme object-contain"
              />
              <Image
                src="/logo-light.png"
                alt="LU CSE FEST"
                width={48}
                height={34}
                className="logo-light-theme object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-white font-display">
                  LU <span className="text-[#F5A623]">CSE</span> FEST
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/30">
                  2027
                </span>
              </div>
              <span className="text-[11px] text-[#94A3B8] font-mono tracking-wider">
                Leading University, Sylhet
              </span>
            </div>
          </Link>

          {/* ── Desktop Navigation Links ── */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-all duration-200 relative py-1 ${
                  link.highlight
                    ? 'text-[#F5A623] font-semibold hover:text-[#F5A623]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {link.label}
                {link.highlight && (
                  <span className="absolute -top-1 -right-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                )}
              </Link>
            ))}
          </nav>

          {/* ── Right CTA & Actions ── */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <ThemeToggle />

            <Link
              href="/register"
              className="hidden sm:inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold font-mono tracking-wider uppercase transition-all duration-300 shadow-[0_0_20px_rgba(245,166,35,0.35)] hover:shadow-[0_0_30px_rgba(245,166,35,0.6)] hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
                color: '#0D0F1A',
              }}
            >
              <span>Register Now</span>
              <ArrowUpRight size={14} className="stroke-[3]" />
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-700 bg-[#161D2E] text-slate-300 hover:text-white hover:border-[#F5A623] transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Navigation Drawer ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#0D0F1A]/95 backdrop-blur-2xl lg:hidden flex flex-col pt-24 px-6 pb-8 border-b border-[#F5A623]/20 animate-in fade-in duration-200">
          <nav className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`text-lg font-semibold py-3 px-4 rounded-xl border transition-all ${
                  link.highlight
                    ? 'text-[#F5A623] border-[#F5A623]/40 bg-[#F5A623]/10 font-mono'
                    : 'text-slate-200 border-transparent hover:border-slate-800 hover:bg-[#161D2E]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col gap-4">
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-mono text-slate-400">Appearance Theme</span>
              <ThemeToggle />
            </div>
            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold font-mono uppercase tracking-wider shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
                color: '#0D0F1A',
              }}
            >
              Register Now <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
