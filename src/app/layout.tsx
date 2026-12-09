import type { Metadata } from "next";
import { Space_Grotesk, Outfit, JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SplashScreen from "@/components/SplashScreen";
import { SoonHost } from "@/components/SegmentLock";
import PointerParallax from "@/components/PointerParallax";
import OffscreenPause from "@/components/OffscreenPause";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ContentProvider } from "@/components/ContentProvider";
import Toaster from "@/components/Toaster";
import { getSiteContent } from "@/lib/content/store";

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
    "LU CSE FEST 2027 — Sylhet's biggest inter-university tech carnival. IUPC, Divisional Poster Presentation, E-Sports & Festival Arena. January 29–30, 2027 at Leading University, Ragib Nagar, Sylhet.",
  keywords: [
    "LU CSE FEST",
    "Leading University",
    "IUPC",
    "Poster Presentation",
    "E-Sports",
    "PUBG Mobile",
    "Sylhet",
    "tech fest",
  ],
  authors: [{ name: "LU CSE Tech Team" }],
  // Tab icons come from src/app/favicon.ico, icon.png and apple-icon.png
  // (white-text logo so it stays visible on dark browser tabs).
  openGraph: {
    title: "LU CSE FEST 2027 | Leading University, Sylhet",
    description:
      "Sylhet's grandest inter-university tech carnival — IUPC, Divisional Poster Presentation, E-Sports & Festival Arena. January 29–30, 2027.",
    url: "https://csefest.lu.ac.bd",
    siteName: "LU CSE FEST 2027",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/logo-transparent.png",
        width: 1008,
        height: 672,
        alt: "LU CSE FEST 2027 Official Logo",
      },
      {
        url: "/icon.png",
        width: 512,
        height: 512,
        alt: "LU CSE FEST 2027 Icon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LU CSE FEST 2027 | Leading University, Sylhet",
    description:
      "Sylhet's grandest inter-university tech carnival — IUPC, Divisional Poster Presentation, E-Sports & Festival Arena. January 29–30, 2027.",
    images: ["/logo-transparent.png"],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getSiteContent();
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${brandFont.variable} ${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="dark light" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('lu-theme');if(t==='light'){document.documentElement.classList.add('light');document.documentElement.setAttribute('data-theme','light');}else{document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans transition-colors duration-200">
        <ThemeProvider>
          <ContentProvider value={content}>
            <SplashScreen />
            <PointerParallax />
            <OffscreenPause />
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