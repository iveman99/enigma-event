import type { Metadata, Viewport } from "next";
import { Inter, Orbitron, JetBrains_Mono, Libre_Baskerville } from "next/font/google";
import Script from "next/script";
import { AuthProvider } from "@/lib/authContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050505",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.enigmaudcs.in"),
  title: {
    default: "ENIGMA 2.0 | Official Techfest of UDCS, University of Mumbai",
    template: "%s | ENIGMA 2.0 · UDCS",
  },
  description:
    "ENIGMA 2.0 is the official Techfest of the Department of Computer Science (UDCS), University of Mumbai on 16 January 2027 at Kalina Campus. Compete in Prompt & Play, Enigtron, The Last Key, and BGES esports for a ₹25,000+ prize pool.",
  keywords: [
    "ENIGMA 2.0",
    "Enigma UDCS",
    "UDCS Techfest",
    "University of Mumbai Techfest",
    "Mumbai University Techfest 2027",
    "Mumbai University Computer Science Fest",
    "Kalina Campus Techfest",
    "techfest Mumbai",
    "college techfest Mumbai 2027",
    "ENIGMA 2027",
    "Mumbai Techfest 2027",
    "Prompt & Play",
    "AI vibe coding competition Mumbai",
    "Enigtron coding competition",
    "hackathon Mumbai 2027",
    "The Last Key treasure hunt Mumbai",
    "campus treasure hunt Mumbai",
    "BGES Battleground ENIGMA Series",
    "BGMI tournament Mumbai University",
    "inter-college techfest Mumbai",
    "college coding competition Mumbai",
    "University of Mumbai events 2027",
    "60db.ai",
    "Zenvik",
  ],
  applicationName: "ENIGMA 2.0 · UDCS Techfest",
  category: "Technology Festival",
  authors: [{ name: "Department of Computer Science (UDCS), University of Mumbai" }],
  creator: "Department of Computer Science (UDCS), University of Mumbai",
  publisher: "University of Mumbai",
  openGraph: {
    title: "ENIGMA 2.0 | Official Techfest of UDCS, University of Mumbai",
    description:
      "Official Techfest of UDCS, University of Mumbai (16 Jan 2027, Kalina Campus). AI Vibe Coding, Coding Gauntlet, Treasure Hunt & BGMI Esports · ₹25,000+ Prize Pool.",
    url: "https://www.enigmaudcs.in",
    siteName: "ENIGMA 2.0 | UDCS, University of Mumbai",
    images: [
      {
        url: "/images/enigma2-celestial-hero.jpg",
        width: 1200,
        height: 675,
        alt: "ENIGMA 2.0 — UDCS Techfest, University of Mumbai",
      },
      {
        url: "/images/enigma2-brand-banner.png",
        width: 1200,
        height: 630,
        alt: "ENIGMA 2.0 Official Emblem",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ENIGMA 2.0 | UDCS Techfest, University of Mumbai",
    description:
      "16 Jan 2027 at Kalina Campus · Prompt & Play, Enigtron, The Last Key & BGES Esports · ₹25,000+ Prize Pool.",
    images: ["/images/enigma2-celestial-hero.jpg"],
    creator: "@enigmaudcs",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [{ url: "/favicon.png", sizes: "192x192", type: "image/png" }, { url: "/favicon.ico", sizes: "any" }],
    shortcut: "/favicon.ico",
    apple: "/favicon.png",
  },
};




export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${orbitron.variable} ${jetbrainsMono.variable} ${libreBaskerville.variable} antialiased bg-background text-foreground overflow-x-clip`}
      >
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-ZB710FRVCL"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-ZB710FRVCL');
          `}
        </Script>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html >
  );
}
