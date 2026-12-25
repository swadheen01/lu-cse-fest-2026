import type { Metadata } from "next";
import { Space_Grotesk, Outfit, JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SplashScreen from "@/components/SplashScreen";
import { SoonHost } from "@/components/SegmentLock";
import PointerParallax from "@/components/PointerParallax";
import OffscreenPause from "@/components/OffscreenPause";
import PrintMode from "@/components/PrintMode";
import SnowLayer from "@/components/SnowLayer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ContentProvider } from "@/components/ContentProvider";
import Toaster from "@/components/Toaster";
import { getSiteContent } from "@/lib/content/store";
import { publicContent } from "@/lib/data";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Brand / hero wordmark font ("LU CSE FEST 2027") — Syne (user prefers it: unique)
const brandFont = Syne({
  variable: "--font-hero",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://lucsefest.com'),
  title: "LU CSE FEST 2027 | Leading University, Sylhet",
  description:
    "LU CSE FEST 2027 — the biggest inter-university tech carnival in Sylhet. IUPC, Poster Presentation, Robotics, E-Sports & Outdoor Sports. January 28–30, 2027 at Leading University, Ragib Nagar, Sylhet.",
  keywords: [
    "LU CSE FEST",
    "Leading University",
    "IUPC",
    "Poster Presentation",
    "E-Sports",
    "Robotics",
    "Free Fire",
    "Sylhet",
    "tech fest",
  ],
  authors: [{ name: "LU CSE Tech Team" }],
  // Tab icons come from src/app/favicon.ico, icon.png and apple-icon.png
  // (white-text logo so it stays visible on dark browser tabs).
  openGraph: {
    title: "LU CSE FEST 2027 | Leading University, Sylhet",
    description:
      "The grandest inter-university tech carnival in Sylhet — IUPC, Poster Presentation, Robotics, E-Sports & Outdoor Sports. January 28–30, 2027.",
    url: "/",
    siteName: "LU CSE FEST 2027",
    locale: "en_US",
    type: "website",
    // Built by scripts/make-og-image.mjs — opaque dark background, because
    // previews turn transparency white and hide the white logo letters.
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "LU CSE FEST 2027 Official Logo",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LU CSE FEST 2027 | Leading University, Sylhet",
    description:
      "The grandest inter-university tech carnival in Sylhet — IUPC, Poster Presentation, Robotics, E-Sports & Outdoor Sports. January 28–30, 2027.",
    images: ["/og-image.png"],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = publicContent(await getSiteContent());
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${brandFont.variable} ${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('lu-theme');if(t==='light'){document.documentElement.classList.add('light');document.documentElement.setAttribute('data-theme','light');var m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute('content','light');}else{document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans transition-colors duration-200">
        <ThemeProvider>
          <ContentProvider value={content}>
            <SplashScreen />
            <PointerParallax />
            <OffscreenPause />
            <PrintMode />
            <SnowLayer />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <SoonHost />
            <Toaster />
          </ContentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}