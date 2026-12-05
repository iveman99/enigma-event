export const SITE_URL = "https://www.enigmaudcs.in";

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
