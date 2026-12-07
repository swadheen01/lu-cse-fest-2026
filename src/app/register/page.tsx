'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import SegmentRegisterButton from '@/components/SegmentRegisterButton';
import { SegmentLink } from '@/components/SegmentLock';
import { registerHref, segmentFee } from '@/lib/data';

function RegisterHubContent() {
  const content = useContent();
  const searchParams = useSearchParams();
  const router = useRouter();
  const segmentParam = searchParams.get('segment');

  // Support legacy links like /register?segment=iupc
  useEffect(() => {
    if (!segmentParam) return;
    const match = content.segments.find((s) => s.slug === segmentParam);
    if (match) router.replace(registerHref(match));
  }, [segmentParam, router, content.segments]);

  return (
    <div className="relative min-h-screen pt-36 pb-24 px-4 bg-[var(--bg-primary)] overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full opacity-20 blur-[150px]" style={{ background: 'radial-gradient(circle, #F5A623, #1E4BAE 60%, transparent)' }} />

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="lux-eyebrow lux-center">Registration</span>
          <h1 className="mt-4 text-4xl sm:text-6xl font-black text-[var(--text-primary)] font-display leading-[1.05]">
            Choose Your <span className="lux-gold">Arena</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {content.segments.map((s) => {
            const body = (
              <>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ color: s.accent, background: `${s.accent}14` }}>
                  {s.categoryLabel}
                </span>
              </div>
              <h2 className="mt-5 text-xl font-black text-white font-display leading-snug">{s.shortTitle}</h2>

              <dl className="mt-5 space-y-2 text-xs font-mono">
                {[
                  ['Fee', segmentFee(content, s), 'text-[#F5A623]'],
                  ['Team', s.teamSize, 'text-slate-200'],
                  ['Prize Pool', s.prizePool, 'text-slate-200'],
                  ['Deadline', s.regDeadline, 'text-[#38BDF8]'],
                ].map(([k, v, cls]) => (
                  <div key={k} className="flex items-center justify-between gap-3 py-1.5 border-b border-white/[0.05] last:border-0">
                    <dt className="text-slate-500 uppercase tracking-wider text-[10px]">{k}</dt>
                    <dd className={`font-semibold text-right ${cls}`}>{v}</dd>
                  </div>
                ))}
              </dl>

              </>
            );
            const cardClass = 'lux-card lux-hover rounded-[28px] p-7 flex flex-col';
            const accent = { ['--lux-accent' as string]: s.accent };
            // Unannounced segments: blurred teaser; click says "Segment will be announced soon"
            if (!s.announced) {
              return (
                <SegmentLink key={s.slug} segment={s} href={registerHref(s)} overlay className={cardClass} style={accent}>
                  {body}
                  <div className="mt-auto pt-6">
                    <span className="block w-full rounded-xl py-3 text-center text-xs font-mono font-bold uppercase tracking-wider border border-white/10 text-slate-400">Register</span>
                  </div>
                </SegmentLink>
              );
            }
            return (
              <article key={s.slug} className={cardClass} style={accent}>
                {body}
                <div className="mt-auto pt-6">
                  <SegmentRegisterButton segment={s} className="w-full" />
                </div>
              </article>
            );
          })}
        </div>

        <div className="lux-card rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-[#38BDF8]/10 flex items-center justify-center text-[#38BDF8] shrink-0">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h3 className="text-base font-bold text-white font-display">Already registered?</h3>
              <p className="text-xs text-slate-400 mt-0.5">Track status and get your QR pass.</p>
            </div>
          </div>
          <Link href="/dashboard" className="btn-ghost px-6 py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider shrink-0">
            Team Dashboard →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterHubPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-36 text-center text-slate-400 font-mono">Loading…</div>}>
      <RegisterHubContent />
    </Suspense>
  );
}
