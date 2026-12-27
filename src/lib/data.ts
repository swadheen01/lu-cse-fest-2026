// ── LU CSE FEST — Site Content Model & Defaults ─────────────────────────────
// Everything on the public site that an admin may edit lives in `SiteContent`.
// These values are the DEFAULTS. Live values are stored in
// `content/site-content.json` (written by the Admin → Site Content editor)
// and read on the server by `src/lib/content/store.ts`.
// Client components read live values with `useContent()`.

export type SegmentCategory = 'national' | 'divisional' | 'esports' | 'festival';
export type RegistrationMode = 'online' | 'onsite' | 'none';
export type RegistrationStatus = 'open' | 'closed' | 'upcoming';

export interface PrizeRow {
  position: string;
  amount: string;
}

export interface Segment {
  slug: string;
  title: string;
  shortTitle: string;
  navLabel: string;
  showInNav: boolean;
  emoji: string;
  category: SegmentCategory;
  categoryLabel: string;
  accent: string;
  tagline: string;
  date: string;
  time: string;
  venue: string;
  teamSize: string;
  minMembers: number;
  maxMembers: number;
  entryFee: string;
  regDeadline: string;
  registrationMode: RegistrationMode;
  registrationStatus: RegistrationStatus;
  /** Show the registered-team list publicly (admin switch, off by default). */
  showTeams: boolean;
  /** Publicly revealed (admin switch). Off = name/details blurred everywhere and clicks
   *  show "Segment will be announced soon"; its pages are locked too. */
  announced: boolean;
  paymentNumber: string;
  prizePool: string;
  prizes: PrizeRow[];
  highlights: string[];
  coordinator: { name: string; phone: string };
  /** Rulebook PDF link ('' = no rulebook button), e.g. /rules/LU-CSE-FEST-2027-FIFA-Rulebook.pdf */
  rulebookUrl: string;
  isFlagship: boolean;
}

export interface TimelineItem {
  date: string;
  title: string;
  description: string;
}

export interface ShuttleStop {
  from: string;
  time: string;
  note: string;
}

export interface CommitteeMember {
  name: string;
  role: string;
  /** Short line, e.g. department / batch. */
  details: string;
  /** Photo URL (https or /path). Google Drive share links are converted by photoSrc(). */
  photo: string;
  /** Optional profile link (Facebook / LinkedIn). */
  link: string;
}

export interface SiteContent {
  fest: {
    name: string;
    year: number;
    tagline: string;
    festDateISO: string; // countdown target
    datesLabel: string;
    venueName: string;
    venueAddress: string;
    totalPrizePool: string;
    universities: string;
    participants: string;
    contactEmail: string;
    contactPhone: string;
    /** About LUCC (organizer) — shown on /about. Blank line = new paragraph. */
    aboutLucc: string;
    socials: { facebook: string; discord: string; instagram: string };
  };
  iupc: {
    feeWithoutCoach: number;
    feeWithCoach: number;
    activePhase: 'prereg' | 'registration';
    slotPublication: string;
    guidelines: string[]; // shown on page 1 of the pre-registration form
    poweredBy: string; // IUPC presenter ("<logo> Presents"), '' = hidden
    judge: string; // problem setters & judges / platform ('' = "to be announced")
    rulebookUrl: string; // '' = rulebook hidden; e.g. /rules/LU-IUPC-2027-Rulebook.pdf
    /** University-wise slot allocation list (Admin → Fest & IUPC → Slot Allocation). */
    slots: IupcSlots;
    /**
     * Final registration bKash numbers (Admin → Fest & IUPC → bKash Numbers). Each team gets
     * one when it loads its pre-registration; every number takes `teamsPerNumber` teams
     * (assigned by Code.gs, kept in the "bKash Assignments" tab). Hidden from visitors.
     * Empty = everyone pays to the IUPC segment's payment number.
     */
    bkashNumbers: string[];
    teamsPerNumber: number;
    /** Teams selected by their universities for the slots; shown on /iupc with Paid / Unpaid. */
    selected: IupcSelected;
    /** Waiting list: get a slot (in serial order) if a selected university gives one up. */
    waiting: IupcWaiting;
  };
  segments: Segment[];
  timeline: TimelineItem[];
  marquee: string[];
  shuttle: ShuttleStop[];
  /** LUCC executive committee, shown on /about. Empty list = 'coming soon'. */
  committee: { title: string; members: CommitteeMember[] };
  /** Bumped when saved content needs a one-time migration (see normalize.ts). */
  contentVersion: number;
  updatedAt?: string;
}

export interface IupcSlotRow {
  university: string;
  slots: number;
  /** Optional: team names that got the slots, comma/semicolon separated */
  teams: string;
}
/** One team chosen by its university for the slot (Admin → Fest & IUPC → Selected Teams). */
export interface IupcSelectedRow {
  team: string;
  university: string;
  /**
   * Private team details from the universities' confirmation (Admin → Selected Teams CSV).
   * Never sent to visitors (publicContent strips it); /api/iupc/prereg uses it to fill the
   * final registration form.
   */
  info?: IupcTeamInfo;
}
export interface IupcTeamInfo {
  coach: { name: string; designation: string; email: string; whatsapp: string };
  members: { name: string; email: string; whatsapp: string; tshirt: string; cf: string }[];
}
export interface IupcSelected {
  /** Off = /iupc says "will be published soon" (rows are not sent to visitors) */
  published: boolean;
  note: string;
  rows: IupcSelectedRow[];
}

/** One waiting-list place (Admin → Fest & IUPC → Waiting List). */
export interface IupcWaitingRow {
  /** As given by the committee, e.g. "101"; empty = numbered by position */
  serial: string;
  university: string;
}
export interface IupcWaiting {
  /** Off = section hidden on /iupc (rows are not sent to visitors) */
  published: boolean;
  note: string;
  rows: IupcWaitingRow[];
}

/** Final registration is only for the published selected teams (when that list is on). */
export const teamKey = (team: string, university: string) =>
  `${team.trim().toLowerCase().replace(/\s+/g, ' ')}|${university.trim().toLowerCase().replace(/[^a-z0-9]/g, '')}`;

export interface IupcSlots {
  /** Off = the /iupc page shows "will be published on <slot allocation date>" (rows are not sent to visitors) */
  published: boolean;
  /** Optional line shown above the list */
  note: string;
  rows: IupcSlotRow[];
}

/**
 * Selected teams confirmed by the universities (TEAM LIST CONFIRMATION, Dec 2026). Names only:
 * coach/member details are private and are uploaded in Admin → Selected Teams (CSV), never in code.
 */
const IUPC_SELECTED_TEAMS: [string, string][] = [
  ['NSU_allgood', 'NORTH SOUTH UNIVERSITY'],
  ['NSU_NaamErDorkarKi', 'NORTH SOUTH UNIVERSITY'],
  ['NSU_HoJoBoRoLo', 'NORTH SOUTH UNIVERSITY'],
  ['CityU_Graduation_Pending', 'CITY UNIVERSITY'],
  ['MIST_Jackdaw', 'MILITARY INSTITUTE OF SCIENCE & TECHNOLOGY'],
  ['alcheMIST', 'MILITARY INSTITUTE OF SCIENCE & TECHNOLOGY'],
  ['TC_Enigma', 'TEJGAON COLLEGE'],
  ['Zero_solve', 'UNIVERSITY OF SCIENCE & TECHNOLOGY CHITTAGONG'],
  ['Aiub_Elegance', 'AMERICAN INTERNATIONAL UNIVERSITY-BANGLADESH'],
  ['AIUB_Emptyness', 'AMERICAN INTERNATIONAL UNIVERSITY-BANGLADESH'],
  ['RU_BLACK_BULLS', 'UNIVERSITY OF RAJSHAHI'],
  ['RU_Phoenix', 'UNIVERSITY OF RAJSHAHI'],
  ['AUST_Simplexity', 'AHSANULLAH UNIVERSITY OF SCIENCE AND TECHNOLOGY'],
  ['AUST_OUROBOROS', 'AHSANULLAH UNIVERSITY OF SCIENCE AND TECHNOLOGY'],
  ['SEU_Deadlock', 'SOUTHEAST UNIVERSITY'],
  ['SSTU_SAM_Coder', 'SUNAMGONJ SCIENCE & TECHNOLOGY UNIVERSITY'],
  ['UFTB_Reloaded', 'UNIVERSITY OF FRONTIER TECHNOLOGY, BANGLADESH'],
  ['PCIU_404', 'PORT CITY INTERNATIONAL UNIVERSITY'],
  ['NEUB_LastTry', 'NORTH EAST UNIVERSITY BANGLADESH'],
  ['EWU_Pudding', 'EAST WEST UNIVERSITY'],
  ['KUe_Miras_Bobo', 'KHULNA UNIVERSITY'],
  ['KU_Hollow_Purple', 'KHULNA UNIVERSITY'],
  ['KUET_BallondOr', 'KHULNA UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['KUET_Ghost', 'KHULNA UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['Team_07', 'KHULNA UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['sorry_IIUC', 'INTERNATIONAL ISLAMIC UNIVERSITY CHITTAGONG'],
  ['BUET_Silver_hawks', 'BANGLADESH UNIVERSITY OF ENGINEERING AND TECHNOLOGY'],
  ['BUET_Supernova', 'BANGLADESH UNIVERSITY OF ENGINEERING AND TECHNOLOGY'],
  ['BUET_GreyMatter', 'BANGLADESH UNIVERSITY OF ENGINEERING AND TECHNOLOGY'],
  ['BUET_Asymptotes', 'BANGLADESH UNIVERSITY OF ENGINEERING AND TECHNOLOGY'],
  ['BUET_Orion', 'BANGLADESH UNIVERSITY OF ENGINEERING AND TECHNOLOGY'],
  ['UITS_Algorithm_Overflow', 'UNIVERSITY OF INFORMATION TECHNOLOGY & SCIENCES'],
  ['Jyotichashi', 'RAJSHAHI UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['Eliminated', 'RAJSHAHI UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['Howww', 'RAJSHAHI UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['greedy_until_AC', 'RAJSHAHI UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['LuLu', 'RAJSHAHI UNIVERSITY OF ENGINEERING & TECHNOLOGY'],
  ['BUBT_Fireflies', 'BANGLADESH UNIVERSITY OF BUSINESS AND TECHNOLOGY'],
  ['BUBT_lastBite', 'BANGLADESH UNIVERSITY OF BUSINESS AND TECHNOLOGY'],
  ['Team Example', 'GREEN UNIVERSITY OF BANGLADESH'],
  ['Ruhan Azad Fan Club', 'GREEN UNIVERSITY OF BANGLADESH'],
  ['GUB_Dragons', 'GREEN UNIVERSITY OF BANGLADESH'],
  ['PUC_WILDCARD', 'PREMIER UNIVERSITY'],
  ['SIU_Deadlock', 'SYLHET INTERNATIONAL UNIVERSITY'],
  ['Three pointers', 'JAGANNATH UNIVERSITY'],
  ['SEC_HardCode', 'SYLHET ENGINEERING COLLEGE'],
];

// ── Helpers (safe on server and client) ─────────────────────────────────────
/** What visitors' browsers get: an unpublished IUPC slot list is left out of the page data. */
export function publicContent(c: SiteContent): SiteContent {
  // bKash numbers are given to each team privately (one number per 10 teams)
  const iupc = { ...c.iupc, bkashNumbers: [] };
  if (!c.iupc.slots.published) iupc.slots = { ...c.iupc.slots, rows: [] };
  // Team details (emails, phones) never leave the server
  iupc.selected = { ...c.iupc.selected, rows: c.iupc.selected.published ? c.iupc.selected.rows.map(({ team, university }) => ({ team, university })) : [] };
  if (!c.iupc.waiting.published) iupc.waiting = { ...c.iupc.waiting, rows: [] };
  return { ...c, iupc };
}

export function formatBDT(n: number): string {
  // South-Asian grouping: 1,49,000
  return `BDT ${Math.round(n).toLocaleString('en-IN')}`;
}

export function iupcFees(c: SiteContent) {
  const without = formatBDT(c.iupc.feeWithoutCoach);
  const withC = formatBDT(c.iupc.feeWithCoach);
  return {
    withoutCoachLabel: without,
    withCoachLabel: withC,
    short: `${without} – ${withC.replace('BDT ', '')} / team`,
  };
}

/** Fee string as displayed (IUPC is derived from its numeric settings). */
export function segmentFee(c: SiteContent, s: Segment): string {
  return s.slug === 'iupc' ? iupcFees(c).short : s.entryFee;
}

export const segmentHref = (s: Pick<Segment, 'slug'>) => (s.slug === 'iupc' ? '/iupc' : `/events/${s.slug}`);
export const registerHref = (s: Pick<Segment, 'slug'>) => `/register/${s.slug}`;
export const getSegment = (c: SiteContent, slug: string) => c.segments.find((s) => s.slug === slug);

export const CATEGORY_META: Record<SegmentCategory, { label: string; color: string }> = {
  national: { label: 'National', color: '#F5A623' },
  divisional: { label: 'Divisional', color: '#38BDF8' },
  esports: { label: 'E-Sports', color: '#A855F7' },
  festival: { label: 'Outdoor', color: '#10B981' },
};

/** Turn a Google Drive share link into a direct image URL; other URLs pass through. */
export function photoSrc(url: string): string {
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{10,})/);
  return m ? `https://lh3.googleusercontent.com/d/${m[1]}` : url;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
}

/** Segments whose forms ask no institution (or student ID); the server accepts them without one. */
export const NO_INSTITUTION_SLUGS: readonly string[] = ['fifa', 'efootball', 'free-fire'];

export function blankSegment(title = 'New Segment'): Segment {
  return {
    slug: slugify(title),
    title,
    shortTitle: title,
    navLabel: title.toUpperCase().slice(0, 12),
    showInNav: false,
    emoji: '✨',
    category: 'festival',
    categoryLabel: 'Outdoor Sports',
    accent: '#38BDF8',
    tagline: '',
    date: 'January 28, 2027',
    time: 'TBA',
    venue: 'Leading University',
    teamSize: 'Individual',
    minMembers: 1,
    maxMembers: 1,
    entryFee: 'TBA',
    regDeadline: 'TBA',
    registrationMode: 'online',
    registrationStatus: 'upcoming',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: false,
    paymentNumber: '',
    prizePool: 'TBA',
    prizes: [],
    highlights: [],
    coordinator: { name: 'To be announced', phone: '' },
    rulebookUrl: '',
    isFlagship: false,
  };
}

// ── Defaults ────────────────────────────────────────────────────────────────
export const DEFAULT_CONTENT: SiteContent = {
  fest: {
    name: 'LU CSE FEST',
    year: 2027,
    tagline: 'Where Sylhet Codes.',
    festDateISO: '2027-01-28T09:00:00+06:00',
    datesLabel: 'January 28–30, 2027',
    venueName: 'Leading University',
    venueAddress: 'Ragib Nagar, South Surma, Sylhet, Bangladesh',
    totalPrizePool: 'BDT 2,50,000+',
    universities: '50+',
    participants: '1,000+',
    contactEmail: 'lucc@lus.ac.bd',
    contactPhone: '+880 1312-923125',
    aboutLucc:
      'Leading University Computer Club (LUCC) is the student computing club of the Department of Computer Science & Engineering, Leading University, Sylhet.\n\nLUCC organizes LU CSE FEST together with the department — bringing students together through programming contests, tech events, workshops and e-sports.',
    socials: {
      facebook: 'https://facebook.com',
      discord: 'https://discord.gg',
      instagram: 'https://instagram.com',
    },
  },
  iupc: {
    feeWithoutCoach: 4500,
    feeWithCoach: 6000,
    activePhase: 'prereg',
    slotPublication: 'Dec 25, 2026',
    guidelines: [
      'Pre-registration runs 12–18 December 2026.',
      'Each team has 3 contestants and 1 coach. Coach details are required for pre-registration.',
      'Use active WhatsApp numbers and email addresses — all updates are sent there.',
      "Enter each member's correct Codeforces handle.",
      'Slot allocation is announced on 23 December 2026. Teams that get a slot complete final registration (20–25 December 2026).',
      'Submitting false information may lead to disqualification.',
    ],
    poweredBy: 'Phitron', // shown as "Phitron Presents" on every IUPC spot
    judge: '',
    rulebookUrl: '', // '' = rulebook hidden; set e.g. /rules/LU-IUPC-2027-Rulebook.pdf in admin
    slots: { published: false, note: '', rows: [] },
    bkashNumbers: [],
    teamsPerNumber: 10,
    selected: { published: true, note: '', rows: IUPC_SELECTED_TEAMS.map(([team, university]) => ({ team, university })) },
    // Committee's waiting list (Dec 2026) — Admin → Fest & IUPC → IUPC Waiting List to edit
    waiting: {
      published: true,
      note: '',
      rows: [
        { serial: '101', university: 'INTERNATIONAL UNIVERSITY OF BUSINESS AGRICULTURE & TECHNOLOGY' },
        { serial: '102', university: 'NORTH SOUTH UNIVERSITY' },
        { serial: '103', university: 'KHULNA UNIVERSITY OF ENGINEERING & TECHNOLOGY' },
        { serial: '104', university: 'SYLHET ENGINEERING COLLEGE' },
        { serial: '105', university: 'UNITED INTERNATIONAL UNIVERSITY' },
        { serial: '106', university: 'AHSANULLAH UNIVERSITY OF SCIENCE AND TECHNOLOGY' },
        { serial: '107', university: 'METROPOLITAN UNIVERSITY' },
        { serial: '108', university: 'ISLAMIC UNIVERSITY OF TECHNOLOGY' },
        { serial: '109', university: 'KHULNA UNIVERSITY' },
        { serial: '110', university: 'UNIVERSITY OF DHAKA' },
        { serial: '111', university: 'CHITTAGONG UNIVERSITY OF ENGINEERING AND TECHNOLOGY' },
        { serial: '112', university: 'AMERICAN INTERNATIONAL UNIVERSITY-BANGLADESH' },
        { serial: '113', university: 'MILITARY INSTITUTE OF SCIENCE & TECHNOLOGY' },
        { serial: '114', university: 'UNIVERSITY OF CHITTAGONG' },
        { serial: '115', university: 'BRAC UNIVERSITY' },
        { serial: '116', university: 'GREEN UNIVERSITY OF BANGLADESH' },
        { serial: '117', university: 'COMILLA UNIVERSITY' },
        { serial: '118', university: 'MAWLANA BHASHANI SCIENCE & TECHNOLOGY UNIVERSITY' },
        { serial: '119', university: 'JASHORE UNIVERSITY OF SCIENCE AND TECHNOLOGY' },
        { serial: '120', university: 'EAST WEST UNIVERSITY' },
        { serial: '121', university: 'DAFFODIL INTERNATIONAL UNIVERSITY' },
        { serial: '122', university: 'NORTH SOUTH UNIVERSITY' },
        { serial: '123', university: 'KHULNA UNIVERSITY OF ENGINEERING & TECHNOLOGY' },
        { serial: '124', university: 'UNIVERSITY OF RAJSHAHI' },
        { serial: '125', university: 'VARENDRA UNIVERSITY' },
      ],
    },
  },
  segments: [
    {
      slug: 'iupc',
      title: 'Inter-University Programming Contest (IUPC)',
      shortTitle: 'IUPC',
      navLabel: 'IUPC',
      showInNav: true,
      emoji: '💻',
      category: 'national',
      categoryLabel: 'National',
      accent: '#F5A623',
      tagline: '5 Hours. Pure Code. No Limits.',
      date: 'January 30, 2027',
      time: '9:00 AM – 2:00 PM',
      venue: 'CS Lab Complex, Leading University',
      teamSize: '3 Contestants (+1 Coach optional)',
      minMembers: 3,
      maxMembers: 3,
      entryFee: 'BDT 4,500 – 6,000 / team',
      regDeadline: 'December 18, 2026',
      registrationMode: 'online',
      registrationStatus: 'open',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '',
      prizePool: 'BDT 1,51,000',
      prizes: [
        { position: 'Champion', amount: 'BDT 50,000' },
        { position: '1st Runner-up', amount: 'BDT 30,000' },
        { position: '2nd Runner-up', amount: 'BDT 20,000' },
        { position: '4th Place', amount: 'BDT 10,000' },
        { position: '5th Place', amount: 'BDT 10,000' },
        { position: '6th Place', amount: 'BDT 7,000' },
        { position: '7th Place', amount: 'BDT 7,000' },
        { position: '8th Place', amount: 'BDT 6,000' },
        { position: '9th Place', amount: 'BDT 6,000' },
        { position: '10th Place', amount: 'BDT 5,000' },
      ],
      highlights: [
        'Free pre-registration: 12–18 December 2026.',
        'Slot allocation announced on 23 December 2026.',
        'Final registration (with fee): 20–25 December 2026.',
        'Rulebook: TBA. Problem setters & judges will be announced later.',
      ],
      coordinator: { name: 'Md. Rafiqul Islam', phone: '+880 1700-000001' },
      rulebookUrl: '',
      isFlagship: true,
    },
    {
      slug: 'poster-presentation',
      title: 'Divisional Poster Presentation',
      shortTitle: 'Poster Presentation',
      navLabel: 'POSTER',
      showInNav: true,
      emoji: '📊',
      category: 'divisional',
      categoryLabel: 'Divisional Level',
      accent: '#38BDF8',
      tagline: 'Research. Innovate. Communicate.',
      date: 'January 28, 2027',
      time: 'Morning',
      venue: 'Gallery-1, Leading University',
      teamSize: 'Up to 3 members',
      minMembers: 1,
      maxMembers: 3,
      entryFee: 'BDT 1,000 / team',
      regDeadline: 'January 20, 2027',
      registrationMode: 'online',
      registrationStatus: 'upcoming',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '01700-000002',
      prizePool: 'BDT 10,000',
      prizes: [
        { position: 'Champion', amount: 'BDT 5,000' },
        { position: '1st Runner-up', amount: 'BDT 3,000' },
        { position: '2nd Runner-up', amount: 'BDT 2,000' },
      ],
      highlights: [
        'Topic: To be announced soon.',
        'ID card and hard copy certificate for every participant.',
        'Pad & pen, snacks (cake, chips, Mojo) and one fest bag per team.',
        'Bus schedule and rulebook provided.',
      ],
      coordinator: { name: 'Nadia Hossain', phone: '+880 1700-000002' },
      rulebookUrl: '',
      isFlagship: false,
    },
    {
      slug: 'robotics-lfr',
      title: 'Divisional Robotics Competition (LFR)',
      shortTitle: 'Robotics (LFR)',
      navLabel: 'ROBOTICS',
      showInNav: true,
      emoji: '🤖',
      category: 'divisional',
      categoryLabel: 'Divisional Level',
      accent: '#2D63D4',
      tagline: 'Build. Calibrate. Follow The Line.',
      date: 'January 29, 2027',
      time: 'Afternoon',
      venue: 'Leading University',
      teamSize: '4 members (+BDT 500 extra)',
      minMembers: 1,
      maxMembers: 4,
      entryFee: 'BDT 2,000 / team',
      regDeadline: 'TBA',
      registrationMode: 'online',
      registrationStatus: 'upcoming',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '',
      prizePool: 'BDT 15,000',
      prizes: [
        { position: 'Champion', amount: 'BDT 10,000' },
        { position: '1st Runner-up', amount: 'BDT 5,000' },
      ],
      highlights: [
        'Line Follower Robot (LFR) competition.',
        'Club partner: Leading University Electric Club.',
        'Participation card and hard copy certificate.',
        'Pad & pen per person, lunch and water.',
        'Bus and rulebook provided.',
      ],
      coordinator: { name: 'To be announced', phone: '' },
      rulebookUrl: '',
      isFlagship: false,
    },
    {
      slug: 'fifa',
      title: 'Divisional FIFA Tournament',
      shortTitle: 'FIFA Tournament',
      navLabel: 'FIFA',
      showInNav: true,
      emoji: '⚽',
      category: 'esports',
      categoryLabel: 'Divisional E-Sports',
      accent: '#10B981',
      tagline: 'Boot Up. Skill Out. Lift The Cup.',
      date: 'January 28–29, 2027',
      time: '28 Jan (Morning) · 29 Jan Final',
      venue: 'Leading University Campus',
      teamSize: 'Individual',
      minMembers: 1,
      maxMembers: 1,
      entryFee: 'BDT 220 / person',
      regDeadline: 'January 22, 2027',
      registrationMode: 'online',
      registrationStatus: 'open',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '01721522090',
      prizePool: 'BDT 7,000',
      prizes: [
        { position: 'Champion', amount: 'BDT 4,000' },
        { position: 'Runner-up', amount: 'BDT 3,000' },
      ],
      highlights: [
        'FC 26 on PlayStation 4, on-site at Leading University.',
        'Single-elimination knockout. Rounds on 28 January, final on 29 January.',
        'Classic match: 3-minute halves, normal speed, World Class difficulty.',
        'PS4 and controllers provided; you may bring your own PS4-compatible controller.',
      ],
      coordinator: { name: 'Abu Shahriar Udoy', phone: '01721522090' },
      rulebookUrl: '/rules/LU-CSE-FEST-2027-FIFA-Rulebook.pdf',
      isFlagship: false,
    },
    {
      slug: 'free-fire',
      title: 'Divisional E-Sports: Free Fire',
      shortTitle: 'Free Fire',
      navLabel: 'FREE FIRE',
      showInNav: true,
      emoji: '🔥',
      category: 'esports',
      categoryLabel: 'Divisional E-Sports',
      accent: '#A855F7',
      tagline: 'Drop In. Survive. Booyah.',
      date: 'January 29, 2027',
      time: 'Final',
      venue: 'Online qualifier · Final at Leading University',
      teamSize: '4 players + 2 substitutes (optional)',
      minMembers: 4,
      maxMembers: 6,
      entryFee: 'BDT 310 / team',
      regDeadline: 'TBA',
      registrationMode: 'online',
      registrationStatus: 'open',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '01339655203',
      prizePool: 'BDT 20,000',
      prizes: [
        { position: 'Champion', amount: 'BDT 10,000' },
        { position: 'Runner-up', amount: 'BDT 5,000' },
        { position: '3rd Place', amount: 'BDT 3,000' },
        { position: 'Most Kills', amount: 'BDT 2,000' },
      ],
      highlights: [
        'Battle Royale squad mode on mobile. Emulators are not allowed.',
        'Online qualifier; the top 12 squads play the final on-site at Leading University on 29 January.',
        'Open to players from or living in Sylhet Division.',
        'Bring your own device, charger and internet connection.',
      ],
      coordinator: { name: 'MJ Raiyan', phone: '01339655203' },
      rulebookUrl: '/rules/LU-CSE-FEST-2027-Free-Fire-Rulebook.pdf',
      isFlagship: false,
    },
    {
      slug: 'efootball',
      title: 'E-Football Tournament',
      shortTitle: 'eFootball',
      navLabel: 'E‑FOOTBALL',
      showInNav: true,
      emoji: '🎮',
      category: 'esports',
      categoryLabel: 'Divisional E-Sports',
      accent: '#F5A623',
      tagline: 'Master The Pitch. Own The Game.',
      date: 'January 28, 2027',
      time: 'Afternoon',
      venue: 'Round of 16 at Leading University',
      teamSize: 'Individual',
      minMembers: 1,
      maxMembers: 1,
      entryFee: 'BDT 110 / person',
      regDeadline: 'January 22, 2027',
      registrationMode: 'online',
      registrationStatus: 'open',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '01310352170',
      prizePool: 'BDT 15,000',
      prizes: [
        { position: 'Champion', amount: 'BDT 7,000' },
        { position: 'Runner-up', amount: 'BDT 5,000' },
        { position: '2nd Runner-up', amount: 'BDT 3,000' },
      ],
      highlights: [
        'Solo, on mobile. Round of 16 is played on-site at Leading University.',
        '8-minute matches, extra time and penalties on, Smart Assist off.',
        'The winner sends a verification video within 10 minutes of each match.',
      ],
      coordinator: { name: 'Imran Zaman', phone: '01880561110' },
      rulebookUrl: '/rules/LU-CSE-FEST-2027-eFootball-Rulebook.pdf',
      isFlagship: false,
    },
    {
      slug: 'team-of-the-fest',
      title: 'Team of the Fest',
      shortTitle: 'Team of the Fest',
      navLabel: 'TEAM OF THE FEST',
      showInNav: true,
      emoji: '🏆',
      category: 'festival',
      categoryLabel: 'Outdoor Sports',
      accent: '#E8431A',
      tagline: 'Compete Together. Win The Fest.',
      date: 'January 28–29, 2027',
      time: 'TBA',
      venue: 'Leading University',
      teamSize: '4 members',
      minMembers: 4,
      maxMembers: 4,
      entryFee: 'BDT 410 / team',
      regDeadline: 'TBA',
      registrationMode: 'online',
      registrationStatus: 'upcoming',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '',
      prizePool: 'TBA',
      prizes: [],
      highlights: [
        'Prize pool: To be announced.',
      ],
      coordinator: { name: 'To be announced', phone: '' },
      rulebookUrl: '',
      isFlagship: false,
    },
    {
      slug: 'treasure-hunt',
      title: 'Treasure Hunt',
      shortTitle: 'Treasure Hunt',
      navLabel: 'TREASURE HUNT',
      showInNav: true,
      emoji: '🗺️',
      category: 'festival',
      categoryLabel: 'Outdoor Sports',
      accent: '#10B981',
      tagline: 'Follow The Clues. Find The Treasure.',
      date: 'January 29, 2027',
      time: 'Final',
      venue: 'Leading University',
      teamSize: '4 members',
      minMembers: 4,
      maxMembers: 4,
      entryFee: 'BDT 410 / team',
      regDeadline: 'TBA',
      registrationMode: 'online',
      registrationStatus: 'upcoming',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '',
      prizePool: 'To be announced',
      prizes: [],
      highlights: [
        'Final on 29 January.',
      ],
      coordinator: { name: 'To be announced', phone: '' },
      rulebookUrl: '',
      isFlagship: false,
    },
    {
      slug: 'in-and-out',
      title: 'In and Out Game',
      shortTitle: 'In & Out Game',
      navLabel: 'IN & OUT',
      showInNav: true,
      emoji: '🏃',
      category: 'festival',
      categoryLabel: 'Outdoor Sports',
      accent: '#38BDF8',
      tagline: 'Jump In. Stay In. Win.',
      date: 'January 29–30, 2027',
      time: 'TBA',
      venue: 'Leading University',
      teamSize: 'Individual',
      minMembers: 1,
      maxMembers: 1,
      entryFee: 'BDT 50 / person',
      regDeadline: 'TBA',
      registrationMode: 'online',
      registrationStatus: 'upcoming',
      showTeams: false,
      /** Shown publicly (admin switch). Off = blurred everywhere, click says "announced soon". */
      announced: true,
      paymentNumber: '',
      prizePool: 'TBA',
      prizes: [],
      highlights: [
        'Prize pool: To be announced.',
      ],
      coordinator: { name: 'To be announced', phone: '' },
      rulebookUrl: '',
      isFlagship: false,
    },
  ],
  timeline: [
    { date: 'Dec 12, 2026', title: 'IUPC Pre-Registration Opens', description: 'Free team pre-registration starts.' },
    { date: 'Dec 21, 2026', title: 'IUPC Pre-Registration Closes', description: 'Last date for free pre-registration.' },
    { date: 'Dec 25, 2026', title: 'IUPC Slot Allocation', description: 'Teams with a slot are announced.' },
    { date: 'Dec 26, 2026', title: 'IUPC Final Registration Opens', description: 'Allocated teams pay the fee to confirm.' },
    { date: 'Jan 2, 2027', title: 'IUPC Final Registration Closes', description: 'Last date to confirm a slot.' },
    { date: 'Jan 28, 2027', title: 'Day 1 — Opening & E-Sports', description: 'Poster Presentation, FIFA rounds, eFootball, Team of the Fest.' },
    { date: 'Jan 29, 2027', title: 'Day 2 — Mock Contest & Finals', description: 'IUPC Mock Contest, Robotics (LFR), Team of the Fest, In & Out; FIFA, Free Fire & Treasure Hunt finals.' },
    { date: 'Jan 30, 2027', title: 'Day 3 — IUPC & Gala', description: 'IUPC (9 AM – 2 PM), In & Out Game, Award Ceremony.' },
  ],
  marquee: [
    'Total Prize Pool: BDT 2,50,000+',
    'IUPC — BDT 1,51,000 — Pre-Registration 12–18 Dec 2026',
    'Divisional Poster Presentation — BDT 10,000',
    'Robotics Competition (LFR) — BDT 15,000',
    'Free Fire — BDT 20,000',
    'eFootball — BDT 15,000 · FIFA Tournament — BDT 7,000',
    'January 28–30, 2027 · Leading University, Sylhet',
  ],
  committee: { title: 'Executive Committee', members: [] },
  contentVersion: 17,
  shuttle: [
    { from: 'Ambarkhana Point', time: '', note: 'Main departure hub' },
    { from: 'Subidbazar', time: '', note: '' },
    { from: 'Rikabibazar', time: '', note: '' },
    { from: 'Humayun Rashid Chattar', time: '', note: 'City centre stop' },
    { from: 'Sylhet Railway Station', time: '', note: 'For out-of-town delegations' },
    { from: 'Kadamtoli Bus Terminal', time: '', note: 'Inter-city arrivals' },
    { from: 'LU Campus (Arrival)', time: '', note: '~30 min from Ambarkhana' },
  ],
};
