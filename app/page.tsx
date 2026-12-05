import "@/app/enigma2/typography.css";
import type { Metadata } from "next";
import Enigma2Landing from "@/components/enigma2/Enigma2Landing";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { eventPath } from "@/lib/registration";
import { SPONSORS } from "@/lib/partners";
import { SITE_URL, UDCS_ORGANIZATION, UDCS_PLACE } from "@/lib/seo";

const title = "ENIGMA 2.0 | Official Techfest of UDCS, University of Mumbai";
const description =
  "ENIGMA 2.0 is the official one-day Techfest of the Department of Computer Science (UDCS), University of Mumbai on 16 January 2027 at Vidyanagari, Kalina. Compete in Prompt & Play, Enigtron, The Last Key & BGES for ₹25,000+ in prizes.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: SITE_URL },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: "ENIGMA 2.0 | UDCS",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/enigma2-celestial-hero.jpg",
        width: 1200,
        height: 675,
        alt: "ENIGMA 2.0 — University of Mumbai, Department of Computer Science Techfest",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/enigma2-celestial-hero.jpg"],
  },
};

const structuredGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "ENIGMA 2.0 — UDCS Techfest",
      alternateName: ["Enigma UDCS", "Enigma 2.0", "University of Mumbai UDCS Techfest"],
      url: SITE_URL,
      inLanguage: "en-IN",
    },
    {
      ...UDCS_ORGANIZATION,
      "@id": `${SITE_URL}/#organization`,
    },
    {
      "@type": "Event",
      "@id": `${SITE_URL}/#event`,
      name: "ENIGMA 2.0 — UDCS Techfest 2027",
      alternateName: "Enigma 2.0 Mumbai University",
      description,
      startDate: "2027-01-16T09:00:00+05:30",
      endDate: "2027-01-16T17:30:00+05:30",
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      url: SITE_URL,
      image: [
        `${SITE_URL}/images/enigma2-celestial-hero.jpg`,
        `${SITE_URL}/images/enigma2-brand-banner.png`,
      ],
      location: UDCS_PLACE,
      organizer: { "@id": `${SITE_URL}/#organization` },
      sponsor: SPONSORS.map((s) => ({
        "@type": "Organization",
        name: s.name,
        url: s.websiteUrl,
      })),
      offers: {
        "@type": "Offer",
        price: "149",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: `${SITE_URL}/#events`,
        validFrom: "2026-12-01",
      },
      subEvent: ENIGMA2_EVENTS.slice(0, 4).map((ev) => ({
        "@type": "Event",
        name: ev.title,
        description: ev.shortDescription,
        startDate: "2027-01-16",
        endDate: "2027-01-16",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        location: UDCS_PLACE,
        url: `${SITE_URL}${eventPath(ev.id)}`,
        offers: {
          "@type": "Offer",
          price: "149",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}${eventPath(ev.id)}`,
        },
      })),
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#sitelinks`,
      name: "ENIGMA 2.0 Key Pages",
      itemListElement: [
        { "@type": "SiteNavigationElement", position: 1, name: "Prompt & Play", description: "3-hour AI Vibe Coding Competition · ₹6,000 Prize Pool", url: `${SITE_URL}/events/prompt-and-play` },
        { "@type": "SiteNavigationElement", position: 2, name: "Enigtron", description: "4-Level Coding Gauntlet · ₹6,000 Prize Pool", url: `${SITE_URL}/events/enigtron` },
        { "@type": "SiteNavigationElement", position: 3, name: "The Last Key", description: "Campus Tech Mystery Treasure Hunt · ₹8,000 Prize Pool", url: `${SITE_URL}/events/the-last-key` },
        { "@type": "SiteNavigationElement", position: 4, name: "BGES", description: "Battlegrounds ENIGMA Series (BGMI Esports) · ₹5,000 Prize Pool", url: `${SITE_URL}/events/bges` },
        { "@type": "SiteNavigationElement", position: 5, name: "Prize Pool", description: "₹25,000+ total prize pool breakdown across ENIGMA 2.0", url: `${SITE_URL}/prize-pool` },
        { "@type": "SiteNavigationElement", position: 6, name: "About Enigma 2.0", description: "UDCS Techfest details, eligibility & Kalina campus venue", url: `${SITE_URL}/about` },
        { "@type": "SiteNavigationElement", position: 7, name: "60db.ai Partner", description: "Official Voice AI Partner & participant perks", url: `${SITE_URL}/partners/60db` },
        { "@type": "SiteNavigationElement", position: 8, name: "Enigma 1.0 Memories", description: "Photos and highlight reels from Enigma 1.0", url: `${SITE_URL}/memories` },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "When and where is ENIGMA 2.0 held?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ENIGMA 2.0 takes place on 16 January 2027 (09:00 AM – 05:30 PM) at the Department of Computer Science (UDCS), University of Mumbai, Vidyanagari, Kalina, Santacruz (East), Mumbai 400098.",
          },
        },
        {
          "@type": "Question",
          name: "What competitions are part of ENIGMA 2.0?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ENIGMA 2.0 features four live competitions: Prompt & Play (AI Vibe Coding), Enigtron (4-level coding gauntlet), The Last Key (campus tech treasure hunt), and BGES — Battlegrounds ENIGMA Series (BGMI esports).",
          },
        },
        {
          "@type": "Question",
          name: "What is the registration fee and prize pool for ENIGMA 2.0?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Entry is ₹149 per participant across all competitions, competing for a ₹25,000+ cash prize pool along with official Zenvik digital certificates and 4,00,000 free 60db.ai Voice AI credits.",
          },
        },
        {
          "@type": "Question",
          name: "Who is eligible to participate in ENIGMA 2.0?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ENIGMA 2.0 is open to Bachelor's and Master's college students across Mumbai and Maharashtra.",
          },
        },
      ],
    },
  ],
};

export default function Home() {
  return (
    <div className="enigma2-type">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredGraph) }}
      />
      <Enigma2Landing />
    </div>
  );
}
