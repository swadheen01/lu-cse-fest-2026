import { Trophy } from 'lucide-react';
import type { PrizeRow } from '@/lib/data';

const ORDINAL = /\b(\d+)(st|nd|rd|th)\b/i;

/** Merge consecutive ranked rows with the same amount: "3rd … 10th Place" → "3rd–10th Place · each". */
function groupPrizes(rows: PrizeRow[]): PrizeRow[] {
  const out: PrizeRow[] = [];
  for (let i = 0; i < rows.length; ) {
    let j = i;
    while (j + 1 < rows.length && rows[j + 1].amount === rows[i].amount && ORDINAL.test(rows[i].position) && ORDINAL.test(rows[j + 1].position)) j++;
    if (j > i) {
      const last = rows[j].position.match(ORDINAL)![0];
      out.push({ position: rows[i].position.replace(ORDINAL, (m) => `${m}–${last}`), amount: `${rows[i].amount} each` });
    } else out.push(rows[i]);
    i = j + 1;
  }
  return out;
}

/** Compact prize breakdown: small tiles, no emoji. Works in server and client components. */
export default function PrizeList({ prizes: rows, pool, className = '' }: { prizes: PrizeRow[]; pool: string; className?: string }) {
  const prizes = groupPrizes(rows);
  return (
    <section className={`lux-card rounded-2xl p-4 sm:p-5 ${className}`} style={{ ['--lux-accent' as string]: '#F5A623' }}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white font-display">
          <Trophy size={15} className="text-[#F5A623]" /> Prize Money
        </h2>
        {/\d/.test(pool) && <span className="text-xs font-mono font-bold text-[#F5A623] whitespace-nowrap">Total {pool}</span>}
      </div>
      {prizes.length > 0 ? (
        <ol className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {prizes.map((p, i) => (
            <li
              key={`${p.position}-${i}`}
              className={`rounded-xl border px-3 py-2 ${i === 0 ? 'border-[#F5A623]/45 bg-[#F5A623]/[0.07]' : 'border-white/[0.07] bg-white/[0.02]'}`}
            >
              <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 truncate" title={p.position}>{p.position}</span>
              <span className={`block mt-0.5 text-sm sm:text-base font-mono font-bold whitespace-nowrap ${i === 0 ? 'text-[#F5A623]' : 'text-white'}`}>{p.amount}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 text-xs text-slate-400">Position-wise breakdown will be announced.</p>
      )}
    </section>
  );
}
