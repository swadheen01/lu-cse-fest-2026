import type { Metadata } from "next";
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SplashScreen from "@/components/SplashScreen";
import CustomCursor from "@/components/CustomCursor";
import { ThemeProvider } from "@/components/ThemeProvider";

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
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
  title: "LU CSE FEST 2027 | Leading University, Sylhet",
  description:
    "LU CSE FEST 2027 — Sylhet's biggest inter-university tech carnival. IUPC, Hackathon, Robotics, CTF, AI/DL Sprint, ICT Olympiad, and more. Hosted by Leading University, Ragib Nagar, Sylhet.",
  keywords: [
    "LU CSE FEST",
    "Leading University",
    "IUPC",
    "Hackathon",
    "Robotics",
    "CTF",
    "Sylhet",
    "tech fest",
  ],
  authors: [{ name: "LU CSE Tech Team" }],
  openGraph: {
    title: "LU CSE FEST 2027 | Leading University, Sylhet",
    description:
      "Sylhet's grandest inter-university tech carnival — National IUPC, Divisional Poster Presentation, E-Sports & Outdoor Games. January 29–30, 2027.",
    url: "https://csefest.lu.ac.bd",
    siteName: "LU CSE FEST 2027",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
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
          <CustomCursor />
          <SplashScreen />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}