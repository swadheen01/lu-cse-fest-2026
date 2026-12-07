'use client';

import { useContent } from './ContentProvider';

export default function MarqueeTicker() {
  const { marquee, segments } = useContent();
  // Lines that name an unannounced segment stay hidden until the admin announces it
  const hidden = segments
    .filter((s) => !s.announced)
    .flatMap((s) => [s.shortTitle, s.title])
    .map((n) => n.trim().toLowerCase())
    .filter((n) => n.length > 2);
  const items = marquee.filter((m) => !hidden.some((n) => m.toLowerCase().includes(n)));
  if (items.length === 0) return null;

  return (
    <div className="relative z-20 w-full overflow-hidden border-y border-[#F5A623]/20 bg-[#0D0F1A] py-4">
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-28 bg-gradient-to-r from-[#0D0F1A] to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-28 bg-gradient-to-l from-[#0D0F1A] to-transparent z-10" />
      <div className="flex select-none">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
          {items.concat(items).map((item, idx) => (
            <div key={idx} className="flex items-center gap-10" aria-hidden={idx >= items.length}>
              <span className="text-xs sm:text-sm font-mono font-semibold tracking-wider text-slate-300">{item.replace(/^\p{Extended_Pictographic}️?\s*/u, '')}</span>
              <span className="w-1 h-1 rounded-full bg-[#F5A623] shadow-[0_0_8px_#F5A623]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
