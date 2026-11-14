# LU CSE FEST — Master Project Context & Architecture Brief

## 1. Project Overview
* **Event Name:** LU CSE FEST (National Level Tech Festival)
* **Host Institution:** Department of Computer Science & Engineering, Leading University (LU), Ragib Nagar, South Surma, Sylhet, Bangladesh.
* **Primary Flagship Event:** National Level IUPC (Inter-University Programming Contest).
* **Official Segments:**
  1. **National-Level:** Inter-University Programming Contest (IUPC) — ৳ 2,00,000+ prize pool on DOMjudge.
  2. **Divisional-Level:** Poster Presentation — ৳ 40,000+ prize pool (A0 research & tech projects).
  3. **Divisional E-Sports:** PUBG Mobile (৳ 35k), FIFA (৳ 20k), and eFootball (৳ 15k) tournaments.
  4. **Other Outdoor Games:** Campus athletic games and sports tournament (৳ 25,000+ prize pool).
* **Core Objective:** Build a high-performance, visually distinctive, and resilient web platform capable of handling complex multi-step team registrations, slot allocations, payment verifications, QR-based campus check-ins, and live event updates without bottlenecking during traffic spikes.

---

## 2. Reference Websites & Competitive Analysis
The project draws structural and functional inspiration from two major Bangladesh CSE Fest websites while aiming for an original visual theme tailored to Leading University:

1. **BUET CSE Fest 2026:** [https://www.buetcsefest2026.com](https://www.buetcsefest2026.com)
   * **Vibe & Aesthetic:** Minimalist, hardcore developer/hacker aesthetic, clean typography, terminal-style typing animations (`Innovate • Collabora_`), dark/light mode toggle, zero visual clutter.
   * **Key Takeaways to Adopt:**
     * Ultra-clean event cards with punchy 3-word summaries (e.g., *"4 Hours. Pure Code. No Limits."*).
     * Vertical glowing node **Master Event Timeline** showing chronological progression.
     * Strong focus on flagship technical segments.

2. **MU CSE Fest 2026 (Metropolitan University, Sylhet):** [https://www.mucsefest.com/](https://www.mucsefest.com/)
   * **Vibe & Aesthetic:** High-energy collegiate "Festival Arena" vibe, packed with live utilities and local logistical support.
   * **Key Takeaways to Adopt:**
     * **Live Countdown Timer** in the Hero section.
     * **Infinite Scrolling Marquee / Announcement Ticker** right below the hero section (announcing registration status, prize pools, and flagship segments).
     * **Big Impact Stat Counters** (e.g., `350k+ BDT Prize Pool`, `45+ Universities`, `800+ Participants`).
     * **Clear Eligibility Badges** on segment cards (`National` vs. `LU Students Only`).
     * **QR Check-in Pass & Digital E-Certificate workflow** for food kits, T-shirts, and attendance verification.
     * **Local Logistics & Shuttle Guide** (vital for out-of-town teams navigating Sylhet).

---

## 3. Visual Theme & Design Direction (For LU CSE FEST)
Our website must have its **own unique theme** distinct from BUET and MU, blending BUET's sleek engineering precision with MU's participant-friendly festival utilities. 

### Proposed Theme Options to Explore:
* **Option A: "Quantum / Neo-Brutalist Cyber"**
  * High-contrast obsidian background (`#0A0A0F`), sharp geometric borders, glowing neon accents (Electric Emerald or Cyber Cyan), and monospace typography (*JetBrains Mono* or *Fira Code*) for numbers, registration fees, and countdowns.
* **Option B: "Sylhet Green meets Silicon Valley Glassmorphism"**
  * A nod to Leading University and Sylhet's natural identity: deep forest/emerald gradients paired with sleek frosted-glass cards (`backdrop-filter: blur`), glowing circuit traces, and modern sans-serif typography (*Space Grotesk* or *Inter*).

---

## 4. Complete Sitemap & Page Architecture

| Page / Route | Inspiration | Core Features, Sections & Content |
| :--- | :--- | :--- |
| **1. Home (`/`)** | BUET + MU | • **Hero Section:** Fest Logo, Dates, Terminal Typing Tagline, Live Countdown Timer, Dual CTAs (`Register for IUPC` & `Explore Segments`).<br>• **Live Marquee Ticker:** Scrolling hype & announcement banner.<br>• **Impact Stats:** Total Prize Pool, Participating Universities, Total Segments, Expected Footfall.<br>• **Flagship Spotlight:** High-prominence feature card dedicated specifically to the **National IUPC**.<br>• **Filterable Segments Grid:** Filter tabs (`All`, `National`, `Intra-LU`, `Gaming & Fun`) with eligibility badges.<br>• **Master Timeline:** Chronological day-by-day visual roadmap.<br>• **Sponsors & Partners:** Tiered logo grid (Title Sponsor, Powered By, Judge Partner like Toph/BAPS, Club Partners).<br>• **Venue & Logistics Preview:** Map of Leading University (Ragib Nagar, South Surma), shuttle routes preview, and FAQ accordion.<br>• **Footer:** Quick links, social handles, and a prominent **"Built by the LU CSE Tech Team"** developer credit section. |
| **2. Dedicated IUPC Hub (`/iupc`)** | Both (Heavy Focus) | • **Overview & Prize Pool Breakdown:** Champion, 1st/2nd Runner-up, Top Sylhet Division Team, Top LU Team, First to Solve bonuses.<br>• **Slot Allocation & Quota Rules:** How university quotas and extra slots are distributed.<br>• **Contest Environment:** Compiler versions (C++20/23, Java, Python, Kotlin), supported IDEs (VS Code, CLion, Code::Blocks), and Judging Platform specs (DOMjudge / Toph / PC^2).<br>• **IUPC Specific Timeline:** Pre-registration deadline, Slot publication, Payment deadline, Mock Contest, Main Contest.<br>• **Live Registered Teams Table:** Searchable/filterable table showing Team Name, University Name, Coach, and Current Status (`Pre-Registered` / `Shortlisted` / `Payment Pending` / `Confirmed`).<br>• **Rulebook & Syllabus PDF Download.** |
| **3. Segment Detail Pages (`/events/[slug]`)** | MU + BUET | Dynamic routes for all other segments:<br>• **Technical/National:** 24H Hackathon / Project Showcase, Robotics (Line Follower Robot & Robo-Soccer), CTF / Cyber Security, AI/DL Sprint, ICT Olympiad (College/School level).<br>• **Gaming & Intra-LU Arenas:** Valorant / EA FC / PUBG Mobile, Chess Championship, Treasure Hunt (Campus cipher solving), Indoor Fun Games (*Student of the Fest*, reaction games).<br>• **Page Structure:** Quick Info Bar (Date, Time, LU Venue like Gallery-1 or Central Field, Team Size, Entry Fee, Prize Breakdown), Detailed Rules, Eligibility Badge (`National` vs `LU Students Only`), Segment Coordinator Contact (Name + Phone), and Direct `Register Now` button. |
| **4. Registration & Team Portal (`/register` & `/dashboard`)** | Custom + MU | • **Dynamic Multi-Step Forms:** Adapts fields by segment (e.g., IUPC requires Team Name, University, Coach details + 3 Contestants with T-shirt sizes, Student IDs, and Codeforces/Vjudge handles; Intra-LU fun games require 1–4 LU Student IDs).<br>• **Draft Saving:** Ability to save registration progress while waiting for a teammate's details.<br>• **Payment Verification Flow:** Support for manual mobile banking (bKash/Nagad merchant/personal numbers, Transaction ID input, and screenshot upload) or automated gateway.<br>• **Team Dashboard:** Log in via Supabase Auth to check payment approval status, edit allowable team details, and download the **Digital Admit Card / QR Check-in Pass**. |
| **5. Logistics & Travel Guide (`/logistics`)** | MU | Essential because Leading University is located in **Ragib Nagar (Kamalbazar, South Surma)**:<br>• **LU Bus/Shuttle Schedule:** Exact pickup points and departure times from key Sylhet hubs (Ambarkhana, Subidbazar, Rikabibazar, Humayun Rashid Chattar, Sylhet Railway Station, and Kadamtoli Bus Terminal).<br>• **Out-of-Town Delegation Support:** Accommodation guidance, nearby hotel recommendations, and dedicated contact numbers for visiting IUPC/Hackathon teams from Dhaka, Chittagong, and across Bangladesh.<br>• **Interactive Google Map** pinned to the Leading University Campus. |
| **6. Volunteer & Campus Ambassador (`/volunteer`)** | MU | • **Intra-LU Volunteer Registration:** Form for LU CSE students to join operational committees (Food, Logistics, Lab & System Support, Media, Reception/Registration Desk).<br>• **Campus Ambassador Portal:** Application form for students from other universities across Bangladesh to represent LU CSE FEST at their home campuses. |

---

## 5. Critical Engineering & Operational Considerations
1. **Strict Separation of "National" vs. "Intra-LU" Segments:**
   * Clearly badge internal campus events as `LU Students Only` and enforce validation on the registration form (e.g., validating LU Student ID format) so external participants do not accidentally register for internal campus games.
2. **Two-Phase IUPC Registration State Machine:**
   * National IUPCs do not take immediate payment upon initial sign-up. The database schema must support a multi-stage status pipeline:
     `Pre-Registered` $\rightarrow$ `Shortlisted / Slot Allocated` $\rightarrow$ `Payment Submitted` $\rightarrow$ `Verified & Confirmed`.
3. **QR Code Digital Entry Pass & Volunteer Scanner:**
   * Every confirmed team/participant receives a unique cryptographic QR Code pass on their dashboard.
   * Build a lightweight **Admin/Volunteer Scanner View** so registration desk volunteers at LU can scan QR codes via mobile browsers to mark attendance, distribute T-shirts/food kits, and automatically unlock verifiable **Digital E-Certificates** post-event.
4. **Recommended Tech Stack & Hosting:**
   * **Frontend:** Next.js (App Router) or React with Tailwind CSS and Framer Motion for smooth micro-interactions, fast initial page loads, and proper Open Graph (OG) meta tags when links are shared on Facebook/Discord.
   * **Backend & Database:** Supabase (PostgreSQL for relational Team $\leftrightarrow$ Member schemas, Supabase Auth for Team Leader & Admin logins, Supabase Storage for ID card and payment screenshot uploads, and Row-Level Security / RBAC for the Executive Committee Admin Dashboard).
   * **Deployment:** Cloudflare Pages or Vercel to effortlessly absorb high concurrency when IUPC registrations open or shortlists drop.

---
---

## 6. Prompt for Your AI Agent (Copy & Paste This First)

> **Instructions:** Copy the block below and send it to your AI Agent along with this Markdown file. It is specifically engineered to make the agent **analyze, brainstorm, and plan** with you first—preventing it from prematurely generating code on the first turn.

```text
You are the Lead Systems Architect and Senior Product Designer for our upcoming "LU CSE FEST" website—a major national-level tech festival hosted by the Department of Computer Science & Engineering at Leading University, Sylhet, featuring a flagship National Level IUPC (Inter-University Programming Contest).

I have attached/provided our Master Project Context & Architecture Brief (`lu_cse_fest_context_and_prompt.md`), which includes our reference websites:
1. BUET CSE Fest 2026: https://www.buetcsefest2026.com
2. MU CSE Fest 2026: https://www.mucsefest.com/

### IMPORTANT — DO NOT WRITE ANY CODE OR GENERATE THE WEBSITE YET.
Right now, we are strictly in the **Discovery, Architecture, and Design Planning Phase**. Your job in this first step is to thoroughly read our context document, understand our goals, and help me finalize the blueprint before we write a single line of code.

Please respond with the following:
1. **Context Understanding & Synthesis:** Briefly confirm your understanding of the LU CSE FEST scope, how we are combining BUET's minimalist engineering aesthetic with MU's festival utilities, and why the National IUPC workflow requires special handling.
2. **Theme & UI/UX Proposal:** Pitch 2–3 concrete, high-impact visual theme concepts (color palettes with hex codes, typography pairings, hero section layout ideas, and micro-interaction styles) that will give Leading University a distinct identity separate from BUET and MU.
3. **Database & State Architecture Concept:** Outline a high-level conceptual plan (no SQL code yet) for how we should structure the multi-segment registrations—specifically comparing the two-step National IUPC flow (`Pre-Registered` -> `Shortlisted` -> `Payment Submitted` -> `Confirmed`) against instant-registration segments (Gaming, Intra-LU events), plus the QR Check-in system.
4. **Clarifying Questions:** Ask me 5–7 targeted, high-priority questions regarding our tech stack preference, exact segment list, payment verification method (manual bKash/Nagad vs. gateway), and design preferences so we can lock in the specifications for Phase 2.

Wait for my answers to your questions before generating any code or project files.
```