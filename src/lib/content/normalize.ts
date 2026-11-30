import {
  DEFAULT_CONTENT,
  blankSegment,
  slugify,
  type PrizeRow,
  type Segment,
  type SegmentCategory,
  type SiteContent,
  type TimelineItem,
  type ShuttleStop,
  type RegistrationMode,
  type RegistrationStatus,
} from '@/lib/data';

/**
 * Coerce untrusted JSON (from disk or an admin PUT) into a valid SiteContent.
 * Unknown keys are dropped, missing keys fall back to defaults, strings are
 * length-capped. Never throws.
 */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

const str = (v: unknown, fallback: string, max = 500) =>
  typeof v === 'string' ? v.slice(0, max) : fallback;
const num = (v: unknown, fallback: number, min = 0, max = 10_000_000) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;
const strList = (v: unknown, fallback: string[], maxItems = 30, maxLen = 300) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, maxItems).map((x) => (x as string).slice(0, maxLen)) : fallback;
const hex = (v: unknown, fallback: string) =>
  typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;

const CATEGORIES: readonly SegmentCategory[] = ['national', 'divisional', 'esports', 'festival'];
const MODES: readonly RegistrationMode[] = ['online', 'onsite', 'none'];
const STATUSES: readonly RegistrationStatus[] = ['open', 'closed', 'upcoming'];

function normalizeSegment(raw: unknown, fallback?: Segment): Segment | null {
  if (!isObj(raw)) return null;
  const base = fallback ?? blankSegment(str(raw.title, 'New Segment', 160));
  const slug = slugify(str(raw.slug, base.slug, 60)) || base.slug;
  if (!slug) return null;
  const prizes: PrizeRow[] = Array.isArray(raw.prizes)
    ? raw.prizes
        .filter(isObj)
        .slice(0, 30)
        .map((p) => ({ position: str(p.position, '', 80), amount: str(p.amount, '', 40) }))
    : base.prizes;
  const coord = isObj(raw.coordinator) ? raw.coordinator : {};
  const minMembers = num(raw.minMembers, base.minMembers, 1, 20);
  return {
    slug,
    title: str(raw.title, base.title, 160),
    shortTitle: str(raw.shortTitle, base.shortTitle, 60),
    navLabel: str(raw.navLabel, base.navLabel, 16),
    showInNav: bool(raw.showInNav, base.showInNav),
    emoji: str(raw.emoji, base.emoji, 8),
    category: oneOf(raw.category, CATEGORIES, base.category),
    categoryLabel: str(raw.categoryLabel, base.categoryLabel, 40),
    accent: hex(raw.accent, base.accent),
    tagline: str(raw.tagline, base.tagline, 120),
    date: str(raw.date, base.date, 60),
    time: str(raw.time, base.time, 60),
    venue: str(raw.venue, base.venue, 120),
    teamSize: str(raw.teamSize, base.teamSize, 60),
    minMembers,
    maxMembers: Math.max(minMembers, num(raw.maxMembers, base.maxMembers, 1, 20)),
    entryFee: str(raw.entryFee, base.entryFee, 60),
    regDeadline: str(raw.regDeadline, base.regDeadline, 60),
    registrationMode: oneOf(raw.registrationMode, MODES, base.registrationMode),
    registrationStatus: oneOf(raw.registrationStatus, STATUSES, base.registrationStatus),
    showTeams: bool(raw.showTeams, base.showTeams),
    paymentNumber: str(raw.paymentNumber, base.paymentNumber, 30),
    prizePool: str(raw.prizePool, base.prizePool, 40),
    prizes,
    highlights: strList(raw.highlights, base.highlights, 12, 240),
    coordinator: { name: str(coord.name, base.coordinator.name, 80), phone: str(coord.phone, base.coordinator.phone, 30) },
    isFlagship: bool(raw.isFlagship, base.isFlagship),
  };
}

export function normalizeContent(raw: unknown): SiteContent {
  const d = DEFAULT_CONTENT;
  if (!isObj(raw)) return structuredClone(d);

  const f = isObj(raw.fest) ? raw.fest : {};
  const socials = isObj(f.socials) ? f.socials : {};
  const iupc = isObj(raw.iupc) ? raw.iupc : {};

  let segments: Segment[] = d.segments;
  if (Array.isArray(raw.segments)) {
    const seen = new Set<string>();
    segments = raw.segments
      .slice(0, 40)
      .map((s) => normalizeSegment(s, isObj(s) ? d.segments.find((x) => x.slug === s.slug) : undefined))
      .filter((s): s is Segment => !!s && !seen.has(s.slug) && (seen.add(s.slug), true));
  }

  const timeline: TimelineItem[] = Array.isArray(raw.timeline)
    ? raw.timeline.filter(isObj).slice(0, 30).map((t) => ({
        date: str(t.date, '', 40),
        title: str(t.title, '', 100),
        description: str(t.description, '', 200),
      }))
    : d.timeline;

  const shuttle: ShuttleStop[] = Array.isArray(raw.shuttle)
    ? raw.shuttle.filter(isObj).slice(0, 30).map((s) => ({
        from: str(s.from, '', 80),
        time: str(s.time, '', 20),
        note: str(s.note, '', 80),
      }))
    : d.shuttle;

  return {
    fest: {
      name: str(f.name, d.fest.name, 60),
      year: num(f.year, d.fest.year, 2000, 2100),
      tagline: str(f.tagline, d.fest.tagline, 120),
      festDateISO: str(f.festDateISO, d.fest.festDateISO, 40),
      datesLabel: str(f.datesLabel, d.fest.datesLabel, 60),
      venueName: str(f.venueName, d.fest.venueName, 80),
      venueAddress: str(f.venueAddress, d.fest.venueAddress, 160),
      totalPrizePool: str(f.totalPrizePool, d.fest.totalPrizePool, 40),
      universities: str(f.universities, d.fest.universities, 20),
      participants: str(f.participants, d.fest.participants, 20),
      contactEmail: str(f.contactEmail, d.fest.contactEmail, 120),
      contactPhone: str(f.contactPhone, d.fest.contactPhone, 30),
      socials: {
        facebook: str(socials.facebook, d.fest.socials.facebook, 300),
        discord: str(socials.discord, d.fest.socials.discord, 300),
        instagram: str(socials.instagram, d.fest.socials.instagram, 300),
      },
    },
    iupc: {
      feeWithoutCoach: num(iupc.feeWithoutCoach, d.iupc.feeWithoutCoach),
      feeWithCoach: num(iupc.feeWithCoach, d.iupc.feeWithCoach),
      activePhase: oneOf(iupc.activePhase, ['prereg', 'registration'] as const, d.iupc.activePhase),
      slotPublication: str(iupc.slotPublication, d.iupc.slotPublication, 30),
      guidelines: strList(iupc.guidelines, d.iupc.guidelines, 20, 300),
      poweredBy: str(iupc.poweredBy, d.iupc.poweredBy, 60),
      judge: str(iupc.judge, d.iupc.judge, 60),
    },
    segments,
    timeline,
    marquee: strList(raw.marquee, d.marquee, 20, 160),
    shuttle,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt.slice(0, 40) : undefined,
  };
}
