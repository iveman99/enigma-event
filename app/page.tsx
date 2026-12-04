import "@/app/enigma2/typography.css";
import type { Metadata } from "next";
import Enigma2Landing from "@/components/enigma2/Enigma2Landing";

const title = "ENIGMA 2.0 | UDCS Techfest 2027 | University of Mumbai";
const description =
  "Enigma 2.0 is the official Techfest of the Department of Computer Science, University of Mumbai. Explore coding, puzzles and esports on 16 January 2027.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.enigmaudcs.in" },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: "https://www.enigmaudcs.in",
    siteName: "Enigma 2.0 | UDCS",
    type: "website",
    images: [
      {
        url: "/images/enigma-email-header-v3.jpg",
        width: 1200,
        height: 252,
        alt: "Enigma 2.0 — University of Mumbai, Department of Computer Science",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/enigma-email-header-v3.jpg"],
  },
};

const event = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "Enigma 2.0 — UDCS Techfest 2027",
  description,
  startDate: "2027-01-16",
  endDate: "2027-01-16",
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  url: "https://www.enigmaudcs.in",
  image: "https://www.enigmaudcs.in/images/enigma-email-header-v3.jpg",
  location: {
    "@type": "Place",
    name: "Department of Computer Science, University of Mumbai",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Vidyanagari, Kalina, Santacruz (East)",
      addressLocality: "Mumbai",
      addressRegion: "Maharashtra",
      postalCode: "400098",
      addressCountry: "IN",
    },
  },
  organizer: {
    "@type": "Organization",
    name: "Department of Computer Science, University of Mumbai",
    url: "https://www.enigmaudcs.in",
  },
};

export default function Home() {
  return (
    <div className="enigma2-type">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(event) }}
      />
      <Enigma2Landing />
    </div>
  );
}
