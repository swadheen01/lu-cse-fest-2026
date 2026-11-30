'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import { useContent } from './ContentProvider';
import { segmentHref } from '@/lib/data';

function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function GithubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'IUPC Hub', href: '/iupc' },
  { label: 'All Events', href: '/events' },
  { label: 'Register', href: '/register' },
  { label: 'Logistics', href: '/logistics' },
  { label: 'Volunteer', href: '/volunteer' },
];

// Theme-aware tokens (the `dark:` variant follows the site theme toggle)
const heading = 'text-[11px] font-mono font-bold uppercase tracking-[0.22em] mb-5 text-[#B86E05] dark:text-[#F5A623]';
const link = 'text-sm text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors';

export default function Footer() {
  const pathname = usePathname();
  const { segments, fest } = useContent();
  if (pathname?.startsWith('/admin')) return null;

  const EVENT_LINKS = segments.map((s) => ({ label: s.shortTitle, href: segmentHref(s) }));
  const SOCIAL_LINKS = [
    { label: 'Facebook', href: fest.socials.facebook, icon: FacebookIcon },
    { label: 'Discord', href: fest.socials.discord, icon: MessageCircle },
    { label: 'Instagram', href: fest.socials.instagram, icon: InstagramIcon },
  ].filter((l) => l.href);

  return (
    <footer className="lu-footer relative bg-[#F3F5F9] dark:bg-[#0A0C16] text-slate-900 dark:text-slate-100 border-t border-slate-200 dark:border-transparent">
      <div className="river-divider" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Top: brand + socials ── */}
        <div className="py-10 sm:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-10">
              <Image src="/logo-dark.png" alt="LU CSE FEST" fill sizes="56px" className="logo-dark-theme object-contain" />
              <Image src="/logo-light.png" alt="LU CSE FEST" fill sizes="56px" className="logo-light-theme object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl font-black tracking-tight font-display text-slate-900 dark:text-white" data-preserve-color="true">
                  LU <span className="text-[#D98A0B] dark:text-[#F5A623]">CSE</span> FEST
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#B86E05] dark:text-[#F5A623] border border-[#F5A623]/30">
                  {fest.year}
                </span>
              </div>
              <p className="text-xs italic text-[#0369A1] dark:text-[#38BDF8]">
                {fest.tagline} • {fest.venueName}, Sylhet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-200 bg-white dark:bg-[#F5A623]/[0.08] border-slate-200 dark:border-[#F5A623]/20 text-slate-500 dark:text-slate-400 hover:text-[#D98A0B] dark:hover:text-[#F5A623] hover:border-[#F5A623]/60 hover:shadow-[0_0_14px_rgba(245,166,35,0.25)]"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div className="river-divider" />

        {/* ── Link grid ── */}
        <div className="py-10 sm:py-12 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 sm:gap-10">
          <div>
            <h3 className={heading}>Quick Links</h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={heading}>Events</h3>
            <ul className="space-y-2.5">
              {EVENT_LINKS.map((l) => (
                <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h3 className={heading}>Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Mail size={15} className="mt-0.5 shrink-0 text-[#0369A1] dark:text-[#38BDF8]" />
                <a href={`mailto:${fest.contactEmail}`} className={`${link} break-all`}>{fest.contactEmail}</a>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={15} className="mt-0.5 shrink-0 text-[#0369A1] dark:text-[#38BDF8]" />
                <a href={`tel:${fest.contactPhone.replace(/[^+\d]/g, '')}`} className={link}>{fest.contactPhone}</a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={15} className="mt-0.5 shrink-0 text-[#0369A1] dark:text-[#38BDF8]" />
                <span className="text-sm text-slate-600 dark:text-slate-400">{fest.venueAddress}</span>
              </li>
            </ul>
          </div>

          <div className="hidden sm:block">
            <h3 className={heading}>About</h3>
            <p className="text-sm leading-relaxed mb-4 text-slate-600 dark:text-slate-400">
              LU CSE FEST is Sylhet&apos;s premier inter-university technology carnival — bringing together the brightest minds for the IUPC, poster presentations, e-sports, and the Festival Arena.
            </p>
            <Link href="/events" className="inline-flex items-center gap-1 text-sm font-semibold text-[#B86E05] dark:text-[#F5A623] hover:text-[#0369A1] dark:hover:text-[#38BDF8] transition-colors">
              Learn more →
            </Link>
          </div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-[#F5A623]/50 to-transparent" />

        {/* ── Bottom bar ── */}
        <div className="py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs font-mono text-center md:text-left text-slate-500">
            © {fest.year} {fest.name}. Department of CSE, Leading University. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-full border bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Developed by <strong className="font-semibold text-slate-900 dark:text-white">Swadheen Islam Robi</strong>
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
            <div className="flex items-center gap-2">
              {[
                { href: 'https://facebook.com/swadheen01', label: 'Facebook: Swadheen Islam Robi', Icon: FacebookIcon, hover: 'hover:bg-[#1877F2]' },
                { href: 'https://github.com/swadheen01', label: 'GitHub: swadheen01', Icon: GithubIcon, hover: 'hover:bg-[#24292F]' },
                { href: 'https://linkedin.com/in/swadheen01', label: 'LinkedIn: Swadheen Islam Robi', Icon: LinkedinIcon, hover: 'hover:bg-[#0A66C2]' },
              ].map(({ href, label, Icon, hover }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:!text-white ${hover} transition-all hover:scale-110`}
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
