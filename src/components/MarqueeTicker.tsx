'use client';

import { MARQUEE_ITEMS } from '@/lib/data';

export default function MarqueeTicker() {
  return (
    <div className="relative z-20 w-full overflow-hidden border-y border-[#F5A623]/25 bg-[#0D0F1A] py-3.5 shadow-md">
      {/* Edge gradient masks */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#0D0F1A] to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#0D0F1A] to-transparent z-10" />

      <div className="flex select-none">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
          {MARQUEE_ITEMS.concat(MARQUEE_ITEMS).map((item, idx) => (
            <div key={idx} className="flex items-center gap-6">
              <span className="text-xs sm:text-sm font-mono font-bold tracking-wider text-slate-200">
                {item}
              </span>
              <span className="text-[#F5A623] text-xs font-mono">◆</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}