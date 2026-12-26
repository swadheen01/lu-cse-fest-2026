import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/components/AppLink';
import { ArrowLeft, FileText, Phone, Sparkles } from 'lucide-react';
import { getSiteContent } from '@/lib/content/store';
import { getSegment, segmentFee } from '@/lib/data';
import SegmentRegisterButton from '@/components/SegmentRegisterButton';
import RegisteredTeams from '@/components/RegisteredTeams';
import SegmentBackdrop from '@/components/SegmentBackdrop';
import PrizeList from '@/components/PrizeList';
import { SegmentSoonPage } from '@/components/SegmentLock';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const content = await getSiteContent();
  return content.segments.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const segment = getSegment(await getSiteContent(), slug);
  return { title: segment?.announced ? `${segment.shortTitle} | LU CSE FEST 2027` : 'Segment | LU CSE FEST 2027' };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const content = await getSiteContent();
  const s = getSegment(content, slug);
  if (!s) notFound();
  // Not announced yet (admin switch): show nothing about it
  if (!s.announced) return <SegmentSoonPage />;

  const specs = [
    { label: 'Date', value: s.date },
    { label: 'Time', value: s.time },
    { label: 'Venue', value: s.venue },
    { label: 'Team', value: s.teamSize },
    { label: 'Entry Fee', value: segmentFee(content, s), mono: true },
    { label: 'Deadline', value: s.regDeadline, mono: true },
  ].filter((x) => x.value);

  return (
    <div className="relative min-h-screen pt-32 pb-24 px-4 bg-[#0D0F1A] overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[520px] rounded-full blur-[160px] opacity-20" style={{ background: s.accent }} />

      <div className="relative max-w-5xl mx-auto">
        <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-400 hover:text-[#F5A623] transition-colors mb-8">
          <ArrowLeft size={14} /> All Segments
        </Link>

        {/* ── Hero ── */}
        <header className="lux-card rounded-[32px] p-6 sm:p-12 overflow-hidden min-h-[260px] sm:min-h-[300px] flex flex-col justify-center" style={{ ['--lux-accent' as string]: s.accent }}>
          <SegmentBackdrop segment={s} variant="hero" className="-z-10" />
          <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ color: s.accent, background: `${s.accent}14` }}>
                  {s.categoryLabel}
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-white font-display leading-[1.05]">{s.title}</h1>            </div>

            <div className="lg:text-right">
              <span className="block text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500">Prize Pool</span>
              <span className="block text-2xl sm:text-3xl font-black font-mono lux-gold mt-1">{s.prizePool}</span>
              <div className="mt-5 flex flex-col sm:flex-row lg:justify-end gap-3">
                <SegmentRegisterButton segment={s} className="w-full lg:w-auto px-7 py-3.5" />
                {s.rulebookUrl && (
                  <a
                    href={s.rulebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost inline-flex items-center justify-center gap-2 w-full lg:w-auto px-6 py-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap"
                  >
                    <FileText size={15} /> Rulebook
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ── Specs ── */}
        <dl className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {specs.map((x) => (
            <div key={x.label} className="lux-spec">
              <dt>{x.label}</dt>
              <dd className={x.mono ? 'font-mono' : ''}>{x.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── Prizes (compact) ── */}
          <PrizeList prizes={s.prizes} pool={s.prizePool} className="lg:col-span-2 self-start" />

          <aside className="space-y-5">
            {s.highlights.length > 0 && (
              <section className="lux-card rounded-[28px] p-6" style={{ ['--lux-accent' as string]: s.accent }}>
                <h2 className="flex items-center gap-2 text-sm font-bold text-white font-display mb-4">
                  <Sparkles size={15} style={{ color: s.accent }} /> Key Facts
                </h2>
                <ul className="space-y-3">
                  {s.highlights.map((h, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-300 leading-relaxed">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: s.accent }} />
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="lux-card rounded-[28px] p-6" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
              <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-slate-500">Coordinator</span>
              <p className="mt-2 text-base font-bold text-white font-display">{s.coordinator.name}</p>
              {s.coordinator.phone && (
                <a href={`tel:${s.coordinator.phone.replace(/\s/g, '')}`} className="mt-3 inline-flex items-center gap-2 text-sm font-mono text-[#F5A623] hover:underline">
                  <Phone size={14} /> {s.coordinator.phone}
                </a>
              )}
            </section>
          </aside>
        </div>

        {s.showTeams && (
          <div className="mt-12">
            <RegisteredTeams segment={s.slug} accent={s.accent} />
          </div>
        )}
      </div>
    </div>
  );
}
