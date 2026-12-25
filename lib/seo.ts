export const SITE_URL = "https://www.enigmaudcs.in";

export const EVENT_ISO_WINDOWS: Record<string, { startDate: string; endDate: string }> = {
  "blind-dates": { startDate: "2027-01-16T10:00:00+05:30", endDate: "2027-01-16T13:00:00+05:30" },
  "compile-vibes": { startDate: "2027-01-16T13:15:00+05:30", endDate: "2027-01-16T16:15:00+05:30" },
  "fifa-addicts": { startDate: "2027-01-16T14:15:00+05:30", endDate: "2027-01-16T16:00:00+05:30" },
  "decode-hunt": { startDate: "2027-01-16T16:15:00+05:30", endDate: "2027-01-16T17:15:00+05:30" },
};

export interface EnigmaFaqItem {
  question: string;
  answer: string;
}

export const ENIGMA2_FAQS: EnigmaFaqItem[] = [
  {
    question: "When and where is ENIGMA 2.0 (UDCS Techfest 2027) held?",
    answer:
      "ENIGMA 2.0 takes place on 16 January 2027 (09:00 AM – 05:45 PM) at the Department of Computer Science (UDCS), University of Mumbai, Vidyanagari, Kalina, Santacruz (East), Mumbai 400098.",
  },
  {
    question: "What competitions are included in ENIGMA 2.0 Techfest?",
    answer:
      "ENIGMA 2.0 features four flagship inter-collegiate competitions: Enigtron (180-minute 4-phase hackathon), Prompt & Play (2½-hour AI Vibe Coding challenge), BGES — Battleground ENIGMA Series (BGMI mobile esports tournament), and The Last Key (campus tech mystery & treasure hunt).",
  },
  {
    question: "What is the registration fee and total prize pool for ENIGMA 2.0?",
    answer:
      "Registration is ₹199 per entry for Enigtron and Prompt & Play, and ₹149 per entry for The Last Key and BGES (solo or team), competing for a total ₹25,000+ cash prize pool across Enigtron (₹8,000), Prompt & Play (₹6,000), The Last Key (₹6,000), and BGES (₹5,000).",
  },
  {
    question: "Who is eligible to participate in ENIGMA 2.0 at Mumbai University?",
    answer:
      "ENIGMA 2.0 is open to Bachelor's and Master's students from colleges across Mumbai, Navi Mumbai, Thane, and Maharashtra. Valid college ID verification is required during registration.",
  },
  {
    question: "Can I participate solo or in a team?",
    answer:
      "Prompt & Play, Enigtron, and The Last Key support solo entries as well as teams of 1–3 members, while Battleground ENIGMA Series (BGES) supports Solo / Squad entries of 1–4 members.",
  },
  {
    question: "What certificates and sponsor perks do participants receive?",
    answer:
      "Every registered participant receives official verified digital certification powered by Zenvik plus free access to the 60db.ai $22 Creator Plan (4,00,000 Voice AI credits for 1 month).",
  },
];

export const UDCS_PLACE = {
  "@type": "Place",
  name: "Department of Computer Science (UDCS), University of Mumbai",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Swami Vivekanand Park, Vidyanagari, Kalina, Santacruz (East)",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400098",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 19.076,
    longitude: 72.8553,
  },
} as const;

export const UDCS_ORGANIZATION = {
  "@type": "Organization",
  name: "Department of Computer Science (UDCS), University of Mumbai",
  alternateName: ["ENIGMA 2.0", "ENIGMA UDCS", "UDCS Mumbai University"],
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.png`,
  sameAs: ["https://www.instagram.com/udcs_mumbaiuniversity"],
  contactPoint: [
    {
      "@type": "ContactPoint",
      email: "veman@enigmaudcs.in",
      contactType: "Event & Sponsorship Enquiries",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi", "Marathi"],
    },
    {
      "@type": "ContactPoint",
      email: "mayur@enigmaudcs.in",
      telephone: "+91-88280-69553",
      contactType: "Organising & Operations Support",
      areaServed: "IN",
    },
  ],
} as const;

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : `${SITE_URL}${item.path}`,
    })),
  };
}
