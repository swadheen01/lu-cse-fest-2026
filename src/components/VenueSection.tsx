import Link from 'next/link';
import { MapPin, Navigation, Bus, Clock, ShieldCheck, ExternalLink, Plane } from 'lucide-react';

export default function VenueSection() {
  return (
    <section className="relative py-28 px-4 overflow-hidden bg-[#0D0F1A]">
      {/* Subtle border top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F5A623]/25 to-transparent" />

      <div className="relative max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-[#38BDF8] uppercase tracking-widest text-xs font-semibold mb-3 font-mono">
            Campus & Location
          </p>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 font-display">
            Venue &{' '}
            <span className="text-[#F5A623] text-glow-gold">
              Getting Here
            </span>
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Located in scenic Ragib Nagar, South Surma — Leading University&apos;s permanent green campus welcomes you.
          </p>
          <div className="mt-4 mx-auto h-1 w-16 bg-gradient-to-r from-[#F5A623] to-[#E8431A] rounded-full" />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Venue Info & Quick Transport */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl p-7 border border-[#1E4BAE]/30 bg-[#161D2E]/90 shadow-xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F5A623]/10 border border-[#F5A623]/30 flex items-center justify-center text-[#F5A623] shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1 font-display">
                    Leading University
                  </h3>
                  <p className="text-[#38BDF8] text-sm font-medium">Permanent Campus</p>
                  <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                    Ragib Nagar, Kamalbazar, South Surma, Sylhet 3100, Bangladesh.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-800 space-y-3">
                <div className="flex items-center gap-3 text-sm text-[#F1F5F9]">
                  <Clock size={16} className="text-[#F5A623] shrink-0" />
                  <span>Gates open: <strong>8:00 AM sharp</strong> on Fest Days</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#F1F5F9]">
                  <ShieldCheck size={16} className="text-[#38BDF8] shrink-0" />
                  <span>Entry requires Student ID + QR Pass check-in</span>
                </div>
              </div>
            </div>

            {/* Transport Chips */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                Quick Transit Times
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl border border-slate-800 bg-[#111827]">
                  <p className="text-xs text-slate-400">From Ambarkhana</p>
                  <p className="text-white font-bold font-mono text-sm mt-0.5">~25–35 min</p>
                  <p className="text-[11px] text-[#F5A623]">CNG BDT 80–120</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-800 bg-[#111827]">
                  <p className="text-xs text-slate-400">Railway Station</p>
                  <p className="text-white font-bold font-mono text-sm mt-0.5">~15–20 min</p>
                  <p className="text-[11px] text-[#38BDF8]">Direct CNG route</p>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="https://maps.google.com/?q=Leading+University+Sylhet"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold font-mono text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(245,166,35,0.35)] hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)',
                  color: '#0D0F1A',
                }}
              >
                <Navigation size={15} /> Get Directions
              </a>
              <Link
                href="/logistics"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold font-mono text-xs text-[#38BDF8] border border-[#38BDF8]/40 bg-[#161D2E] hover:bg-[#38BDF8]/10 transition-all hover:scale-105"
              >
                <Bus size={15} /> Shuttle Timetable →
              </Link>
            </div>
          </div>

          {/* Right Column: Google Maps Embed with Stylized Frame */}
          <div className="lg:col-span-7">
            <div
              className="rounded-3xl p-2 border-2 transition-all relative group overflow-hidden bg-[#161D2E] shadow-2xl"
              style={{
                borderColor: '#1E4BAE',
                boxShadow: '0 0 45px rgba(30, 75, 174, 0.25)',
              }}
            >
              <div className="relative w-full h-[400px] sm:h-[460px] rounded-2xl overflow-hidden bg-[#0A0D17]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14472.10!2d91.9427!3d24.8667!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x375054d3d270b549%3A0x1049a5b2a9d6e3f!2sLeading%20University!5e0!3m2!1sen!2sbd!4v1700000000000!5m2!1sen!2sbd"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Leading University Sylhet Map"
                />
              </div>

              {/* Floating overlay badge */}
              <div className="absolute bottom-5 left-5 right-5 sm:right-auto px-4 py-2.5 rounded-2xl bg-[#0D0F1A]/95 backdrop-blur-md border border-slate-700 flex items-center justify-between sm:justify-start gap-3 shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-slate-200 font-mono">
                  Ragib Nagar, South Surma · LU Campus
                </span>
                <a
                  href="https://maps.google.com/?q=Leading+University+Sylhet"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#F5A623] hover:underline flex items-center gap-1 font-semibold ml-auto sm:ml-2 font-mono"
                >
                  Expand <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
