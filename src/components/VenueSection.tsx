import Link from '@/components/AppLink';
import { MapPin, Navigation, Bus, Mail, Phone } from 'lucide-react';
import { getSiteContent } from '@/lib/content/store';
import SectionHeading from './ui/SectionHeading';

import { VENUE_MAP_EMBED, VENUE_MAP_URL as MAPS_URL, VENUE_DIRECTIONS_URL } from '@/lib/venue';

export default async function VenueSection() {
  const { fest } = await getSiteContent();
  const tel = fest.contactPhone.replace(/[^+\d]/g, '');

  const rows = [
    { icon: MapPin, label: 'Venue', value: `${fest.venueName}, ${fest.venueAddress}`, href: MAPS_URL, color: '#F5A623' },
    { icon: Mail, label: 'Email', value: fest.contactEmail, href: `mailto:${fest.contactEmail}`, color: '#38BDF8' },
    { icon: Phone, label: 'Phone', value: fest.contactPhone, href: `tel:${tel}`, color: '#10B981' },
  ];

  return (
    <section id="contact" className="relative py-16 sm:py-24 px-4 overflow-hidden bg-[#0D0F1A]">
      <div className="relative max-w-6xl mx-auto">
        <SectionHeading index="05" eyebrow="Contact" title={<>Contact &amp; <span className="lux-gold">Venue</span></>} className="mb-8 sm:mb-12" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-3">
            {rows.map(({ icon: Icon, label, value, href, color }) => (
              <a
                key={label}
                href={href}
                target={label === 'Venue' ? '_blank' : undefined}
                rel={label === 'Venue' ? 'noopener noreferrer' : undefined}
                className="lux-card lux-hover rounded-2xl p-4 sm:p-5 flex items-center gap-4"
                style={{ ['--lux-accent' as string]: color }}
              >
                <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}14`, color }}>
                  <Icon size={20} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-slate-500">{label}</span>
                  <span className="block mt-0.5 text-sm sm:text-base font-semibold text-white break-words">{value}</span>
                </span>
              </a>
            ))}

            <div className="flex flex-wrap gap-3 pt-2">
              <a href={VENUE_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="btn-lux inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold font-mono text-xs uppercase tracking-wider">
                <Navigation size={15} /> Directions
              </a>
              <Link href="/logistics" className="btn-ghost inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold font-mono text-xs uppercase tracking-wider">
                <Bus size={15} /> Shuttle &amp; Travel
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="lux-card rounded-[28px] p-2 h-full" style={{ ['--lux-accent' as string]: '#1E4BAE' }}>
              <div className="relative w-full h-[260px] sm:h-[420px] lg:h-full lg:min-h-[400px] rounded-[22px] overflow-hidden">
                <iframe
                  src={VENUE_MAP_EMBED}
                  className="absolute inset-0 w-full h-full"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Leading University, Sylhet — map"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
