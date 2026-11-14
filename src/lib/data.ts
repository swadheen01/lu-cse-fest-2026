// ── LU CSE FEST — Centralized Data ──────────────────────────────────────────

export const FEST_CONFIG = {
  name: "LU CSE FEST",
  year: 2027,
  fullName: "LU CSE FEST 2027",
  tagline: "Where Sylhet Codes.",
  university: "Leading University, Sylhet",
  department: "Department of Computer Science & Engineering",
  organizer: "Organised by LUCC",
  dates: {
    festDate: new Date("2027-01-29T09:00:00+06:00"),
    registrationOpen: new Date("2027-01-01T00:00:00+06:00"),
    iupcRegistrationDeadline: new Date("2027-01-15T23:59:59+06:00"),
    iupcSlotPublication: new Date("2027-01-18T12:00:00+06:00"),
    iupcPaymentDeadline: new Date("2027-01-22T23:59:59+06:00"),
    iupcMockContest: new Date("2027-01-29T15:00:00+06:00"),
    iupcMainContest: new Date("2027-01-30T09:00:00+06:00"),
  },
  venue: {
    name: "Leading University",
    address: "Ragib Nagar, South Surma, Sylhet, Bangladesh",
    googleMapsUrl: "https://maps.google.com/?q=Leading+University+Sylhet",
  },
  stats: {
    prizePool: "3,50,000+",
    universities: "50+",
    segments: "6",
    participants: "1,000+",
  },
  socials: {
    facebook: "https://facebook.com",
    discord: "https://discord.gg",
    instagram: "https://instagram.com",
  },
};

export interface Segment {
  slug: string;
  title: string;
  shortTitle: string;
  emoji: string;
  category: "national" | "divisional" | "esports" | "outdoor";
  categoryLabel: string;
  tagline: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  teamSize: string;
  entryFee: string;
  regDeadline: string;
  registerLink: string;
  prizePool: string;
  prizes: { position: string; amount: string }[];
  coordinator: { name: string; phone: string };
  isFlagship: boolean;
  registrationStatus: "open" | "closed" | "upcoming";
  rules?: string[];
}

export const SEGMENTS: Segment[] = [
  // ── 1. National-Level Inter-University Programming Contest (IUPC) ──
  {
    slug: "iupc",
    title: "National Inter-University Programming Contest (IUPC)",
    shortTitle: "National IUPC",
    emoji: "💻",
    category: "national",
    categoryLabel: "National Level",
    tagline: "5 Hours. Pure Code. No Limits.",
    description:
      "The premier national algorithmic battleground uniting the finest collegiate programmers from across Bangladesh. Compete on DOMjudge with real-time scoring, rigorous test suites, and strict university quota rules.",
    date: "January 30, 2027",
    time: "9:00 AM – 2:00 PM",
    venue: "CS Lab Complex, Leading University",
    teamSize: "3 Contestants + 1 Coach",
    entryFee: "৳ 500 / team",
    regDeadline: "January 15, 2027",
    registerLink: "/register?segment=iupc",
    prizePool: "৳ 2,00,000+",
    prizes: [
      { position: "Champion", amount: "৳ 1,00,000" },
      { position: "1st Runner-Up", amount: "৳ 60,000" },
      { position: "2nd Runner-Up", amount: "৳ 40,000" },
      { position: "Top Sylhet Team", amount: "৳ 15,000" },
      { position: "Top LU Team", amount: "৳ 10,000" },
    ],
    coordinator: { name: "Md. Rafiqul Islam", phone: "+880 1700-000001" },
    isFlagship: true,
    registrationStatus: "open",
    rules: [
      "Each team must consist of 3 currently enrolled undergraduate students and 1 designated faculty coach.",
      "Contest duration is exactly 5 hours on DOMjudge platform.",
      "Allowed languages: C++20/23, Java, Python 3, and Kotlin.",
      "Every university is guaranteed 1-2 slots; remaining slots are distributed strictly based on national ranking & previous contest performance.",
    ],
  },

  // ── 2. Poster Presentation (Divisional Level) ──
  {
    slug: "poster-presentation",
    title: "Poster Presentation",
    shortTitle: "Poster Presentation",
    emoji: "📊",
    category: "divisional",
    categoryLabel: "Divisional Level",
    tagline: "Research. Innovate. Communicate.",
    description:
      "Showcase innovative academic research, software architectures, IoT prototypes, and engineering solutions before an esteemed panel of university professors and tech industry leaders from Sylhet division.",
    date: "January 29, 2027",
    time: "10:00 AM – 3:00 PM",
    venue: "Gallery-1 & Central Lobby, Leading University",
    teamSize: "1–3 members",
    entryFee: "৳ 300 / team",
    regDeadline: "January 20, 2027",
    registerLink: "/register?segment=poster-presentation",
    prizePool: "৳ 40,000+",
    prizes: [
      { position: "Champion", amount: "৳ 20,000" },
      { position: "1st Runner-Up", amount: "৳ 12,000" },
      { position: "2nd Runner-Up", amount: "৳ 8,000" },
    ],
    coordinator: { name: "Nadia Hossain", phone: "+880 1700-000002" },
    isFlagship: false,
    registrationStatus: "open",
    rules: [
      "Open to all university, college, and polytechnic students from Sylhet division.",
      "Standard poster dimensions: A0 size (841 x 1189 mm), portrait orientation.",
      "Teams must present a 5-minute pitch followed by a 3-minute Q&A with the judge panel.",
      "Posters must feature original project diagrams, methodologies, results, and references.",
    ],
  },

  // ── 3. Divisional E-Sports: PUBG Mobile ──
  {
    slug: "pubg-mobile",
    title: "Divisional E-Sports: PUBG Mobile",
    shortTitle: "PUBG Mobile",
    emoji: "🔫",
    category: "esports",
    categoryLabel: "Divisional E-Sports",
    tagline: "Drop In. Survive. Conquer.",
    description:
      "High-octane mobile battle royale showdown for squads across Sylhet division. Custom room lobbies across Erangel and Miramar with official tournament point tables, live broadcast, and intense tactical squad combat.",
    date: "January 29, 2027",
    time: "11:00 AM – 6:00 PM",
    venue: "CS Gaming Arena & Streaming Lounge, LU",
    teamSize: "4 Players (+1 Sub)",
    entryFee: "৳ 400 / squad",
    regDeadline: "January 22, 2027",
    registerLink: "/register?segment=pubg-mobile",
    prizePool: "৳ 35,000+",
    prizes: [
      { position: "Champion Squad", amount: "৳ 20,000" },
      { position: "1st Runner-Up", amount: "৳ 10,000" },
      { position: "2nd Runner-Up", amount: "৳ 5,000" },
      { position: "Tournament MVP", amount: "৳ 2,000" },
    ],
    coordinator: { name: "Rafi Kabir", phone: "+880 1700-000007" },
    isFlagship: false,
    registrationStatus: "open",
    rules: [
      "Open to squads from all educational institutions within Sylhet division.",
      "Matches played in custom tournament rooms; mobile devices only (tablets, emulators, and triggers strictly banned).",
      "Scoring system follows official PMGC point distribution (placement + kill points).",
      "All squad members must be present physically at the gaming lounge during the finals.",
    ],
  },

  // ── 4. Divisional E-Sports: FIFA ──
  {
    slug: "fifa",
    title: "Divisional E-Sports: FIFA",
    shortTitle: "FIFA (Console / PC)",
    emoji: "⚽",
    category: "esports",
    categoryLabel: "Divisional E-Sports",
    tagline: "Boot Up. Skill Out. Lift The Cup.",
    description:
      "1v1 console and PC football simulation championship. Go head-to-head against Sylhet's elite virtual footballers through fierce knockout stages to claim the ultimate championship trophy.",
    date: "January 29, 2027",
    time: "10:00 AM – 5:00 PM",
    venue: "Esports Arena 1, LU Gaming Lounge",
    teamSize: "Individual (1v1)",
    entryFee: "৳ 150 / player",
    regDeadline: "January 22, 2027",
    registerLink: "/register?segment=fifa",
    prizePool: "৳ 20,000+",
    prizes: [
      { position: "Champion", amount: "৳ 12,000" },
      { position: "1st Runner-Up", amount: "৳ 5,000" },
      { position: "2nd Runner-Up", amount: "৳ 3,000" },
    ],
    coordinator: { name: "Tanvir Ahmed", phone: "+880 1700-000008" },
    isFlagship: false,
    registrationStatus: "open",
    rules: [
      "Single-elimination knockout tournament bracket; semi-finals and finals are best of 3.",
      "Match length: 6 minutes per half, tactical defending only.",
      "Custom squad ratings locked to 95 overall or standard club teams as instructed by admins.",
      "Controllers provided on-site or players may bring personal compatible gamepads.",
    ],
  },

  // ── 5. Divisional E-Sports: eFootball ──
  {
    slug: "efootball",
    title: "Divisional E-Sports: eFootball",
    shortTitle: "eFootball",
    emoji: "🎮",
    category: "esports",
    categoryLabel: "Divisional E-Sports",
    tagline: "Master The Pitch. Own The Game.",
    description:
      "Direct head-to-head mobile eFootball action. Face off in rapid-fire knockout brackets on mobile devices, showcasing master dribbling, tactical formations, and clutch goals in front of live spectators.",
    date: "January 29, 2027",
    time: "10:00 AM – 4:00 PM",
    venue: "Esports Arena 2, LU Gaming Lounge",
    teamSize: "Individual (1v1)",
    entryFee: "৳ 100 / player",
    regDeadline: "January 22, 2027",
    registerLink: "/register?segment=efootball",
    prizePool: "৳ 15,000+",
    prizes: [
      { position: "Champion", amount: "৳ 9,000" },
      { position: "1st Runner-Up", amount: "৳ 4,000" },
      { position: "2nd Runner-Up", amount: "৳ 2,000" },
    ],
    coordinator: { name: "Fahim Shahriar", phone: "+880 1700-000009" },
    isFlagship: false,
    registrationStatus: "open",
    rules: [
      "Played on mobile devices connected to LU high-speed fest Wi-Fi.",
      "Match format: 8 minutes regular match, extra time and penalties enabled for draws.",
      "Standard team strength rules apply as announced by the tournament coordinator.",
      "Network disconnection rules strictly enforced by referee admins.",
    ],
  },

  // ── 6. Other Outdoor Games ──
  {
    slug: "outdoor-games",
    title: "Other Outdoor Games & Sports",
    shortTitle: "Outdoor Games",
    emoji: "🏆",
    category: "outdoor",
    categoryLabel: "Outdoor Arena",
    tagline: "Sprint. Compete. Celebrate.",
    description:
      "Festival sports and athletic challenges on Leading University's scenic green permanent campus. Packed with high-energy outdoor activities including rapid sprint heats, tug-of-war, target kick, and campus team challenges.",
    date: "January 30, 2027",
    time: "11:00 AM – 3:30 PM",
    venue: "Central Green Campus Field, Leading University",
    teamSize: "1–5 members (Event dependent)",
    entryFee: "৳ 200 / team",
    regDeadline: "January 24, 2027",
    registerLink: "/register?segment=outdoor-games",
    prizePool: "৳ 25,000+",
    prizes: [
      { position: "Overall Champion Team", amount: "৳ 12,000" },
      { position: "1st Runner-Up", amount: "৳ 8,000" },
      { position: "2nd Runner-Up", amount: "৳ 5,000" },
    ],
    coordinator: { name: "Kamrul Hasan", phone: "+880 1700-000010" },
    isFlagship: false,
    registrationStatus: "open",
    rules: [
      "Open to teams and individual athletes from registered participating universities and colleges.",
      "Appropriate athletic footwear and sporting attire required for all field activities.",
      "Referee decisions are final across all track, target, and team tug-of-war heats.",
      "Event schedule announced on fest morning at the Central Field Registration Booth.",
    ],
  },
];

export const TIMELINE = [
  {
    date: "Jan 01, 2027",
    title: "Registrations Open",
    description: "Official registration portal opens nationwide for all National & Divisional segments.",
    status: "upcoming",
  },
  {
    date: "Jan 15, 2027",
    title: "IUPC Pre-Registration Deadline",
    description: "Last date for universities across Bangladesh to submit team pre-registrations on DOMjudge.",
    status: "upcoming",
  },
  {
    date: "Jan 18, 2027",
    title: "IUPC Selected Teams & Slots List",
    description: "Official publication of eligible university slots and selected teams for National IUPC.",
    status: "upcoming",
  },
  {
    date: "Jan 20, 2027",
    title: "Poster Presentation Deadline",
    description: "Final deadline for Divisional Poster Presentation research abstracts and team enrollments.",
    status: "upcoming",
  },
  {
    date: "Jan 22, 2027",
    title: "E-Sports Deadline & IUPC Payments",
    description: "Final squad and solo registrations close for PUBG Mobile, FIFA, eFootball, and IUPC payment confirmation.",
    status: "upcoming",
  },
  {
    date: "Jan 24, 2027",
    title: "Outdoor Games Registration Closes",
    description: "Final registration deadline for Campus Outdoor Games and athletic events.",
    status: "upcoming",
  },
  {
    date: "Jan 29, 2027",
    title: "Day 1: Pre-Fest & Mock Contest 🎯",
    description: "Mock Contest on DOMjudge (3 PM), Poster Presentation exhibition, Divisional E-Sports arena (PUBG, FIFA, eFootball).",
    status: "upcoming",
  },
  {
    date: "Jan 30, 2027",
    title: "Day 2: Main Fest & National IUPC 🎉",
    description: "National IUPC (5 hours on DOMjudge: 9 AM - 2 PM), Campus Outdoor Games, Gala Award Ceremony.",
    status: "upcoming",
  },
];

export const MARQUEE_ITEMS = [
  "🏆 Total Prize Pool: ৳ 3,50,000+",
  "💻 National IUPC (৳ 2,00,000+) — Registrations OPEN",
  "📊 Divisional Poster Presentation (৳ 40,000+) — Abstracts Open",
  "🔫 Divisional E-Sports: PUBG Mobile, FIFA & eFootball (৳ 70,000+)",
  "🏃 Other Outdoor Games — Central Green Campus Arena",
  "📅 Fest Dates: January 29–30, 2027",
  "🎯 Mock Contest: Jan 29 | National IUPC: Jan 30",
  "📍 Leading University, Ragib Nagar, South Surma, Sylhet",
  "🎓 50+ Universities & Divisional Colleges",
];

export const SHUTTLE_SCHEDULE = [
  { from: "Ambarkhana Point", time: "7:00 AM", note: "Main departure hub" },
  { from: "Subidbazar", time: "7:10 AM", note: "" },
  { from: "Rikabibazar", time: "7:20 AM", note: "" },
  { from: "Humayun Rashid Chattar", time: "7:30 AM", note: "City centre stop" },
  { from: "Sylhet Railway Station", time: "7:45 AM", note: "For out-of-town delegations" },
  { from: "Kadamtoli Bus Terminal", time: "8:00 AM", note: "Inter-city arrivals" },
  { from: "LU Campus (Arrival)", time: "8:30 AM", note: "~ 30 min from Ambarkhana" },
];

export const SPONSORS = {
  title: [],
  gold: [],
  silver: [],
  techPartner: [{ name: "Toph", logo: "/sponsors/toph.png", url: "https://toph.co" }],
  clubPartner: [{ name: "LUCC", logo: "/sponsors/lucc.png", url: "#" }],
};
