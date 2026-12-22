import type { Metadata } from 'next';
import Image from 'next/image';
import Link from '@/components/AppLink';
import { ArrowLeft, Building2, GraduationCap, MapPin, Code2 } from 'lucide-react';
import { DEVELOPER } from '@/lib/developer';
import { FacebookIcon, GithubIcon, LinkedinIcon } from '@/components/SocialIcons';

export const metadata: Metadata = {
  title: `${DEVELOPER.name} · Developer`,
  description: `${DEVELOPER.name}, ${DEVELOPER.departmentShort}, ${DEVELOPER.university}: designer and developer of the LU CSE FEST 2027 website.`,
};

const ICONS = { facebook: FacebookIcon, github: GithubIcon, linkedin: LinkedinIcon } as const;

export default function DeveloperPage() {
  const facts = [
    { Icon: GraduationCap, label: 'Department', value: DEVELOPER.department },
    { Icon: Building2, label: 'University', value: DEVELOPER.university },
    { Icon: MapPin, label: 'Location', value: DEVELOPER.city },
  ];

  return (
    <div className="relative min-h-screen pt-28 sm:pt-36 pb-20 px-4 bg-[var(--bg-primary)] overflow-hidden">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full blur-[150px] opacity-20"
        style={{ background: 'radial-gradient(circle, #F5A623, #1E4BAE 60%, transparent)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-5xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 mb-8 text-xs font-mono font-bold uppercase tracking-[0.18em] text-slate-500 hover:text-[#F5A623] transition-colors">
          <ArrowLeft size={14} /> Home
        </Link>

        <div className="grid gap-8 lg:gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start">
          {/* Full photo */}
          <div className="dev-photo max-w-sm w-full mx-auto md:max-w-none">
            <Image
              src={DEVELOPER.photo}
              alt={DEVELOPER.name}
              width={DEVELOPER.photoWidth}
              height={DEVELOPER.photoHeight}
              priority
            />
          </div>

          {/* Info */}
          <div className="dev-panel">
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#38BDF8]">{'// Website developer'}</p>
            <h1 className="dev-title-name dev-sig-name font-brand mt-3">{DEVELOPER.name}</h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Designed &amp; developed the LU CSE FEST 2027 website.
            </p>

            <dl className="mt-6">
              {facts.map(({ Icon, label, value }) => (
                <div key={label} className="dev-fact">
                  <Icon size={18} className="mt-0.5 shrink-0 text-[#F5A623]" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-slate-500">{label}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{value}</dd>
                  </div>
                </div>
              ))}
              <div className="dev-fact">
                <Code2 size={18} className="mt-0.5 shrink-0 text-[#F5A623]" aria-hidden="true" />
                <div>
                  <dt className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-slate-500">This site is built with</dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {DEVELOPER.stack.map((s) => <span key={s} className="dev-chip">{s}</span>)}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {DEVELOPER.links.map(({ key, label, href, brand }) => {
                const Icon = ICONS[key];
                return (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dev-social"
                    style={{ ['--brand' as string]: brand }}
                  >
                    <Icon size={16} /> {label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
