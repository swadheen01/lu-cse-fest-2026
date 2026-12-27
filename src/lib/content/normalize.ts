import { syncIupcDates } from './iupcDates';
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
  type CommitteeMember,
  type IupcSelectedRow,
  type IupcTeamInfo,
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

/** Only http(s) links or site-relative paths; anything else becomes ''. */
const safeUrl = (v: unknown) => {
  const s = typeof v === 'string' ? v.trim().slice(0, 500) : '';
  return /^https?:\/\//i.test(s) || /^\/(?!\/)/.test(s) ? s : '';
};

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
    // 'Flagship' was renamed to 'National'; migrate older saved content
    categoryLabel: raw.categoryLabel === 'Flagship' ? 'National' : str(raw.categoryLabel, base.categoryLabel, 40),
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
    // Missing on content saved before this switch existed → default (IUPC on, others off)
    announced: bool(raw.announced, base.announced),
    paymentNumber: str(raw.paymentNumber, base.paymentNumber, 30),
    prizePool: str(raw.prizePool, base.prizePool, 40),
    prizes,
    highlights: strList(raw.highlights, base.highlights, 12, 240),
    coordinator: { name: str(coord.name, base.coordinator.name, 80), phone: str(coord.phone, base.coordinator.phone, 30) },
    // Missing on content saved before per-segment rulebooks existed → default link
    rulebookUrl: typeof raw.rulebookUrl === 'string' ? safeUrl(raw.rulebookUrl) : base.rulebookUrl,
    isFlagship: bool(raw.isFlagship, base.isFlagship),
  };
}

export function normalizeContent(raw: unknown): SiteContent {
  const d = DEFAULT_CONTENT;
  if (!isObj(raw)) return syncIupcDates(structuredClone(d));

  const f = isObj(raw.fest) ? raw.fest : {};
  const socials = isObj(f.socials) ? f.socials : {};
  const iupc = isObj(raw.iupc) ? raw.iupc : {};

  // v2 (Dec 2026): only IUPC pre-registration is open; every other segment starts as "Coming soon".
  // Applied once to content saved before v2 — after the admin saves, their choices are kept.
  const version = num(raw.contentVersion, 1, 1, 1000);
  const legacy = version < 2;
  // v3 (Dec 2026): official IUPC info — new registration timeline, BDT 4,500 / 6,000 fees,
  // BDT 1,51,000 prize pool, rulebook & judges TBA. Applied once to older saved content.
  const preV3 = version < 3;
  const iupcDefaults = d.segments.find((s) => s.slug === 'iupc')!;
  const applyV3 = (s: Segment): Segment =>
    preV3 && s.slug === 'iupc'
      ? {
          ...s,
          entryFee: iupcDefaults.entryFee,
          regDeadline: iupcDefaults.regDeadline,
          prizePool: iupcDefaults.prizePool,
          prizes: iupcDefaults.prizes,
          highlights: iupcDefaults.highlights,
        }
      : s;

  let segments: Segment[] = d.segments;
  if (Array.isArray(raw.segments)) {
    const seen = new Set<string>();
    segments = raw.segments
      .slice(0, 40)
      .map((s) => normalizeSegment(s, isObj(s) ? d.segments.find((x) => x.slug === s.slug) : undefined))
      .filter((s): s is Segment => !!s && !seen.has(s.slug) && (seen.add(s.slug), true))
      .map((s) => (legacy && s.slug !== 'iupc' ? { ...s, registrationStatus: 'upcoming' as const } : s))
      .map(applyV3)
      .map((s) => (version < 10 ? { ...s, highlights: s.highlights.map(v10Text) } : s));
    if (version < 12) segments = v12Segments(segments, d.segments);
    if (version < 14) segments = segments.map((s) => v14Segment(s, d.segments));
    // v15 (Dec 2026): every segment is announced; FIFA, Free Fire and eFootball registration opens.
    // Applied once — other segments keep their registration status; the admin can change all of it later.
    // v16 (Dec 2026): Treasure Hunt prize pool is not decided yet; Free Fire coordinator is "MJ Raiyan" (applied once)
    if (version < 16) {
      segments = segments.map((s) =>
        s.slug === 'treasure-hunt' ? { ...s, prizePool: 'To be announced', prizes: [] }
        : s.slug === 'free-fire' && s.coordinator.name === 'Raiyan Ahmed' ? { ...s, coordinator: { ...s.coordinator, name: 'MJ Raiyan' } }
        : s,
      );
    }
    if (version < 15) {
      segments = segments.map((s) => ({
        ...s,
        announced: true,
        ...(V14_SLUGS.has(s.slug) ? { registrationMode: 'online' as const, registrationStatus: 'open' as const } : {}),
      }));
    }
  }

  const timeline: TimelineItem[] = Array.isArray(raw.timeline) && !preV3
    ? raw.timeline.filter(isObj).slice(0, 30).map((t) => ({
        date: v11Date(str(t.title, '', 100), v10Date(str(t.title, '', 100), v6Date(str(t.title, '', 100), str(t.date, '', 40), version), version), version),
        title: str(t.title, '', 100),
        description: str(t.description, '', 200),
      }))
    : d.timeline;
  // v13: three fest days (Jan 28 · 29 · 30) replace the old Day 1 / Day 2 items once
  const timelineV13 = version < 13
    ? timeline.filter((t) => !/^Day\s*\d/i.test(t.title)).concat(d.timeline.filter((t) => /^Day\s*\d/i.test(t.title)))
    : timeline;

  const cm = isObj(raw.committee) ? raw.committee : {};
  const members: CommitteeMember[] = Array.isArray(cm.members)
    ? cm.members.filter(isObj).slice(0, 80).map((m) => ({
        name: str(m.name, '', 80),
        role: str(m.role, '', 80),
        details: str(m.details, '', 120),
        photo: safeUrl(m.photo),
        link: safeUrl(m.link),
      }))
    : d.committee.members;

  const shuttle: ShuttleStop[] = Array.isArray(raw.shuttle)
    ? raw.shuttle.filter(isObj).slice(0, 30).map((s) => ({
        from: str(s.from, '', 80),
        time: v7Time(str(s.from, '', 80), str(s.time, '', 20), version),
        note: str(s.note, '', 80),
      }))
    : d.shuttle;

  // IUPC dates everywhere follow the timeline (see iupcDates.ts)
  return syncIupcDates({
    fest: {
      name: str(f.name, d.fest.name, 60),
      year: num(f.year, d.fest.year, 2000, 2100),
      tagline: str(f.tagline, d.fest.tagline, 120),
      // v13: fest moved to January 28–30, 2027 (official segment details) — applied once
      festDateISO: version < 13 ? d.fest.festDateISO : str(f.festDateISO, d.fest.festDateISO, 40),
      datesLabel: version < 13 ? d.fest.datesLabel : str(f.datesLabel, d.fest.datesLabel, 60),
      venueName: str(f.venueName, d.fest.venueName, 80),
      venueAddress: str(f.venueAddress, d.fest.venueAddress, 160),
      // v14: official poster says BDT 2,50,000+ (applied once)
      totalPrizePool: version < 14 ? d.fest.totalPrizePool : str(f.totalPrizePool, d.fest.totalPrizePool, 40),
      universities: str(f.universities, d.fest.universities, 20),
      participants: str(f.participants, d.fest.participants, 20),
      // Old placeholder contacts (saved before the real ones existed) fall back to the defaults
      contactEmail: f.contactEmail === 'csefest@lu.ac.bd' ? d.fest.contactEmail : str(f.contactEmail, d.fest.contactEmail, 120),
      contactPhone: f.contactPhone === '+880 1700-000000' ? d.fest.contactPhone : str(f.contactPhone, d.fest.contactPhone, 30),
      aboutLucc: str(f.aboutLucc, d.fest.aboutLucc, 2000),
      socials: {
        facebook: str(socials.facebook, d.fest.socials.facebook, 300),
        discord: str(socials.discord, d.fest.socials.discord, 300),
        instagram: str(socials.instagram, d.fest.socials.instagram, 300),
      },
    },
    iupc: {
      feeWithoutCoach: preV3 ? d.iupc.feeWithoutCoach : num(iupc.feeWithoutCoach, d.iupc.feeWithoutCoach),
      feeWithCoach: preV3 ? d.iupc.feeWithCoach : num(iupc.feeWithCoach, d.iupc.feeWithCoach),
      activePhase: oneOf(iupc.activePhase, ['prereg', 'registration'] as const, d.iupc.activePhase),
      slotPublication: preV3 ? d.iupc.slotPublication : v10Slot(v6Swap(str(iupc.slotPublication, d.iupc.slotPublication, 30), version), version),
      guidelines: preV3 ? d.iupc.guidelines : stripFeeGuidelines(strList(iupc.guidelines, d.iupc.guidelines, 20, 300), version),
      // Empty = sponsor not disclosed yet ("Announcing soon"). v5 clears it once (Phitron asked not to be named yet).
      // v5 cleared it; v9 brings back the presenter ("Phitron Presents") once. Admin can change or clear it.
      poweredBy: version < 9 ? d.iupc.poweredBy : typeof iupc.poweredBy === 'string' ? iupc.poweredBy.trim().slice(0, 60) : d.iupc.poweredBy,
      // Empty is allowed (= "to be announced"), so don't fall back to a default name
      judge: preV3 ? d.iupc.judge : typeof iupc.judge === 'string' ? iupc.judge.trim().slice(0, 60) : d.iupc.judge,
      // v4 published the rulebook PDF: older content gets the link once (admin can still clear/replace it)
      // v5 hides the rulebook once (empty = hidden); the admin can set the link again later
      rulebookUrl: version < 5 ? '' : typeof iupc.rulebookUrl === 'string' ? safeUrl(iupc.rulebookUrl) : d.iupc.rulebookUrl,
      slots: normalizeSlots(iupc.slots, d.iupc.slots),
      bkashNumbers: Array.isArray(iupc.bkashNumbers)
        ? [...new Set(iupc.bkashNumbers.filter((n): n is string => typeof n === 'string').map((n) => n.replace(/[^\d+]/g, '').slice(0, 15)).filter((n) => n.length >= 11))].slice(0, 50)
        : d.iupc.bkashNumbers,
      teamsPerNumber: Math.round(num(iupc.teamsPerNumber, d.iupc.teamsPerNumber, 1, 1000)),
      selected: v17Selected(normalizeSelected(iupc.selected, d.iupc.selected), d.iupc.selected, version),
      waiting: normalizeWaiting(iupc.waiting, d.iupc.waiting),
    },
    segments,
    timeline: timelineV13,
    marquee: preV3 ? d.marquee : v13Marquee(strList(raw.marquee, d.marquee, 20, 160).map((m) => v6Swap(m, version)), d.marquee, version)
      .map((m) => (version < 14 && m === 'Total Prize Pool: BDT 3,00,000' ? 'Total Prize Pool: BDT 2,50,000+' : m))
      .filter((m) => !(version < 16 && m === 'Treasure Hunt — BDT 20,000')),
    shuttle,
    committee: { title: str(cm.title, d.committee.title, 80), members },
    contentVersion: d.contentVersion,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt.slice(0, 40) : undefined,
  });
}

// v6: the pre-registration form shows no money info — rewrite the old default
// guideline lines that mentioned the fee (admin-written lines are kept).
// v12 (Dec 2026): segment list from "CSE Fest All Segment Details" — applied once to saved content.
// Removes segments that are not in the list, rewrites the facts (fee, team, date, prizes, key facts)
// of the listed ones, and adds the new ones. IUPC and the admin's own choices (announce, registration
// status, payment number, coordinator, venue, deadline) are kept. Segments the admin added stay at the end.
const V12_REMOVED = new Set(['pubg-mobile', 'fifa-open-challenge', 'festival-arena', 'outdoor-games']);
function v12Segments(saved: Segment[], defaults: Segment[]): Segment[] {
  const bySlug = new Map(saved.map((s) => [s.slug, s]));
  const out: Segment[] = defaults.map((def) => {
    const s = bySlug.get(def.slug);
    if (!s) return structuredClone(def);
    if (def.slug === 'iupc') return s;
    return {
      ...s,
      title: def.title, shortTitle: def.shortTitle, navLabel: def.navLabel, emoji: def.emoji,
      category: def.category, categoryLabel: def.categoryLabel, tagline: def.tagline,
      date: def.date, time: def.time, teamSize: def.teamSize, minMembers: def.minMembers, maxMembers: def.maxMembers,
      entryFee: def.entryFee, prizePool: def.prizePool, prizes: structuredClone(def.prizes), highlights: [...def.highlights],
    };
  });
  const known = new Set(defaults.map((d) => d.slug));
  return out.concat(saved.filter((s) => !known.has(s.slug) && !V12_REMOVED.has(s.slug)));
}

// v14 (Dec 2026): e-sports "Tournament Outline" + rulebooks — FIFA, eFootball and Free Fire get their
// official fee, team size, venue, prizes, key facts, coordinator, bKash number and rulebook link once.
// Announce / registration status / date / deadline stay as the admin set them.
const V14_SLUGS = new Set(['fifa', 'efootball', 'free-fire']);
function v14Segment(s: Segment, defaults: Segment[]): Segment {
  const def = V14_SLUGS.has(s.slug) ? defaults.find((x) => x.slug === s.slug) : undefined;
  if (!def) return s;
  return {
    ...s,
    venue: def.venue, teamSize: def.teamSize, minMembers: def.minMembers, maxMembers: def.maxMembers,
    entryFee: def.entryFee, paymentNumber: def.paymentNumber, prizePool: def.prizePool,
    prizes: structuredClone(def.prizes), highlights: [...def.highlights],
    coordinator: { ...def.coordinator }, rulebookUrl: def.rulebookUrl,
  };
}

// v13: marquee lines for removed segments go, the old FIFA/eFootball line is replaced by the
// current segment lines, and the fest date line moves to January 28–30 (applied once).
const V13_DROP = new Set(['FIFA Tournament & eFootball — BDT 15,000 each', 'FIFA Open Challenge — On-site — BDT 5,000', 'Festival Arena — Activities announced soon']);
function v13Marquee(list: string[], defaults: string[], version: number): string[] {
  if (version >= 13) return list;
  const out = list.filter((m) => !V13_DROP.has(m)).map((m) => m.replace('January 29–30, 2027', 'January 28–30, 2027'));
  const add = defaults.filter((m) => /^(Robotics|Free Fire|Treasure Hunt|eFootball —)/.test(m) && !out.includes(m));
  const at = out.findIndex((m) => /January 28–30, 2027/.test(m));
  out.splice(at < 0 ? out.length : at, 0, ...add);
  return out.slice(0, 20);
}

function normalizeSlots(raw: unknown, d: SiteContent['iupc']['slots']): SiteContent['iupc']['slots'] {
  if (!isObj(raw)) return structuredClone(d);
  const rows = Array.isArray(raw.rows) ? raw.rows : [];
  return {
    published: bool(raw.published, d.published),
    note: str(raw.note, '', 300),
    rows: rows
      .filter(isObj)
      .slice(0, 400)
      .map((r) => ({
        university: str(r.university, '', 160).trim(),
        slots: Math.round(num(r.slots, 0, 0, 999)),
        teams: str(r.teams, '', 1000).trim(),
      }))
      .filter((r) => r.university),
  };
}

function normalizeSelected(raw: unknown, d: SiteContent['iupc']['selected']): SiteContent['iupc']['selected'] {
  if (!isObj(raw)) return structuredClone(d);
  const rows = Array.isArray(raw.rows) ? raw.rows : [];
  return {
    published: bool(raw.published, d.published),
    note: str(raw.note, '', 300),
    rows: rows
      .filter(isObj)
      .slice(0, 600)
      .map((r) => {
        const row: IupcSelectedRow = { team: str(r.team, '', 120).trim(), university: str(r.university, '', 160).trim() };
        const info = normalizeTeamInfo(r.info);
        if (info) row.info = info;
        return row;
      })
      .filter((r) => r.team),
  };
}

/** Private coach/member details of a selected team (empty = none). */
function normalizeTeamInfo(raw: unknown): IupcTeamInfo | undefined {
  if (!isObj(raw)) return undefined;
  const c = isObj(raw.coach) ? raw.coach : {};
  const t = (v: unknown, n: number) => str(v, '', n).trim();
  const coach = { name: t(c.name, 100), designation: t(c.designation, 120), email: t(c.email, 120), whatsapp: t(c.whatsapp, 20) };
  const members = (Array.isArray(raw.members) ? raw.members : [])
    .slice(0, 3)
    .map((m) => (isObj(m) ? m : {}))
    .map((m) => ({ name: t(m.name, 100), email: t(m.email, 120), whatsapp: t(m.whatsapp, 20), tshirt: t(m.tshirt, 4), cf: t(m.cf, 24) }));
  const any = Object.values(coach).some(Boolean) || members.some((m) => Object.values(m).some(Boolean));
  return any ? { coach, members } : undefined;
}

// v17 (Dec 2026): the selected team list confirmed by the universities is added and published once —
// only when no list was saved yet (an admin-made list is kept).
function v17Selected(sel: SiteContent['iupc']['selected'], d: SiteContent['iupc']['selected'], version: number): SiteContent['iupc']['selected'] {
  if (version >= 17 || sel.rows.length) return sel;
  return { ...sel, published: true, rows: structuredClone(d.rows) };
}

function normalizeWaiting(raw: unknown, d: SiteContent['iupc']['waiting']): SiteContent['iupc']['waiting'] {
  if (!isObj(raw)) return structuredClone(d);
  const rows = Array.isArray(raw.rows) ? raw.rows : [];
  return {
    published: bool(raw.published, d.published),
    note: str(raw.note, '', 300),
    rows: rows
      .filter(isObj)
      .slice(0, 400)
      .map((r) => ({ serial: str(r.serial, '', 12).trim(), university: str(r.university, '', 160).trim() }))
      .filter((r) => r.university),
  };
}

const OLD_FEE_GUIDELINES: Record<string, string> = {
  'Pre-registration (11–17 December 2026) is free — no payment is needed at this stage.': 'Pre-registration runs 12–18 December 2026.',
  'Pre-registration runs 11–17 December 2026.': 'Pre-registration runs 12–18 December 2026.',
  'Each team has 3 contestants. A faculty coach is optional and changes the entry fee (BDT 4,500 without coach · BDT 6,000 with coach).': 'Each team has 3 contestants. A faculty coach is optional.',
  'Slot allocation is announced on 19 December 2026. Teams that get a slot complete final registration (20–25 December 2026) by paying the fee.': 'Slot allocation is announced on 20 December 2026. Teams that get a slot complete final registration (20–25 December 2026).',
};
// v8: coach details are required at pre-registration — rewrite the old default line once.
const V8_GUIDELINES: Record<string, string> = {
  'Each team has 3 contestants. A faculty coach is optional.': 'Each team has 3 contestants and 1 coach. Coach details are required for pre-registration.',
};
function stripFeeGuidelines(list: string[], version: number): string[] {
  const v6 = version < 6 ? list.map((g) => OLD_FEE_GUIDELINES[g] ?? g) : list;
  const v8 = version < 8 ? v6.map((g) => V8_GUIDELINES[g] ?? g) : v6;
  return version < 10 ? v8.map(v10Text) : v8;
}

// v10 (22 Dec 2026): IUPC slot allocation moved from 20 to 23 December 2026.
// Only the old default date/wording is changed, once; final registration dates stay.
const v10Text = (t: string) =>
  t.replace('Slot allocation is announced on 20 December 2026', 'Slot allocation is announced on 23 December 2026')
    .replace('Slot allocation announced on 20 December 2026', 'Slot allocation announced on 23 December 2026');
const v10Slot = (v: string, version: number) => (version < 10 && v === 'Dec 20, 2026' ? 'Dec 23, 2026' : v);
// v11 (25 Dec 2026): IUPC final registration opens on 26 December 2026 (user request).
// Applied once to older saved content; after the next admin save the admin's value is kept.
function v11Date(title: string, date: string, version: number): string {
  return version < 11 && title === 'IUPC Final Registration Opens' ? 'Dec 26, 2026' : date;
}

function v10Date(title: string, date: string, version: number): string {
  return version < 10 && title === 'IUPC Slot Allocation' && date === 'Dec 20, 2026' ? 'Dec 23, 2026' : date;
}

// v6 (Dec 2026): official IUPC dates moved — pre-registration 12–18 Dec, slot
// allocation 20 Dec. Only the old default values are replaced, once.
const V6_TIMELINE: Record<string, [string, string]> = {
  'IUPC Pre-Registration Opens': ['Dec 11, 2026', 'Dec 12, 2026'],
  'IUPC Pre-Registration Closes': ['Dec 17, 2026', 'Dec 18, 2026'],
  'IUPC Slot Allocation': ['Dec 19, 2026', 'Dec 20, 2026'],
};
function v6Date(title: string, date: string, version: number): string {
  const m = V6_TIMELINE[title];
  return version < 6 && m && date === m[0] ? m[1] : date;
}
const V6_TEXT: Record<string, string> = {
  'Dec 19, 2026': 'Dec 20, 2026',
  'IUPC — BDT 1,51,000 — Pre-Registration 11–17 Dec 2026': 'IUPC — BDT 1,51,000 — Pre-Registration 12–18 Dec 2026',
};
function v6Swap(v: string, version: number): string {
  return version < 6 ? (V6_TEXT[v] ?? v) : v;
}

// v7: shuttle times aren't final — clear the old placeholder times once, so the
// timetable shows "Will be announced soon". Times typed in later are kept.
const V7_OLD_SHUTTLE: Record<string, string> = {
  'Ambarkhana Point': '7:00 AM',
  'Subidbazar': '7:10 AM',
  'Rikabibazar': '7:20 AM',
  'Humayun Rashid Chattar': '7:30 AM',
  'Sylhet Railway Station': '7:45 AM',
  'Kadamtoli Bus Terminal': '8:00 AM',
  'LU Campus (Arrival)': '8:30 AM',
};
function v7Time(from: string, time: string, version: number): string {
  return version < 7 && V7_OLD_SHUTTLE[from] === time ? '' : time;
}
