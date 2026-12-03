/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, UserRound } from 'lucide-react';
import { photoSrc, type SiteContent } from '@/lib/data';

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

/** LUCC executive committee grid — edited in Admin → Site Content → LUCC Committee. */
export default function CommitteeSection({ committee }: { committee: SiteContent['committee'] }) {
  const members = committee.members.filter((m) => m.name.trim());
  return (
    <section id="committee" className="relative px-4 py-16 sm:py-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <span className="lux-eyebrow lux-center">LUCC</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-black text-white font-display">{committee.title || 'Executive Committee'}</h2>
        </div>

        {members.length === 0 ? (
          <div className="lux-card rounded-[28px] p-8 sm:p-10 text-center" style={{ ['--lux-accent' as string]: '#38BDF8' }}>
            <div className="flex justify-center -space-x-3 mb-5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="w-12 h-12 rounded-full border-2 border-[#0D0F1A] bg-[#161D2E] flex items-center justify-center text-slate-500">
                  <UserRound size={20} />
                </span>
              ))}
            </div>
            <p className="text-sm font-semibold text-white">Committee will be announced soon.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {members.map((m, i) => {
              const card = (
                <>
                  <span className="relative mx-auto block w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[2px] bg-gradient-to-br from-[#F5A623] via-[#E8431A] to-[#38BDF8]">
                    <span className="block w-full h-full rounded-full overflow-hidden bg-[#161D2E] flex items-center justify-center">
                      {m.photo ? (
                        <img src={photoSrc(m.photo)} alt={m.name} loading="lazy" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg font-black font-display text-slate-300">{initials(m.name)}</span>
                      )}
                    </span>
                  </span>
                  <span className="mt-3 block text-sm sm:text-base font-bold text-white font-display leading-tight">{m.name}</span>
                  {m.role && <span className="mt-1 block text-[11px] font-mono font-bold uppercase tracking-wider text-[#F5A623]">{m.role}</span>}
                  {m.details && <span className="mt-1 block text-xs text-slate-400">{m.details}</span>}
                  {m.link && <ArrowUpRight size={14} className="absolute top-3 right-3 text-slate-500 group-hover:text-[#F5A623] transition-colors" />}
                </>
              );
              const cls = 'group relative lux-card rounded-2xl p-4 sm:p-5 text-center h-full block';
              return (
                <li key={`${m.name}-${i}`}>
                  {m.link ? (
                    <a href={m.link} target="_blank" rel="noopener noreferrer" className={`${cls} lux-hover`}>{card}</a>
                  ) : (
                    <div className={cls}>{card}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
