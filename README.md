# LU CSE FEST 2027

National Level Tech Festival hosted by the Department of Computer Science & Engineering, **Leading University (LU), Sylhet, Bangladesh**.

---

## 📁 Repository Structure

```
lu-cse-fest-2026/
├── assets/
│   └── logo.jpeg                               # Official fest brand logo
├── public/                                     # Static assets & transparent SVG/PNG logos
├── src/
│   ├── app/
│   │   ├── layout.tsx                          # Root layout, Syne & Plus Jakarta Sans, Navbar, Footer
│   │   ├── page.tsx                            # Home page with polished glassmorphism
│   │   ├── globals.css                         # Surma Dusk x Blue Voltage Tailwind theme
│   │   ├── iupc/page.tsx                       # Dedicated IUPC Hub & DOMjudge specs
│   │   ├── events/page.tsx                     # Full Segments Catalog
│   │   ├── events/[slug]/page.tsx              # Dynamic Event Detail Pages
│   │   ├── register/page.tsx                   # Dynamic Multi-step Registration Portal
│   │   ├── dashboard/page.tsx                  # Team Dashboard & Digital QR Entry Pass
│   │   ├── logistics/page.tsx                  # Travel Guide, Shuttle Timetable & Maps
│   │   └── volunteer/page.tsx                  # Volunteer & Campus Ambassador Portal
│   ├── components/
│   │   ├── Navbar.tsx                          # Glassy navbar with theme toggle
│   │   ├── Footer.tsx                          # Modern clean footer
│   │   ├── HeroSection.tsx                     # Dual-theme logo, typewriter, countdown
│   │   ├── FeaturedArenas.tsx                  # 4 spacious competition arenas
│   │   ├── CustomCursor.tsx                    # Wireless ergonomic mouse cursor
│   │   ├── SplashScreen.tsx                    # Animated university splash screen
│   │   ├── MarqueeTicker.tsx                   # Infinite scrolling announcement ticker
│   │   ├── StatsSection.tsx                    # Animated numerical stat counters
│   │   ├── FlagshipSpotlight.tsx               # Feature showcase for National IUPC
│   │   ├── SegmentsGrid.tsx                    # Filterable card grid with eligibility badges
│   │   ├── TimelineSection.tsx                 # Master chronological roadmap (Jan 29-30)
│   │   ├── SponsorsSection.tsx                 # Tiered sponsors & partnership showcase
│   │   └── VenueSection.tsx                    # Campus location & embedded Google Map
│   └── lib/
│       └── data.ts                             # Centralized fest configuration & segments
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## ⚡ Quick Start

```bash
npm install
npm run dev
# or for production:
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000) to view the live website.
