import { MetadataRoute } from "next";
import { COMPETITIONS, eventPath } from "@/lib/registration";

const SITE_URL = "https://www.enigmaudcs.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
      images: [
        `${SITE_URL}/images/enigma2-celestial-hero.jpg`,
        `${SITE_URL}/images/enigma2-brand-banner.png`,
      ],
    },
    {
      url: `${SITE_URL}/events`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.95,
      images: [`${SITE_URL}/images/enigma2-events-bg.jpg`],
    },
    ...COMPETITIONS.map((event) => ({
      url: `${SITE_URL}${eventPath(event.id)}`,
      lastModified,
      changeFrequency: "daily" as const,
      priority: 0.92,
      images: [`${SITE_URL}/images/enigma2-events-bg.jpg`],
    })),
    {
      url: `${SITE_URL}/partners`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/partners/60db`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/prize-pool`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
      images: [`${SITE_URL}/images/enigma2-about-citadel.jpg`],
    },
    {
      url: `${SITE_URL}/brochure`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [`${SITE_URL}/images/enigma2-celestial-hero.jpg`],
    },
    {
      url: `${SITE_URL}/memories`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/account-information`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
