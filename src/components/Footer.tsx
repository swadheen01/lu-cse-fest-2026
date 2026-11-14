'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle, Mail, Phone, MapPin, Globe } from 'lucide-react';

function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

const EVENT_LINKS = [
  { label: 'National IUPC', href: '/iupc' },
  { label: 'Poster Presentation', href: '/events/poster-presentation' },
  { label: 'PUBG Mobile', href: '/events/pubg-mobile' },
  { label: 'FIFA Tournament', href: '/events/fifa' },
  { label: 'eFootball Arena', href: '/events/efootball' },
  { label: 'Outdoor Games', href: '/events/outdoor-games' },
];

const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://facebook.com', icon: FacebookIcon },
  { label: 'Discord', href: 'https://discord.gg', icon: MessageCircle },
  { label: 'Instagram', href: 'https://instagram.com', icon: InstagramIcon },
];

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#0A0C16', color: '#F1F5F9' }}>
      {/* ── River Divider (top) ── */}
      <div className="river-divider" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Top Section ── */}
        <div className="py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Logo + Tagline */}
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-10 flex items-center justify-center">
              <Image
                src="/logo-dark.png"
                alt="LU CSE FEST"
                width={56}
                height={36}
                className="logo-dark-theme object-contain"
              />
              <Image
                src="/logo-light.png"
                alt="LU CSE FEST"
                width={56}
                height={36}
                className="logo-light-theme object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: '#F5A623',
                    boxShadow: '0 0 8px rgba(245,166,35,0.6)',
                  }}
                />
                <span
                  className="text-xl font-bold tracking-tight text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  LU <span style={{ color: '#F5A623' }}>CSE</span> FEST
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/30">
                  2027
                </span>
              </div>
              <p
                className="text-xs italic"
                style={{ color: '#38BDF8', fontFamily: 'var(--font-body)' }}
              >
                Where Sylhet Codes. • Leading University, Sylhet
              </p>
            </div>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(245,166,35,0.08)',
                  border: '1px solid rgba(245,166,35,0.2)',
                  color: '#94A3B8',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.backgroundColor = 'rgba(245,166,35,0.18)';
                  el.style.borderColor = 'rgba(245,166,35,0.5)';
                  el.style.color = '#F5A623';
                  el.style.boxShadow = '0 0 12px rgba(245,166,35,0.25)';
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.backgroundColor = 'rgba(245,166,35,0.08)';
                  el.style.borderColor = 'rgba(245,166,35,0.2)';
                  el.style.color = '#94A3B8';
                  el.style.boxShadow = 'none';
                }}
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        {/* ── River Divider (mid) ── */}
        <div className="river-divider" />

        {/* ── 4-Column Grid ── */}
        <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Quick Links */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-widest mb-5"
              style={{ color: '#F5A623', fontFamily: 'var(--font-display)' }}
            >
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm transition-colors duration-200"
                    style={{ color: '#94A3B8', fontFamily: 'var(--font-body)' }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLAnchorElement).style.color = '#F1F5F9')
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLAnchorElement).style.color = '#94A3B8')
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Events */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-widest mb-5"
              style={{ color: '#F5A623', fontFamily: 'var(--font-display)' }}
            >
              Events
            </h3>
            <ul className="space-y-2.5">
              {EVENT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm transition-colors duration-200"
                    style={{ color: '#94A3B8', fontFamily: 'var(--font-body)' }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLAnchorElement).style.color = '#F1F5F9')
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLAnchorElement).style.color = '#94A3B8')
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-widest mb-5"
              style={{ color: '#F5A623', fontFamily: 'var(--font-display)' }}
            >
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Mail
                  size={15}
                  className="mt-0.5 flex-shrink-0"
                  style={{ color: '#38BDF8' }}
                />
                <a
                  href="mailto:csefest@lu.ac.bd"
                  className="text-sm break-all transition-colors duration-200"
                  style={{ color: '#94A3B8', fontFamily: 'var(--font-body)' }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.color = '#38BDF8')
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.color = '#94A3B8')
                  }
                >
                  csefest@lu.ac.bd
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone
                  size={15}
                  className="mt-0.5 flex-shrink-0"
                  style={{ color: '#38BDF8' }}
                />
                <a
                  href="tel:+8801700000000"
                  className="text-sm transition-colors duration-200"
                  style={{ color: '#94A3B8', fontFamily: 'var(--font-body)' }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.color = '#38BDF8')
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.color = '#94A3B8')
                  }
                >
                  +880 1700-000000
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin
                  size={15}
                  className="mt-0.5 flex-shrink-0"
                  style={{ color: '#38BDF8' }}
                />
                <span
                  className="text-sm"
                  style={{ color: '#94A3B8', fontFamily: 'var(--font-body)' }}
                >
                  Ragib Nagar, South Surma, Sylhet
                </span>
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3
              className="text-sm font-semibold uppercase tracking-widest mb-5"
              style={{ color: '#F5A623', fontFamily: 'var(--font-display)' }}
            >
              About
            </h3>
            <p
              className="text-sm leading-relaxed mb-4"
              style={{ color: '#94A3B8', fontFamily: 'var(--font-body)' }}
            >
              LU CSE FEST is Sylhet's premier inter-university technology carnival — bringing together
              the brightest minds for competitive programming, hackathons, robotics, and more.
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-sm font-medium transition-colors duration-200"
              style={{ color: '#F5A623', fontFamily: 'var(--font-body)' }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = '#38BDF8')
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = '#F5A623')
              }
            >
              Learn more →
            </Link>
          </div>
        </div>

        {/* ── River Divider (bottom) ── */}
        <div
          style={{
            height: '1px',
            background:
              'linear-gradient(90deg, transparent, #F5A623 30%, #38BDF8 70%, transparent)',
            opacity: 0.5,
          }}
        />

        {/* ── Bottom Bar ── */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p
            className="text-xs"
            style={{ color: '#64748B', fontFamily: 'var(--font-body)' }}
          >
            © 2027 LU CSE FEST. All rights reserved.
          </p>
          <p
            className="text-xs"
            style={{ color: '#64748B', fontFamily: 'var(--font-body)' }}
          >
            Built by{' '}
            <span style={{ color: '#94A3B8' }}>LU CSE Tech Team</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
