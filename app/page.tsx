import "@/app/enigma2/typography.css";
import type { Metadata } from "next";
import Enigma2Landing from "@/components/enigma2/Enigma2Landing";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { entryFee, eventPath } from "@/lib/registration";
import { SPONSORS } from "@/lib/partners";
import { ENIGMA2_FAQS, EVENT_ISO_WINDOWS, SITE_URL, UDCS_ORGANIZATION, UDCS_PLACE } from "@/lib/seo";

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
      endDate: "2027-01-16T18:00:00+05:30",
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
        startDate: EVENT_ISO_WINDOWS[ev.id]?.startDate || "2027-01-16",
        endDate: EVENT_ISO_WINDOWS[ev.id]?.endDate || "2027-01-16",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        location: UDCS_PLACE,
        organizer: { "@id": `${SITE_URL}/#organization` },
        url: `${SITE_URL}${eventPath(ev.id)}`,
        offers: {
          "@type": "Offer",
          price: String(entryFee(ev.id)),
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
        { "@type": "SiteNavigationElement", position: 1, name: "Competitions & Events", description: "Explore all four ENIGMA 2.0 competitions and register online", url: `${SITE_URL}/events` },
        { "@type": "SiteNavigationElement", position: 2, name: "Partners & Sponsors", description: "Official ENIGMA 2.0 sponsors 60db.ai and Zenvik plus perks", url: `${SITE_URL}/partners` },
        { "@type": "SiteNavigationElement", position: 3, name: "Prize Pool (₹25,000+)", description: "Full cash prize breakdown across Prompt & Play, Enigtron, The Last Key & BGES", url: `${SITE_URL}/prize-pool` },
        { "@type": "SiteNavigationElement", position: 4, name: "About & Requirements", description: "Eligibility, college ID rules, schedule & UDCS Kalina venue", url: `${SITE_URL}/about` },
        { "@type": "SiteNavigationElement", position: 5, name: "Enigtron", description: "180-Minute 4-Phase Hackathon · ₹8,000 Prize Pool", url: `${SITE_URL}/events/enigtron` },
        { "@type": "SiteNavigationElement", position: 6, name: "Prompt & Play", description: "2½-hour AI Vibe Coding Competition · ₹6,000 Prize Pool", url: `${SITE_URL}/events/prompt-and-play` },
        { "@type": "SiteNavigationElement", position: 7, name: "BGES", description: "Battleground ENIGMA Series (BGMI Esports) · ₹5,000 Prize Pool", url: `${SITE_URL}/events/bges` },
        { "@type": "SiteNavigationElement", position: 8, name: "The Last Key", description: "Campus Tech Mystery Treasure Hunt · ₹6,000 Prize Pool", url: `${SITE_URL}/events/the-last-key` },
        { "@type": "SiteNavigationElement", position: 9, name: "Official Brochure (PDF)", description: "Open or download the 12-page ENIGMA 2.0 brochure PDF", url: `${SITE_URL}/enigma-2.0-brochure.pdf` },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: ENIGMA2_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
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
