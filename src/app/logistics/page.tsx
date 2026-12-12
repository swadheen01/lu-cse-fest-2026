'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, MapPin, Phone, Mail, Bus, Hotel, HelpCircle } from 'lucide-react'
import { useContent } from '@/components/ContentProvider'
import { VENUE_MAP_EMBED, VENUE_MAP_URL } from '@/lib/venue'

// ── Types ─────────────────────────────────────────────────────────────────────

interface HotelInfo {
  name: string
  distance: string
  priceRange: string
  phone: string
  note: string
}

interface FAQ {
  q: string
  a: string
}

// ── Data ──────────────────────────────────────────────────────────────────────

const HOTELS: HotelInfo[] = [
  {
    name: 'Hotel Al-Hamra',
    distance: '~2.5 km from LU',
    priceRange: 'BDT 1,200 – BDT 2,500 / night',
    phone: '+880 821-000001',
    note: 'Budget-friendly, A/C rooms available. Mention "LU CSE FEST" for group rate.',
  },
  {
    name: 'Hotel Surma',
    distance: '~3 km from LU',
    priceRange: 'BDT 1,500 – BDT 3,000 / night',
    phone: '+880 821-000002',
    note: 'Central location, easy shuttle access. Early booking recommended.',
  },
  {
    name: 'Rose View Hotel',
    distance: '~4 km from LU',
    priceRange: 'BDT 2,500 – BDT 5,000 / night',
    phone: '+880 821-000003',
    note: 'Premium option, conference facilities. Direct transport to LU on Fest day.',
  },
  {
    name: 'Hotel Noorjahan Grand',
    distance: '~5 km from LU',
    priceRange: 'BDT 3,000 – BDT 6,000 / night',
    phone: '+880 821-000004',
    note: 'Located near Ambarkhana. Pool & restaurant on-site.',
  },
]

const FAQS: FAQ[] = [
  {
    q: 'How do I get to Leading University from Sylhet city?',
    a: 'Leading University is located at Ragib Nagar, South Surma, Sylhet. From Sylhet city centre (Ambarkhana), you can take a CNG auto-rickshaw (~30 min, BDT 80–120) or use the official CSE FEST shuttle service (timings will be announced soon). Uber/Pathao are also available from the city.',
  },
  {
    q: 'Is accommodation provided for outstation teams?',
    a: 'The organizers do not provide accommodation directly, but we have partnered with several hotels nearby (see the Accommodation section above). Teams are advised to book early. Contact the organizers (see Contact on the homepage) for group booking assistance.',
  },
  {
    q: 'What should I bring on Fest day?',
    a: 'Bring your national ID or student ID (mandatory for check-in), your registration confirmation email/SMS, any contest-specific equipment if notified, and comfortable clothes. Lunch will be provided for IUPC participants.',
  },
  {
    q: 'Can teams arrive the previous evening?',
    a: 'Yes! For IUPC teams especially, arriving on January 29 (Pre-Fest Day) is encouraged. The Mock Contest on January 29 afternoon (3:00 PM) is also an essential practice run. Partner hotels in the accommodation list are available for booking.',
  },
  {
    q: 'Is food provided during the contest?',
    a: 'IUPC registered teams will receive lunch and refreshments included in the entry fee. Other event participants will have access to a food stall area on campus. Vegetarian options will be available.',
  },
  {
    q: 'What is the check-in process?',
    a: 'Check-in desks open at 8:00 AM on Fest day near the main gate. Present your student ID and registration confirmation. Each team will receive a wristband and a welcome kit. IUPC teams must check in by 8:45 AM sharp for the opening briefing.',
  },
]

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-10">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">{title}</h2>
      {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
      <div className="mt-3 h-0.5 w-16 bg-gradient-to-r from-[#F5A623] to-transparent rounded-full" />
    </div>
  )
}

function FAQItem({ faq, isOpen, onToggle }: { faq: FAQ; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className={`rounded-xl border transition-colors ${isOpen ? 'border-[#F5A623]/40 bg-[#F5A623]/5' : 'border-slate-700/60 bg-[#111827]'}`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
      >
        <span className="text-white font-medium text-sm sm:text-base">{faq.q}</span>
        {isOpen
          ? <ChevronUp size={18} style={{ color: '#F5A623' }} className="shrink-0" />
          : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
      </button>
      {isOpen && (
        <div className="px-6 pb-5">
          <p className="text-slate-300 text-sm leading-relaxed border-t border-slate-700/60 pt-4">{faq.a}</p>
        </div>
      )}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function LogisticsPage() {
  const { shuttle: SHUTTLE_SCHEDULE, fest } = useContent()
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const toggleFaq = (i: number) => setOpenFaq(openFaq === i ? null : i)

  return (
    <div className="min-h-screen bg-[#0D0F1A]">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 pt-36 pb-20 overflow-hidden hero-gradient">
        <div className="absolute top-8 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-10"
          style={{ background: '#F5A623' }} />
        <div className="absolute bottom-0 left-1/4 w-48 h-48 rounded-full blur-3xl opacity-10"
          style={{ background: '#38BDF8' }} />

        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#F5A623]/30 text-[#F5A623] text-xs font-mono mb-6">
          Getting Here Made Easy
        </span>
        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black text-white mb-4 leading-tight">
          Logistics &{' '}
          <span className="lux-gold">Travel Guide</span>
        </h1>
        <p className="text-slate-300 text-lg max-w-xl">
          Everything you need to plan your trip to LU CSE FEST 2027 — shuttles, accommodation, maps, and FAQs.
        </p>
      </section>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24">

        {/* ── Shuttle Schedule ─────────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Shuttle Schedule"
            subtitle="Free shuttles on January 29–30, 2027. First-come, first-served."
          />
          <div className="rounded-xl border border-slate-700/60 overflow-hidden">
            {/* Header */}
            <div
              className="grid grid-cols-12 px-6 py-4 text-xs font-bold uppercase tracking-widest"
              style={{ background: '#F5A623', color: '#0D0F1A' }}
            >
              <span className="col-span-1 flex items-center gap-1"><Bus size={14} /></span>
              <span className="col-span-5">Pickup Point</span>
              <span className="col-span-3">Time</span>
              <span className="col-span-3">Notes</span>
            </div>
            {SHUTTLE_SCHEDULE.map((stop, i) => (
              <div
                key={stop.from}
                className={`grid grid-cols-12 px-6 py-4 text-sm items-center ${
                  i % 2 === 0 ? 'bg-[#111827]' : 'bg-[#0D0F1A]'
                } ${i === SHUTTLE_SCHEDULE.length - 1 ? 'border-t-2 border-[#38BDF8]/30' : ''}`}
              >
                <span className="col-span-1 text-slate-500 font-mono">{String(i + 1).padStart(2, '0')}</span>
                <span className={`col-span-5 font-medium ${i === SHUTTLE_SCHEDULE.length - 1 ? 'text-[#38BDF8]' : 'text-white'}`}>
                  {stop.from}
                </span>
                {stop.time ? (
                  <span className="col-span-3 font-mono font-semibold" style={{ color: '#F5A623' }}>
                    {stop.time}
                  </span>
                ) : (
                  <span className="col-span-3 text-xs italic text-slate-400">Will be announced soon</span>
                )}
                <span className="col-span-3 text-slate-400 text-xs">{stop.note || '—'}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-slate-500 text-xs flex items-center gap-2">
            <MapPin size={12} />
            Shuttles run a single morning trip. Return shuttle timing will be announced soon.
          </p>
        </section>

        {/* ── Accommodation ─────────────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Out-of-Town Accommodation"
            subtitle="Recommended hotels near Leading University, Sylhet."
          />
          <div className="grid sm:grid-cols-2 gap-5">
            {HOTELS.map((hotel) => (
              <div
                key={hotel.name}
                className="rounded-xl p-6 border border-slate-700/60 bg-[#111827] hover:border-[#F5A623]/40 transition-colors"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 rounded-lg" style={{ background: '#F5A623', color: '#0D0F1A' }}>
                    <Hotel size={18} />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{hotel.name}</h3>
                    <p className="text-slate-400 text-xs flex items-center gap-1 mt-0.5">
                      <MapPin size={11} /> {hotel.distance}
                    </p>
                  </div>
                </div>
                <p className="font-mono text-sm mb-3" style={{ color: '#F5A623' }}>{hotel.priceRange}</p>
                <p className="text-slate-300 text-sm mb-4">{hotel.note}</p>
                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  <Phone size={12} />
                  <span>{hotel.phone}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl p-5 border border-[#38BDF8]/30 bg-[#38BDF8]/5 flex gap-3 items-start">
            <Mail size={18} style={{ color: '#38BDF8' }} className="mt-0.5 shrink-0" />
            <p className="text-slate-300 text-sm">
              Need help arranging group accommodation? Email us at{' '}
              <a href={`mailto:${fest.contactEmail}`} className="underline" style={{ color: '#38BDF8' }}>
                {fest.contactEmail}
              </a>{' '}
              with your team size and dates — we&apos;ll coordinate with hotels on your behalf.
            </p>
          </div>
        </section>

        {/* ── Google Maps ───────────────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Venue Location"
            subtitle="Leading University — Ragib Nagar, South Surma, Sylhet."
          />
          <div
            className="rounded-2xl overflow-hidden border-2 p-1"
            style={{ borderColor: '#F5A623' }}
          >
            <iframe
              src={VENUE_MAP_EMBED}
              width="100%"
              height="420"
              style={{ border: 0, borderRadius: '1rem', display: 'block' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Leading University, Sylhet location on Google Maps"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
            <span className="flex items-center gap-2"><MapPin size={14} style={{ color: '#F5A623' }} /> Ragib Nagar, South Surma, Sylhet 3112, Bangladesh</span>
            <a
              href={VENUE_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline transition-colors hover:text-[#F5A623]"
              style={{ color: '#38BDF8' }}
            >
              Open in Google Maps ↗
            </a>
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────────── */}
        <section>
          <SectionHeader
            title="Frequently Asked Questions"
            subtitle={`Still have questions? Email ${fest.contactEmail}.`}
          />
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <FAQItem
                key={i}
                faq={faq}
                isOpen={openFaq === i}
                onToggle={() => toggleFaq(i)}
              />
            ))}
          </div>
          <div className="mt-8 rounded-xl p-5 border border-slate-700/60 bg-[#111827] flex gap-3 items-start">
            <HelpCircle size={18} style={{ color: '#F5A623' }} className="shrink-0 mt-0.5" />
            <p className="text-slate-300 text-sm">
              Didn&apos;t find your answer?{' '}
              <a href={`mailto:${fest.contactEmail}`} className="underline" style={{ color: '#F5A623' }}>
                {fest.contactEmail}
              </a>{' '}
              or reach us on{' '}
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: '#38BDF8' }}>
                Facebook
              </a>
              .
            </p>
          </div>
        </section>

      </div>
    </div>
  )
}
