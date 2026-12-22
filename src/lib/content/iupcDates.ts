// IUPC dates come from the master timeline (Admin → Timeline). Every other place that
// shows an IUPC date (slot allocation date, deadline, highlights, guidelines, marquee,
// buttons) is rewritten from it here, so the website never shows two different dates.
// Safe for client and server.
import type { SiteContent } from '@/lib/data';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

interface D { day: number; month: number; year: number; raw: string }

function parse(raw: string | undefined): D | null {
  if (!raw) return null;
  const m = raw.trim().match(/^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (!m) return null;
  const month = MONTHS.findIndex((n) => n.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3)));
  return month < 0 ? null : { day: +m[2], month, year: +m[3], raw: raw.trim() };
}

const short = (n: number) => MONTHS[n].slice(0, 3);
/** "21 December 2026" */
export const dmy = (d: D) => `${d.day} ${MONTHS[d.month]} ${d.year}`;
/** "December 21, 2026" */
const mdy = (d: D) => `${MONTHS[d.month]} ${d.day}, ${d.year}`;

/** "12–21 December 2026" · "25 December 2026 – 2 January 2027" (shortMonth: "12–21 Dec 2026") */
function range(a: D, b: D, shortMonth = false): string {
  const mo = shortMonth ? short : (n: number) => MONTHS[n];
  if (a.year === b.year && a.month === b.month) return `${a.day}–${b.day} ${mo(a.month)} ${a.year}`;
  if (a.year === b.year) return `${a.day} ${mo(a.month)} – ${b.day} ${mo(b.month)} ${a.year}`;
  return `${a.day} ${mo(a.month)} ${a.year} – ${b.day} ${mo(b.month)} ${b.year}`;
}

export function iupcTimeline(c: Pick<SiteContent, 'timeline'>) {
  const find = (re: RegExp) => parse(c.timeline.find((t) => re.test(t.title))?.date);
  return {
    preOpen: find(/pre-?registration opens/i),
    preClose: find(/pre-?registration closes/i),
    slot: find(/slot allocation/i),
    finalOpen: find(/final registration opens/i),
    finalClose: find(/final registration closes/i),
  };
}

/** End of that day in Bangladesh (UTC+6). */
const endOf = (d: D) => Date.UTC(d.year, d.month, d.day, 23, 59, 59) - 6 * 3600_000;
const startOf = (d: D) => Date.UTC(d.year, d.month, d.day) - 6 * 3600_000;

/** Which IUPC registration phase is open right now (Admin: Active phase + IUPC registration Open). */
export function iupcState(c: SiteContent, now = Date.now()) {
  const seg = c.segments.find((s) => s.slug === 'iupc');
  const regOpen = seg?.registrationStatus === 'open';
  const t = iupcTimeline(c);
  return {
    preOpen: c.iupc.activePhase === 'prereg' && regOpen,
    finalOpen: c.iupc.activePhase === 'registration' && regOpen,
    /** Final registration's closing day has passed (and it is not open) → plain "Closed". */
    finalEnded: !regOpen && !!t.finalClose && now > endOf(t.finalClose),
    /** "25 December 2026" while that day is still ahead, else ''. */
    finalOpensOn: t.finalOpen && now < startOf(t.finalOpen) ? dmy(t.finalOpen) : '',
    finalOpenRaw: t.finalOpen?.raw ?? '',
  };
}

/** Rewrites every IUPC date mention from the timeline. Lines without a date are left alone. */
export function syncIupcDates(c: SiteContent): SiteContent {
  const t = iupcTimeline(c);
  const pre = t.preOpen && t.preClose ? range(t.preOpen, t.preClose) : '';
  const fin = t.finalOpen && t.finalClose ? range(t.finalOpen, t.finalClose) : '';
  const slot = t.slot ? dmy(t.slot) : '';
  const hasDate = (s: string) => /\d/.test(s);

  const seg = c.segments.find((s) => s.slug === 'iupc');
  const preActive = c.iupc.activePhase === 'prereg' && seg?.registrationStatus !== 'closed';

  const highlight = (line: string) => {
    if (!hasDate(line)) return line;
    if (/final registration/i.test(line) && fin) return `Final registration (with fee): ${fin}.`;
    if (/slot allocation/i.test(line) && slot) return `Slot allocation announced on ${slot}.`;
    if (/pre-?registration/i.test(line) && pre) return `Free pre-registration: ${pre}.`;
    return line;
  };
  const guideline = (line: string) => {
    if (/^pre-?registration runs/i.test(line) && pre) return `Pre-registration runs ${pre}.`;
    if (/^slot allocation is announced/i.test(line) && slot)
      return `Slot allocation is announced on ${slot}.${fin ? ` Teams that get a slot complete final registration (${fin}).` : ''}`;
    return line;
  };
  const marqueeTail = preActive
    ? t.preOpen && t.preClose && `Pre-Registration ${range(t.preOpen, t.preClose, true)}`
    : t.finalOpen && t.finalClose && `Final Registration ${range(t.finalOpen, t.finalClose, true)}`;
  const marquee = (line: string) =>
    /^IUPC\b/i.test(line) && marqueeTail ? line.replace(/(Pre-Registration|Final Registration|Slot Allocation)\b.*\d.*$/i, marqueeTail) : line;

  const deadline = preActive ? t.preClose : t.finalClose;

  return {
    ...c,
    iupc: {
      ...c.iupc,
      slotPublication: t.slot ? t.slot.raw : c.iupc.slotPublication,
      guidelines: c.iupc.guidelines.map(guideline),
    },
    segments: c.segments.map((s) =>
      s.slug === 'iupc' ? { ...s, regDeadline: deadline ? mdy(deadline) : s.regDeadline, highlights: s.highlights.map(highlight) } : s,
    ),
    marquee: c.marquee.map(marquee),
  };
}
