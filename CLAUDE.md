# CLAUDE.md — Master Project Blueprint & Architecture Context
> **Project:** LU CSE FEST 2027 Official Web Platform  
> **Host:** Department of Computer Science & Engineering, Leading University (LU), Sylhet, Bangladesh  
> **Organized by:** Leading University Computer Club (LUCC)  
> **Flagship Event:** Inter-University Programming Contest (IUPC) — **"Phitron Presents"** on every IUPC spot (user request, Dec 2026); never "Powered by"  
> **Current Tech Stack:** Next.js 15+ (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons  
> **Production URL:** https://lucsefest.com
> **Local Dev Port:** `http://localhost:3000`

---

## 1. Executive Summary & Fest Identity

LU CSE FEST is the flagship national-level technology festival of Sylhet division, hosted on the permanent green campus of Leading University at **Ragib Nagar, South Surma, Sylhet**. 

The festival draws structural and engineering inspiration from:
1. **BUET CSE Fest** (`buetcsefest2026.com`) — developer precision, clean monospace typography, terminal typing effects, and rigorous contest standards.
2. **MU CSE Fest** (`mucsefest.com`) — high-energy festival atmosphere, live countdown timers, infinite marquee announcements, local shuttle schedules, and QR-based participant passes.

### Core Identity & Slogans
- **Event Name:** LU CSE FEST 2027
- **Tagline:** *"Where Sylhet Codes."* / *"Code. Compete. Celebrate at LU CSE Fest."*
- **Total Prize Pool:** `BDT 2,50,000+` (all segments combined; from the official poster, v14 migration)
- **Total Segments:** 7 (1 National Flagship, 1 Divisional Poster, 4 E-Sports incl. FIFA Open Challenge, 1 Festival Arena) — admin can add more
- **Fest Dates:** January 28–30, 2027 (Day 1: Poster, FIFA rounds, eFootball, Team of the Fest · Day 2: IUPC Mock Contest, Robotics, FIFA/Free Fire/Treasure Hunt finals · Day 3: IUPC, In & Out, Award Gala) — from `CSE Fest All Segment Details.pdf`; v13 migration moved saved content once
- **Official Currency Format:** **BDT ONLY** (e.g., `BDT 2,00,000` or `500 BDT`). **STRICT RULE:** Never use the Taka symbol `৳` anywhere in the project.

---

## 2. Visual Theme & Design Language: "Surma Dusk" × "Blue Voltage"

The visual identity is derived directly from the official **LU CSE FEST** logo (featuring Royal Blue, Amber Gold, and Red-Orange with celebratory human figures and mouse cursor glyphs):

### Theme Palette (Dark Mode Primary with Light Mode Support)
| Token Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Surma Midnight** | `#0D0F1A` | Deep obsidian background (`--bg-primary`) |
| **Twilight Navy** | `#111827` | Surface / card container backdrop (`--bg-surface`) |
| **Surma Card** | `#161D2E` | Card surface & elevated navigation pill backdrop |
| **Surma Border** | `rgba(255,255,255,0.08)` / `#1E2D4A` | Subtle border and card outline |
| **Surma Gold** | `#F5A623` | Primary warm accent (from official logo), button gradients |
| **Dusk Amber / Orange** | `#E8431A` | Secondary high-urgency accent (from official logo), badge highlights |
| **LU Royal Blue** | `#1E4BAE` / `#2D63D4` | Institutional trust, academic heritage, primary theme tone |
| **River Cyan** | `#38BDF8` | Neon tech pulse, circuit line nodes, glowing timeline bus |
| **Emerald Green** | `#10B981` | Success states, research badges, skill development tags |
| **Electric Purple** | `#A855F7` | Gaming arena highlights, media tags |

### Typography Hierarchy
- **Display Headings:** `Space Grotesk` / `Syne` / `Clash Display` — bold, modern, editorial tech headings.
- **Body Text:** `Outfit` / `Inter` / `Plus Jakarta Sans` — high readability across all devices.
- **Numbers, Fees & Timelines:** `JetBrains Mono` (`--font-mono`) — high-tech pulse for statistics, timers, and quotas.

### Logo & Theme Switching Rules
- Dual logo system: `/logo-dark.png` (for dark backgrounds) and `/logo-light.png` (for light backgrounds).
- Styled via `.logo-dark-theme` and `.logo-light-theme` in `globals.css` for instant zero-flicker CSS swaps.
- **Strict Rule:** The logo must float freely with soft ambient glow — **never enclose the logo in an ugly square border or white box**.
- Browser Tab & Link Favicon: Multi-resolution `favicon.ico`, 512×512 `icon.png`, and `apple-touch-icon.png` in `/public` and `/src/app/` with full Open Graph and Twitter metadata in `layout.tsx`. Icons (favicon.ico 16/32/48, icon.png, apple-icon.png) are built by `node scripts/make-icons.mjs` with an opaque dark background, logo inside the centre circle (Google search crops icons round). Link-preview image: `public/og-image.png` (1200×630, white logo on dark background, logo fits the centre square for WhatsApp crops), built by `node scripts/make-og-image.mjs` — never use a transparent PNG as the share image (previews turn it white and hide the white letters).

---

## 3. Strict User Design Directives & Non-Negotiable Rules

These rules were explicitly mandated during user review and must **never be broken**:

1. **BDT Only:** Never use `৳` (Taka symbol). Always format money as `BDT 2,00,000` or `500 BDT`.
2. **Dedicated Segment Registration Pages:** Every segment must have its own isolated registration page under `/register/<segment-slug>` (e.g., `/register/iupc`, `/register/poster-presentation`, etc.). Never merge them into one confusing form.
3. **Keep Segment Pages Simple & Concise:** No massive walls of text or bloated "About this segment" paragraphs. Keep event pages clean, punchy, and modern (quick specs, dates, prize breakdown, rules, coordinator, register CTA).
4. **Navbar Dimensions & Proportions:**
   - Balanced height: `h-16 sm:h-[4.5rem]`. Not bulky (96px was too thick), and not razor-thin.
   - 3-column grid inside `max-w-[90rem]` (brand left · capsule truly centred · actions right) so big screens never look empty; a gradient "Register" CTA (→ `/register`) appears next to the theme toggle at `xl+`.
   - Big monitors: root font-size scales up in `globals.css` (106.25% at 1680px → 175% at 3600px), so everything rem-based grows with the screen. Short laptop screens (≤860px tall) use the compact `.hero-*` rules so the hero CTA stays above the fold.
   - Desktop tabs: **Home · Events ▾ (dropdown of every segment + All Events) · Schedule (/#timeline) · Contact (/#contact) · About (/about, LUCC) · Sponsors (/#sponsors)**. Logo/Home on `/` smooth-scrolls to the top. Phones/tablets: no tab bar — a ☰ drawer with the same links.
   - Nav labels never wrap (`whitespace-nowrap`); segment names live in the Events dropdown, not as top-level tabs.
5. **Hero CTA:** The primary homepage hero button is "Register for Segments" and links to `/register` (common registration hub for all segments), not just IUPC.
   - **Stay distinct from MU CSE Fest** (user request): countdown bar on top, text left, campus photo slider right (see `HeroSection.tsx` below). Never go back to a centred title → chips → countdown boxes → two buttons stack.
   - Section headers use `ui/SectionHeading` (outlined index number `01`–`05`, `// kicker`, gradient accent word, faint tick ruler), left-aligned — not centred two-tone titles. No gold underline/marker under heading words (user removed it). Filters are a segmented control, not pills. `.btn-cut` gives LU's angled buttons.
6. **Master Timeline:** Date-wise "data-flow" pipeline — date tiles (day + month) on a gradient bus (`#38BDF8` → `#F5A623` → `#E8431A`) with flowing dashes and moving packets; horizontal with alternating cards on desktop (lg+), vertical on phones. Items titled "Day N" are fest days (Day 1–3); the last one is the Finale (gold). Admin dates should look like "Jan 15, 2027".
7. **Minimal emoji:** no emoji on cards, headers, nav or prize lists (use lucide icons / accent dots). Prizes use the compact `PrizeList` (repeated amounts merge, e.g. "3rd–10th Place · BDT 7,000 each"). The flagship badge reads **★ National** (category label "National").
8. **Previous Events Section:** Built as a 3D Coverflow perspective auto-slider right below the timeline with infinite circular looping, real-time mouse drag/touch swipe gestures, and a full-screen image lightbox modal.

---

## 4. Complete Sitemap & Route Architecture

| Route | Primary Component / File | Purpose & Key Features |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | **Homepage (overview only):** logo-only splash on every full load → Hero (CTAs visible on first screen) · Marquee · Segments Grid (name + basics, links to segment pages) · Timeline (#timeline) · Previous Events · Sponsors (#sponsors) · Contact & Venue (#contact). No stats section. |
| `/iupc` | `src/app/iupc/page.tsx` | **Dedicated IUPC Flagship Hub:** Prize tiers (BDT 200k+), DOMjudge environment specs, slot allocation rules, syllabus PDF download, searchable registered teams table. |
| `/events` | `src/app/events/page.tsx` | **All Segments Catalog:** Filterable list of all 6 festival tracks with category badges (`National`, `Divisional`, `E-Sports`, `Outdoor`). |
| `/events/[slug]` | `src/app/events/[slug]/page.tsx` | **Dynamic Segment Detail Page:** Clean, punchy specs, fees, venue, rules, coordinator contact, and direct link to `/register/[slug]`. |
| `/register` | `src/app/register/page.tsx` | **Central Registration Directory:** Cards for all 6 arenas directing users to their dedicated registration page. |
| `/register/iupc` | `src/app/register/iupc/page.tsx` | **National IUPC Registration:** 3 Contestants + 1 Coach, Student IDs, T-shirt sizes, Codeforces/Vjudge handles, bKash/Nagad fee flow. |
| `/register/poster-presentation` | `src/app/register/poster-presentation/page.tsx` | **Poster Registration:** 1–3 members, research abstract, domain, university/college, supervisor details. |
| `/register/pubg-mobile` | `src/app/register/pubg-mobile/page.tsx` | **PUBG Squad Registration:** 4 players + 1 sub, in-game character IDs (UID) & IGNs, squad captain contact. |
| `/register/fifa` | `src/app/register/fifa/page.tsx` | **FIFA 1v1 Registration:** Solo console/PC entry, platform preference, controller preference. |
| `/register/efootball` | `src/app/register/efootball/page.tsx` | **eFootball 1v1 Registration:** Solo mobile tournament, eFootball User ID, device specs. |
| `/register/outdoor-games` | `src/app/register/outdoor-games/page.tsx` | **Outdoor Games Registration:** 1–5 athletes, event selection (Sprint, Tug of War, Target Kick). |
| ~~`/dashboard`~~, ~~`/volunteer`~~ | removed | **Removed by user request** (no team IDs, no volunteer hub). Both redirect to `/` (`next.config.ts`). Registrations no longer create or show a Team ID; success screens link to the segment page. Don't bring them back. |
| `/logistics` | `src/app/logistics/page.tsx` | **Logistics & Travel Guide:** LU Shuttle bus timetable (Ambarkhana $\rightarrow$ Campus), hotel guide for out-of-town teams, interactive Google Map. |
| `/developer` | `src/app/developer/page.tsx` | **Website developer profile** (opened by the footer signature card): full photo, name, LU CSE, Sylhet, built-with chips, Facebook/GitHub/LinkedIn. Data in `src/lib/developer.ts`; photos from `assets/developer` via `node scripts/make-developer-photo.mjs`. Only real facts — no invented bio. |
| `/admin/login` | `src/app/admin/(auth)/login/page.tsx` | **Admin Sign In.** One committee account, checked on the server (`/api/admin/login`, `src/lib/server/adminSession.ts`: email + SHA-256 hash; the committee keeps the password — never show credentials on the page). Login sets a signed HttpOnly cookie (`lu_admin`, 8 h, signed with `ADMIN_API_KEY`) that lets Site Content publish without typing a key. `/admin/register` redirects to login (sign-up closed). |

| `/admin` | `src/app/admin/(panel)/page.tsx` | **Admin Dashboard (guarded):** Overview stats, **Summary** (`src/components/admin/SummaryTab.tsx`: per-segment registrations, participants, institutions, collected/awaiting BDT, status bar; IUPC card with pre-reg, slots, selected teams Paid/Verifying/Unpaid, bKash numbers; summary CSV; reads the admin copy of the content so the selected list counts even while it is OFF), Teams (filter/search/status update/CSV export), Payments (verify TrxIDs) — all live from the Google Sheets, status changes write to the sheet. Data layer in `src/lib/adminData.ts`. Public Navbar/Footer are hidden on `/admin/*`. **Backend pending:** replace `adminAuth.ts`/`adminData.ts` internals with Supabase and guard routes server-side via `proxy.ts`. |

---

## 5. Segments & Editable Content System

**Source of truth for segment facts:** the official info sheets in `/info/*.jpeg`. Do not invent rules, splits or venues beyond them — keep segment pages to specs, prizes, short "Key Facts", coordinator and a register button.

### How content works (admin-editable)
- **Model & defaults:** `src/lib/data.ts` (`SiteContent`, `Segment`, `DEFAULT_CONTENT`, helpers like `segmentFee`, `iupcFees`).
- **Live values:** stored as JSON in the Google Sheet's hidden `_site_content` tab (Apps Script `setContent`/`getContent`), written by **Admin → Site Content** via `PUT /api/admin/content` and read on the server by `src/lib/content/store.ts` (`getSiteContent`, cached ~1 h with tag `site-content`). Input is sanitised by `src/lib/content/normalize.ts`. If nothing is saved yet, `DEFAULT_CONTENT` is used — after changing defaults in code, re-save from the admin editor (saved content overrides defaults).
- **Reading content:** Server Components → `await getSiteContent()`. Client Components → `useContent()` from `src/components/ContentProvider.tsx` (provided in `layout.tsx`). Never hard-code fees, prizes, dates or segment lists in components.
- **Publishing:** saving calls `revalidatePath('/', 'layout')`, so pages regenerate on next visit.
- **Auth for writes:** signing in at `/admin/login` is enough (server cookie). `ADMIN_API_KEY` must stay set in `.env.local` / Worker secrets — it signs the cookie and also works as an `x-admin-key` header for scripts.
- **Admin can edit:** fest details, dates/countdown, total prize pool, stats, contacts & socials, About LUCC text, LUCC executive committee (name, role, details, photo, link), IUPC fees & active phase, every segment field (titles, nav label/visibility, category, accent, schedule, team size/min/max, fee, deadline, registration mode & status, payment number, prize pool & breakdown, key facts, coordinator), add/delete/reorder segments, timeline, marquee, shuttle timetable.
- **Registration pages:** hand-built forms for `iupc`, `poster-presentation`, `pubg-mobile`, `efootball`; `fifa` and every other/new segment use `SegmentRegistrationForm` (via `/register/[slug]`), which respects mode (`online`/`onsite`/`none`) and status (`open`/`upcoming`/`closed`). Hand-built pages are wrapped in `<RegistrationGate slug>` (exported from `SegmentRegistrationForm.tsx`), so they show Coming Soon / Closed / On-site notices unless the segment is `online` + `open`.
- **Registration gating:** only IUPC pre-registration is open by default; every other segment defaults to `upcoming` (Coming Soon). Admin → Site Content → Segments → "Start registration" switches one on (then Save & Publish). `contentVersion` (now 16; v16 set Treasure Hunt prize pool to "To be announced" and the Free Fire coordinator to MJ Raiyan; v15 announced every segment and opened FIFA, Free Fire and eFootball registration once — user request, 27 Dec 2026) lets `normalize.ts` run one-time migrations on saved content — v1 content had all non-IUPC segments forced to `upcoming`; v4 set the rulebook link; v5 clears `poweredBy` and `rulebookUrl` (sponsor not disclosed, rulebook hidden); v6 rewrites the old default IUPC guideline lines that mentioned the fee; v7 clears the old placeholder shuttle times (empty time = "Will be announced soon" on /logistics). v8 rewrites the default "coach is optional" guideline: coach details are required at pre-registration (the form has no "Without Coach" choice; with/without-coach fees still apply at final registration). **The IUPC pre-registration form (`/register/iupc`) shows no money info** (no fee, no prize pool, no "Free" chip) — user request.
- **Announce switch (`segment.announced`):** every segment is announced since v15 (27 Dec 2026); new admin-added segments start hidden. Unannounced segments are blurred everywhere they are listed (homepage cards, /events, /register hub, navbar dropdown & drawer, footer) via `SegmentLink` in `src/components/SegmentLock.tsx`; clicking opens the global "Segment will be announced soon" dialog (`SoonHost` in layout). Their pages (`/events/<slug>`, `/register/<slug>`, hand-built forms via `RegistrationGate`, `/iupc`) render `SegmentSoonPage`, and marquee lines naming them are hidden. Admin → Site Content → Segments → **Announce / Hide (blur)**, then Save & Publish. Note: the data is still in the page payload — blur is visual.

**Naming rule:** never call it "National IUPC" — use only "IUPC" or "Inter-University Programming Contest". IUPC sponsor/judge are admin-editable. **"Phitron Presents"** (user request, Dec 2026; replaces the old "Powered by", which stays removed): `iupc.poweredBy` = presenter name (default `Phitron`, v9 migration restored it on saved content; v10 moved slot allocation 20 → **23 Dec 2026** (final registration dates kept 20–25 Dec for now — user will set them in admin); Admin → Fest & IUPC → "Presented by", empty = hidden). `IupcPresenter.tsx` renders `<logo> PRESENTS` on the /iupc hero, the homepage/events IUPC card, the /register hub IUPC card and the pre-registration header; Sponsors shows an "IUPC Presented By" card.

### Current segments (from info sheets)
| Segment | Slug | Fee | Team | Prize Pool |
| :--- | :--- | :--- | :--- | :--- |
| IUPC (Flagship) | `iupc` | BDT 4,500 (no coach) / BDT 6,000 (with coach), paid in final registration | 3 (+1 coach optional) | BDT 1,51,000 — Champion 50,000 · 1st RU 30,000 · 2nd RU 20,000 · 4th–5th 10,000 · 6th–7th 7,000 · 8th–9th 6,000 · 10th 5,000 |

**IUPC phases & buttons (`IupcRegistrationButtons.tsx`):** a phase is open only when Fest & IUPC → Active phase picks it AND the IUPC segment's registration is Open. Pre-reg closed + final not open → Pre-Register is locked and Final Registration is clickable but opens the "Final registration will start soon" dialog (`showSoon({title, sub})` in `SegmentLock.tsx`). **Final registration** (`/register/iupc/final`, `src/components/iupc/IupcFinalRegForm.tsx`): university (dropdown of slot-list universities when published), team name, team leader email → "Load my pre-registration" (`POST /api/iupc/prereg` → Apps Script `getPrereg_`; needs the Member 1 email to match, only while final registration is open, rate-limited) fills coach + 3 members; **every field stays editable** (user request); with/without coach (fee from `iupc.feeWithCoach/WithoutCoach`), bKash/Nagad Send Money to the IUPC segment's payment number (empty = submit blocked), sender + TrxID. `/api/register` takes `record.phase === 'final'` → sheet `iupc-final` (own spreadsheet), status `Payment Pending`. Code.gs `withPrereg_` adds `Pre-Registration Found` + `Pre-Reg Submitted At` and any pre-registration column the form lacks (the form's edited values win), and `buildIupcFinalEmail_` emails the leader (`Member 1 Email`). To open it: Active phase = Phase 2, IUPC registration = Open, set the IUPC bKash/Nagad number, Save & Publish. The homepage countdown-bar link follows the phase.

**Phase 2 live (28 Dec 2026):** active phase = Phase 2, IUPC registration Open, 8 bKash numbers × 10 teams (user list). In Phase 2 the /iupc hub hides the Phase 1 Pre-Register box — Final Registration is the only highlighted button (user: no pre-registration anymore). **IUPC bKash numbers & payment verification (Dec 2026):** bKash only on every form (no Nagad). `iupc.bkashNumbers` + `iupc.teamsPerNumber` (default 10; Admin → Fest & IUPC → "IUPC bKash Numbers"; stripped from visitors by `publicContent()`). Code.gs `assignBkash_` gives each team a number on "Load my pre-registration" (first N teams → number 1 …, same team → same number, tab **bKash Assignments** in the `iupc-final` spreadsheet; empty list = IUPC segment's payment number) and `withPrereg_` forces `Paid To` to it; the final form shows only that number and blocks submit until it is loaded. **Admin Teams / Payments / Overview show real sheet rows** (no demo data): `GET /api/admin/registrations` (Code.gs `listRows_`) and `POST` (Code.gs `setStatus_` → Status + `Status Updated At`); Payments groups by bKash number, flags duplicate TrxIDs, Verify = `Confirmed`, Reject = `Rejected`, Undo = `Payment Pending`. The `iupc-final` sheet gets a Status dropdown + colours (`stylePaymentSheet_`, `setupPaymentSheet`). `safeCell_` keeps digit strings (phones, TrxIDs) as text; `fixPhone` / `fixPhone_` restore the lost leading 0 of older rows.

**IUPC selected teams (Dec 2026 plan: universities pick teams for their slots → committee publishes the list → final registration & payment):** `iupc.selected` (`published`, `note`, `rows: {team, university}`) — Admin → Fest & IUPC → "IUPC Selected Teams" (CSV `Team Name, University` / paste / rows; warns on more teams than slots, unknown university, duplicates). **Upload/paste only ADDS teams** (user request, 29 Dec 2026): teams already listed (same `teamKey`) are skipped (their missing details filled), nothing is removed — to replace the list, Clear list first. The public section shows no Teams/Paid/Universities count cards (user removed them; counts live in Admin → Summary). `/iupc#selected` (`IupcSelectedTeams.tsx`, placed **above** the slot allocation and waiting list sections — user request, 28 Dec 2026; shown once the slot list or this list is published) lists them with **Paid / Verifying / Unpaid** from `GET /api/iupc/payments` (iupc-final public columns only; Confirmed = Paid, Payment Pending = Verifying; cache refreshed on each final registration and admin status change). When published, only these teams can final-register (`/api/register` + `/api/iupc/prereg` check `teamKey`), and the final form picks university → team from the list (the team dropdown appears only while the list is ON — OFF strips the rows from visitors). After picking, a **"Team Name (edit if needed)"** box (prefilled) lets the team rename itself (user request, 29 Dec 2026): the sheet's `Team Name` stays the listed name (pre-registration lookup, bKash number, Paid status and duplicates match on it) and a changed name goes to the **`New Team Name`** column (`record.newTeamName`; Code.gs adds the column by itself), shown in Admin → Teams / Payments. The new name never has to be on the list (only the listed `Team Name` is checked). A saved draft whose team/university is not on the list (typed before the list was ON) is cleared on load (`fitToList`), and submit refuses a team name that is not in the dropdown — such a stale draft looked like a listed team was picked and the server answered "not on the selected team list" (AUST, 1 Jan 2027). **v17 (28 Dec 2026)** added and published the 46 teams of `TEAM_LIST_CONFIRMATION_for_LU_IUPC_formatted.docx` (names only in code, `IUPC_SELECTED_TEAMS` in data.ts; UFTB_Reloaded and CityU_Graduation_Pending were matched from pre-registration). **Private team details** (`row.info`: coach + 3 members) come from the admin CSV (columns `Coach Name/Designation/Email/WhatsApp`, `Member N Name/Email/WhatsApp/T-shirt/Codeforces`), are stripped by `publicContent()` and never go into git (the repo is public). "Load my team details" (`/api/iupc/prereg` + `src/lib/iupcTeamFill.ts`) merges pre-registration and list (the list decides who is in the team; the same person's gaps are filled from pre-registration); emails/phones only when the typed email matches the pre-registration leader or any email on the list, otherwise names/designation/T-shirt/Codeforces only. Code.gs `findPrereg_` matches the university loosely (`uniKey_`/`sameUni_`: slot-list spelling vs "North South University (NSU)") or by team name + Member 1 email, and `getPrereg_` with `listed` gives listed teams a bKash number without a pre-registration. Slot-allocation emails to coaches are sent **manually** by the committee (user decision; the automatic Code.gs mailer was reverted).

**IUPC waiting list:** `iupc.waiting` (`published`, `note`, `rows: {serial, university}`; serial as given, e.g. 101, empty = position; a university may repeat) — Admin → Fest & IUPC → "IUPC Waiting List" (CSV `Serial, Institution` / paste / rows; ON/OFF). `/iupc#waiting` (`IupcWaitingList.tsx`) sits right after the slot list and is hidden entirely while OFF (rows stripped by `publicContent()`). Universities on it get a slot in serial order if a slotted university gives one up.

**IUPC slot allocation list:** `iupc.slots` (`published`, `note`, `rows: {university, slots, teams}`) — Admin → Fest & IUPC → "IUPC Slot Allocation": upload a CSV (University, Slots, Teams optional), paste cells from a sheet, or edit rows; Publish toggle. `/iupc` shows it via `IupcSlotList.tsx` (`#slots`, same look as Registered Teams; unpublished = "will be published on <slot allocation date>"). Unpublished rows are stripped from visitors' page data by `publicContent()` (layout + public GET `/api/admin/content`). It is part of site content, so it costs no extra Worker request.

**IUPC dates follow the master timeline** (`src/lib/content/iupcDates.ts`, `syncIupcDates` runs inside `normalizeContent`): the slot allocation date, IUPC deadline (pre-reg close while phase 1 is active, else final close), IUPC key-fact date lines, the date guidelines and the IUPC marquee line are rewritten from the Timeline items "IUPC Pre-Registration Opens/Closes", "IUPC Slot Allocation", "IUPC Final Registration Opens/Closes" — change dates only in Admin → Timeline (the admin slot-date and IUPC deadline fields are read-only). `iupcState()` drives every IUPC button: the /register hub and /events/iupc card use `IupcRegisterCta` (Pre-Register / Final Registration / highlighted "will start soon" popup / Closed after the final close date). Live timeline (Dec 2026): pre-reg 12–21 Dec · slot allocation 24 Dec · final registration **26 Dec 2026** – 2 Jan 2027 (v11 migration set "IUPC Final Registration Opens" to Dec 26 once; `contentVersion` is now 11).

**IUPC registration timeline (older note):** Pre-registration 12–18 Dec 2026 · Slot allocation 20 Dec 2026 · Final registration 20–25 Dec 2026 (v6 migration moved the old 11/17/19 Dec values on saved content). Rulebook: **hidden for now** — `iupc.rulebookUrl` is empty (v5 cleared it once) and the PDF was removed from `public/` because its cover names Phitron. To publish: rebuild the PDF, then set the link in admin (empty = no rulebook button/section at all). Keep `scripts/rulebook/rulebook.html` in sync with these facts and rebuild. Allowed IDEs: VS Code, Code::Blocks, Sublime Text. Problem setters & judges: announced later (`iupc.judge` empty → "To be announced"). `contentVersion` 3 pushed these values once onto older saved content. The `/iupc` timeline is built from master-timeline items whose title contains "IUPC", plus "Day N" items that mention IUPC or the mock contest.
| Divisional Poster Presentation | `poster-presentation` | BDT 1,000 / team | Max 3 | BDT 10,000 — 5,000 · 3,000 · 2,000 · 28 Jan morning |
| Divisional Robotics (LFR) | `robotics-lfr` | BDT 2,000 / team | 4 (+BDT 500 extra) | BDT 15,000 — 10,000 · 5,000 · 29 Jan afternoon · partner LU Electric Club |
| Divisional FIFA Tournament | `fifa` | BDT 220 / person | Individual | BDT 7,000 — 4,000 · 3,000 · FC 26 on PS4, on-site knockout · 28 Jan AM + 29 Jan final |
| Free Fire | `free-fire` | BDT 310 / team | 4 + 2 optional subs | BDT 20,000 — 10,000 · 5,000 · 3,000 · Most Kills 2,000 · online qualifier, top 12 on-site final 29 Jan · own form `FreeFireForm.tsx` (squad name, leader + WhatsApp, per player name/IGN/UID, up to 2 subs, bKash; no institution, residence or logo — user removed them) |
| E-Football Tournament | `efootball` | BDT 110 / person | Individual | BDT 15,000 — 7,000 · 5,000 · 3,000 · Round of 16 on-site · 28 Jan afternoon |
| Team of the Fest | `team-of-the-fest` | BDT 410 / team | 4 | TBA · 28–29 Jan |
| Treasure Hunt | `treasure-hunt` | BDT 410 / team | 4 | To be announced (v16; BDT 20,000 was wrong) · 29 Jan final |
| In and Out Game | `in-and-out` | BDT 50 / person | Individual | TBA · 29–30 Jan |

**E-sports (Dec 2026, v14):** `Rulebook/1. TOURNAMENT OUTLINE…` (fees, prizes, contacts) + the three rulebooks. Coordinators: Free Fire MJ Raiyan 01339655203 (v16) · eFootball Imran Zaman 01880561110 · FIFA Abu Shahriar Udoy 01721522090. bKash (user message): Free Fire 01339655203 · eFootball 01310352170 (Manob Uttom Rudro) · FIFA 01721522090. Rulebook PDFs are served from `public/rules/LU-CSE-FEST-2027-{Free-Fire,eFootball,FIFA}-Rulebook.pdf`; each segment has `rulebookUrl` (Admin → Segments → Rulebook; empty = no button) shown as a "Rulebook" button on `/events/<slug>` and a "Read the rulebook" link on the registration page. eFootball and FIFA forms stay simple (user request): no institution and no student ID (eFootball also no in-game username) — `NO_INSTITUTION_SLUGS` in data.ts (fifa, efootball, free-fire) lets `/api/register` accept them without an institution; duplicates are then checked by name only. Segment payments are saved as `Payment Method` / `Sender Number` / `Transaction ID` / `Paid To` columns (what Admin → Payments reads).

Source: `CSE Fest All Segment Details.pdf` (repo root, Dec 2026). PUBG Mobile, FIFA Open Challenge and Festival Arena were removed (not in that file); their `/events/*` and `/register/*` links redirect to `/events` / `/register` (`next.config.ts`). **v12** migration (`v12Segments` in normalize.ts) applied this list once to saved content, keeping IUPC and each segment's announce/registration status/payment number/coordinator/venue/deadline. Category `festival` is labelled "Outdoor" / "Outdoor Sports".

---

## 6. Key Components Guide

All reusable UI components reside in `src/components/`:

- **`Navbar.tsx`:** Sticky glassmorphism header (`h-16 sm:h-[4.5rem]`, centred 3-column grid). Brand with 2027 badge, centred capsule links, Register CTA (xl+), dark/light theme toggle, and ☰ drawer below lg.
- **`HeroSection.tsx`:** (`.hero-v3`) countdown bar at the top (`CountdownOrbit` `variant="strip"`: small gauge rings + labels, IUPC link) → left: large logo centred above the "LU CSE / FEST 2027" wordmark, "Organised by LUCC" right-aligned under 2027 in **Syne** ExtraBold (`--font-hero`, loaded in `layout.tsx`; user tried Bricolage Grotesque and went back to Syne — keep Syne; no "Leading University / Edition" eyebrow — user removed it), LUCC, `>` typewriter tagline, cut-corner CTAs, dates/prize/segments facts → right: `CampusSlider.tsx` (frosted-glass shell, 4:3 frame; landscape photos fill it as-is, portrait ones are zoomed to fill (`.is-zoom`, measured on load) so there are no blurred gaps — photo f first; crossfade + slow zoom, story progress bars, glass "View" button + click-to-open full-screen viewer with thumbnails/keyboard/swipe, university name chip in the bottom-left corner, glass prev/next pill). Slides are built from `assets/university_images` by `node scripts/make-campus-slides.mjs` into `public/campus/photo-N.webp` (uncropped; used by slider and viewer) (g skipped: watermark). **Phones stay uncluttered:** hero hides the tagline, facts row and floating motifs (only a dates line); segment cards show no tagline (taglines removed site-wide from segment headers); timeline descriptions and heading subtitles hide below `sm`; sections use `py-16 sm:py-24`. Never put photos behind the hero text (it broke the light theme).
- **No photo counts anywhere** (user request): image sliders/viewers never show "01 / 07", per-photo bars, dots or thumbnails — the campus slider has one timing bar that refills per photo. Navbar: on the homepage a scroll-spy highlights Schedule / Sponsors / Contact while that section is on screen (Home otherwise). The Events dropdown opens on hover only for a real mouse (`pointerType`); taps toggle it — touch tablets used to open+close it in one tap. "/#section" links use `scrollToSection()` in `Navbar.tsx` (own eased `glideTo`, 0.3–0.65 s, stops on user input — the browser's smooth scroll took ~1.2 s and felt slow; centres the section below the bar, or puts its heading just under the bar if it is taller; also runs when arriving from another page). The segment filter lists only categories of announced segments.
- **Brand font:** every "LU CSE FEST" wordmark (navbar, footer, pass, admin) uses `.font-brand` (Syne, same as the hero — user chose it over Bricolage Grotesque as more unique). No tagline under the logo.
- **Smoothness rules (user request):** animate only `transform`/`opacity` (never `left/top/width`, `mask-position`, `filter`, SVG-child transforms or `stroke-dashoffset`); no `backdrop-filter` over moving content; nothing animated inside a `filter: blur()` (locked cards freeze their art). `OffscreenPause.tsx` (layout) pauses loops in off-screen sections (`[data-off]`) and while scrolling (`html.is-scrolling`). `PointerParallax` writes `--px/--py` only on visible `.sb-depth` layers (not `<html>`). The coverflow rAF loop sleeps when settled and autoplay stops off screen.
- **Light theme** canvas is warm ivory `#F7F4EE` (`--lt-canvas`), hairlines `#E8E2D6`.
- **`MarqueeTicker.tsx`:** Infinite scrolling banner with glowing separator dots displaying prize pools, dates, and live status.
- **`PartnerLogo.tsx`:** Theme-aware official partner logos from `/public/partners` (Phitron SVG from phitron.io; white variant for dark mode; LUCC from `assets/lucc logo black.jpg`, made transparent by `scripts/make-lucc-logo.mjs` into `lucc-white.png` / `lucc-dark.png`). Use `<PartnerLogo name="LUCC" />` wherever the club logo is needed (hero, footer, About, sponsors). Falls back to the plain name for unknown partners.
- **IUPC rulebook PDF (currently not published):** goes to `public/rules/LU-IUPC-2027-Rulebook.pdf`, built from `scripts/rulebook/rulebook.html` with `node scripts/rulebook/build-rulebook.mjs` (needs Edge + Python `pypdfium2`). Edit the HTML and rebuild; don't edit the PDF by hand.
- **`PrizeList.tsx`:** Compact prize tiles used on segment pages and the IUPC hub.
- **`UniversityInput.tsx`:** Institution field with Bangladeshi university/college suggestions (`src/lib/universities.ts`, acronyms searchable) plus a "Not in the list — enter manually" option. Used by every registration form. A PDF of the list with campus addresses (`info/LU-CSE-FEST-2027-Institution-List.pdf`) is built by `node scripts/universities/build-list.mjs` (addresses in the script; it stops if a listed name has none — add the address when adding an institution).
- **`CommitteeSection.tsx`:** LUCC Executive Committee grid on `/about` (admin: Site Content → LUCC Committee; photo URL or Google Drive share link).
- **`SegmentBackdrop.tsx`:** Original per-segment background art (IUPC floating language names, PUBG tactical helmet, football pitch, research graph, festival confetti); used on homepage cards, segment headers and the IUPC hub. Items drift side to side (CSS `.sb-run`, near/far layers) and every layer shifts with the cursor (`.sb-depth` reads `--px/--py`, set on each visible `.sb-depth` by `PointerParallax.tsx` in the layout; mouse only, off for reduced motion). `HomeBackdrop.tsx` is the mixed-motif version behind the homepage hero.
- **`SegmentsGrid.tsx` & `FeaturedArenas.tsx`:** Filterable segment showcase with category pills and direct links to details/registration.
- **`TimelineSection.tsx`:** Compact circuit-style timeline with glowing central bus line connecting stages 01 through 08.
- **`PreviousEventsSection.tsx`:** 3D Coverflow auto-slider showcasing real past LUCC events (photos + titles from `assets/Previous_events`, built by `node scripts/make-event-photos.mjs` into `public/events/*.webp`; cards show the whole photo over a blurred copy, plus only category chip + title + eye icon — no summaries or invented stats). Supports infinite circular loop (12-item dual clone), live mouse drag and touch swipe tracking, and click-to-view lightbox modal.
- **`SponsorsSection.tsx`:** Partner tier grid (Title Sponsor, Gold, Tech Partner Toph, Club Partner LUCC).
- **`VenueSection.tsx`:** Interactive Google Map embed of Leading University campus (pinned by exact coordinates in `src/lib/venue.ts`, shared with `/logistics` — name searches dropped the pin in the wrong area), transportation summary, and FAQ accordion.
- **`Footer.tsx`:** Quick sitemap, social media links, university address, and "Built by LU CSE Tech Team" badge.
- **`ThemeToggle.tsx` & `ThemeProvider.tsx`:** Handles system/dark/light mode persistence via `localStorage` and `data-theme` attribute on `<html>`.

---

## 7. Registration & Verification Workflow

### 0. Storage: Google Sheets (current backend)
- All forms call `submitRegistration()` (`src/lib/registration.ts`) → `POST /api/register` → Apps Script Web App (`google-apps-script/Code.gs`). **One spreadsheet per segment** (user request): IUPC stays in the main spreadsheet (tab `iupc`, untouched); every other segment gets its own file (`LU CSE FEST 2027 — <slug> Registrations`, ID in Script property `SHEET_<slug>`, created on first registration or by Admin → Segments → "Open Google Sheet" → `GET /api/admin/sheet-url`). A segment that already had rows in a main-spreadsheet tab keeps that tab. Server decides `Status` (IUPC `Pre-Registered`, paid `Payment Pending`, else `Registered`); duplicate Team Name + Institution per segment is refused; honeypot + basic rate limit.
- Public team lists: `<RegisteredTeams segment>` → `GET /api/teams` → only Team Name / Institution / Status / Submitted At (never phone/email). Cached 30 min (was 60 s — each refresh is a KV write, and the free plan's 1,000 KV writes/day hit 58% on 28 Dec 2026), tag-revalidated on each new registration and admin status change. Committee edits the **Status** column in the sheet.
- Env: `GOOGLE_SHEETS_WEBAPP_URL`, `GOOGLE_SHEETS_SECRET` (see `.env.example`, setup in `google-apps-script/README.md`). Unconfigured: dev accepts but does not store; production refuses.
- **IUPC pre-registration** (`/register/iupc`, `src/components/iupc/IupcPreRegForm.tsx`) is a 6-step form: 1 Guidelines (admin-editable `iupc.guidelines`) · 2 University & Team · 3 Coach (required: name, designation, email — no "Without Coach" option, user request) · 4–6 Member 1–3 (full name, WhatsApp, email, T-shirt, Codeforces handle). Draft auto-saves to localStorage. **Confirmation email:** Apps Script (`Code.gs`, `emailRow_`/`buildIupcEmail_`) emails the team leader (Member 1) only — user request, saves the daily limit — right after an IUPC row is added (MailApp, sender name "LU CSE FEST 2027", reply-to = `fest.contactEmail`, dates read from `_site_content`; no money info). Result goes in the sheet's `Email Sent` column; `sendPendingIupcEmails` (hourly trigger via `setupEmailTrigger`) sends to teams held back by the daily limit (Gmail 100 recipients/day). Setup steps in `google-apps-script/README.md`.

### 1. Two-Phase National IUPC State Machine
Unlike casual segments, national IUPC registrations must go through a four-stage qualification lifecycle:
1. **`prereg` (Pre-Registered):** Team submits university, coach, and member details. No payment required yet.
2. **`shortlist` (Slot Allocated):** Executive committee reviews university quotas and publishes the shortlisted teams.
3. **`payment_pending`:** Shortlisted teams receive payment instructions to confirm their slot by paying `BDT 5,000` (without coach) or `BDT 6,000` (with coach).
4. **`confirmed`:** Payment transaction ID (bKash/Nagad) verified by committee. Slot is locked; digital admit card generated.

### 2. Instant Segments (Poster, E-Sports, Outdoor)
Participants submit member/squad details, make payment via bKash/Nagad merchant or personal numbers, enter the Transaction ID (TrxID) and sender number, and immediately receive their confirmed Team ID.

### 3. QR pass / team dashboard
Removed (user request): no Team IDs and no `/dashboard`. Teams are identified by Team Name + Institution in the sheet.

---

## 8. Backend & Database Roadmap (Supabase Integration)

When implementing the full production backend, use **Supabase (PostgreSQL)** following this architecture:

### 1. Database Schema
```sql
-- 1. Teams Table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id VARCHAR(32) UNIQUE NOT NULL, -- e.g. LU27-IUPC-4821
  segment_slug VARCHAR(64) NOT NULL,
  team_name VARCHAR(128) NOT NULL,
  institution VARCHAR(255) NOT NULL,
  status VARCHAR(32) DEFAULT 'prereg', -- prereg, shortlist, payment_pending, confirmed, rejected
  coach_name VARCHAR(128),
  coach_email VARCHAR(128),
  coach_phone VARCHAR(32),
  leader_name VARCHAR(128) NOT NULL,
  leader_email VARCHAR(128) NOT NULL,
  leader_phone VARCHAR(32) NOT NULL,
  payment_method VARCHAR(32), -- bkash, nagad
  payment_trx_id VARCHAR(64),
  payment_sender VARCHAR(32),
  payment_slip_url TEXT,
  hall_room VARCHAR(64),
  checked_in BOOLEAN DEFAULT FALSE,
  tshirt_issued BOOLEAN DEFAULT FALSE,
  food_issued BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Team Members Table
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  full_name VARCHAR(128) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  email VARCHAR(128),
  phone VARCHAR(32),
  tshirt_size VARCHAR(8) NOT NULL, -- S, M, L, XL, XXL
  cf_handle VARCHAR(64),
  vjudge_handle VARCHAR(64),
  ign VARCHAR(64), -- For E-Sports
  role VARCHAR(32) DEFAULT 'member'
);

-- 3. Volunteers & Campus Ambassadors
CREATE TABLE volunteers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_type VARCHAR(32) NOT NULL, -- 'lu_volunteer' or 'campus_ambassador'
  full_name VARCHAR(128) NOT NULL,
  student_id VARCHAR(64),
  institution VARCHAR(255) NOT NULL,
  department VARCHAR(128),
  batch_or_semester VARCHAR(64),
  email VARCHAR(128) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  committee_preference VARCHAR(64),
  past_experience TEXT,
  status VARCHAR(32) DEFAULT 'pending'
);
```

### 2. Next Backend Milestones
1. Connect `@supabase/supabase-js` and configure environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
2. Implement server actions or API route handlers in `src/app/api/register/route.ts` for form submission.
3. Configure Supabase Storage bucket `payment-receipts` for screenshot uploads.
4. Build the Volunteer Scanner view (`/admin/scanner`) using a lightweight browser camera QR reader (`html5-qrcode`).
5. Connect DOMjudge public API or live scoreboard iframe during Day 2 contest hours.

---

## 9. Developer Commands & Environment Standards

- **Start Dev Server:** `npm run dev` (runs on `http://localhost:3000`)
- **Typecheck Code:** `npx tsc --noEmit`
- **Lint Codebase:** `npm run lint`
- **Build Production:** `npm run build`
- **Hosting: Cloudflare Workers** via OpenNext (`@opennextjs/cloudflare`, config in `open-next.config.ts` + `wrangler.jsonc`). Live: `https://lucsefest.com` (custom domain; `www` redirects; also `lu-cse-fest.contactwith-swadheen.workers.dev`). SEO: `public/sitemap.xml` + `public/robots.txt` (add newly announced segment pages to the sitemap).
  - Deploy: `npm run deploy` (needs `npx wrangler login`). Local Workers preview: `npm run preview` (reads `.dev.vars`).
  - Cache: KV `NEXT_INC_CACHE_KV` (incremental cache) + D1 `NEXT_TAG_CACHE_D1` (tag cache) + memory queue — all free-plan, no R2.
  - Secrets on the Worker (set via `npx wrangler secret put` / `secret bulk`): `GOOGLE_SHEETS_WEBAPP_URL`, `GOOGLE_SHEETS_SECRET`, `ADMIN_API_KEY`.
  - No writable disk on Workers: never use `node:fs` for runtime data. Site content lives in the Google Sheet (`_site_content` tab); images are served unoptimized (`images.unoptimized`).
- **Git Policy:** Local git commits are permitted. **DO NOT push to remote repositories (`git push`) unless explicitly instructed by the user.**
- **Code Cleanliness:** Always ensure responsive design (tested across mobile 375px, tablet 768px, desktop 1280px+), full dark/light theme support, and accessible ARIA attributes.

## 10. Robustness notes
- **Cloudflare Workers request budget (free plan: 100,000/day; ran out on 21 Dec 2026):** every page, `?_rsc=` page-data request and `/api/*` call is a Worker request (files in `_next/static` and `public/` are served by static assets for free). Next's `<Link>` prefetched every visible link, so one homepage visit cost 17 Worker requests. **All internal links use `@/components/AppLink`** (never import `next/link` directly): prefetch is off, and a page is prefetched only on intent (150 ms mouse hover, touch, keyboard focus). Homepage visit = 1 request.
- **Stale tabs after a deploy:** each deploy replaces the JS chunks, so a tab opened earlier crashed on its next client navigation ("This page couldn't load"). `src/app/error.tsx` + `global-error.tsx` use `ErrorRecovery.tsx` to auto-reload once on chunk/fetch errors (15 s guard against loops).
- **Native dropdowns:** `:root` uses `color-scheme: dark` (light theme switches to `light`, also the `<meta name="color-scheme">` via the inline theme script). `dark light` made browsers on light-mode devices draw white option lists with white text (T-shirt select showed only "M"). `select option` colours are also set explicitly in `globals.css`.
- **Mobile animation:** the hero motif layer (`.hero-bd` → HomeBackdrop) shows on phones too (70% opacity), and the scroll-pause (`html.is-scrolling`) only applies with a mouse — on touch it made the theme look static.
- **Winter snow (`SnowLayer.tsx`, layout):** one fixed canvas (`.snow-layer`, z-45, no pointer events): a few ❄-shaped six-armed flakes (sprite drawn once, rotated; user asked for ❄ not dots, and few — ~9 phone / ~18 desktop, never a blizzard) + a frost burst on every click/tap (frost ring, spinning mini ❄, sparkles — no crack lines, user removed them), DPR ≤ 1.5, stops when the tab is hidden, off for reduced motion and on /admin. Ice-blue on the light theme.
- **Printing (`PrintMode.tsx` + `@media print` in globals.css):** switches to the light theme during print and back after; hides fixed bars, splash, snow, backdrops, coverflow and the map; keeps section headings with their content; makes gradient text and the campus photo print even with "background graphics" off. Tested A4 portrait + landscape.
