'use client';

import Link from 'next/link';
import Image from 'next/image';
import PartnerLogo from './PartnerLogo';
import { SegmentLink } from './SegmentLock';
import { usePathname } from 'next/navigation';
import { MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import { useContent } from './ContentProvider';
import { segmentHref } from '@/lib/data';

import { FacebookIcon, GithubIcon, LinkedinIcon } from './SocialIcons';
import { DEVELOPER } from '@/lib/developer';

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
  { label: 'All Events', href: '/events' },
  { label: 'Schedule', href: '/#timeline' },
  { label: 'About LUCC', href: '/about' },
  { label: 'Sponsors', href: '/#sponsors' },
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

  const EVENT_LINKS = segments.map((s) => ({ label: s.shortTitle, href: segmentHref(s), announced: s.announced }));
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
                <span className="font-brand whitespace-nowrap text-xl text-slate-900 dark:text-white" data-preserve-color="true">
                  LU <span className="text-[#D98A0B] dark:text-[#F5A623]">CSE</span> FEST
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#B86E05] dark:text-[#F5A623] border border-[#F5A623]/30">
                  {fest.year}
                </span>
              </div>
              <p className="text-xs text-[#0369A1] dark:text-[#38BDF8]">
                {fest.venueName}, Sylhet
              </p>
            </div>
          </div>

          {/* Organizer */}
          <a href="/about" className="flex items-center gap-3 group" aria-label="Organised by Leading University Computer Club (LUCC)">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500">Organised by</span>
            <PartnerLogo name="LUCC" height={34} className="opacity-90 group-hover:opacity-100 transition-opacity" />
          </a>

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
        <div className="py-10 sm:py-12 grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 sm:gap-10">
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
                <li key={l.href}><SegmentLink segment={l} href={l.href} className={link}><span>{l.label}</span></SegmentLink></li>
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

        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-[#F5A623]/50 to-transparent" />

        {/* ── Bottom bar ── */}
        <div className="py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs font-mono text-center md:text-left text-slate-500">
            © {fest.year} {fest.name}. Department of CSE, Leading University. All rights reserved.
          </p>

          {/* Developer signature: frosted glass card */}
          {/* The whole card opens /developer (stretched link); the social buttons sit above it */}
          <div className="dev-sig">
            <span className="dev-sig-glow" aria-hidden="true" />
            <span className="dev-sig-mono" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={DEVELOPER.avatar} alt="" width={96} height={96} loading="lazy" decoding="async" />
            </span>
            <Link href="/developer" className="dev-sig-main flex flex-col leading-tight" aria-label={`About the developer, ${DEVELOPER.name}`}>
              <span className="dev-sig-kicker">Designed &amp; developed by</span>
              <strong className="dev-sig-name font-brand">{DEVELOPER.name}</strong>
            </Link>
            <span className="dev-sig-sep" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              {DEVELOPER.links.map(({ key, label, href, brand }) => {
                const Icon = key === 'facebook' ? FacebookIcon : key === 'github' ? GithubIcon : LinkedinIcon;
                return (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label}: ${DEVELOPER.name}`}
                    title={label}
                    className="dev-sig-link"
                    style={{ ['--brand' as string]: brand }}
                  >
                    <Icon size={14} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
