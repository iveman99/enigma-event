import { MetadataRoute } from "next";
import { COMPETITIONS, eventPath } from "@/lib/registration";

const SITE_URL = "https://www.enigmaudcs.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/events`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    ...COMPETITIONS.map((event) => ({
      url: `${SITE_URL}${eventPath(event.id)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...[
      { path: "prize-pool", priority: 0.8 },
      { path: "about", priority: 0.8 },
      { path: "partners/60db", priority: 0.8 },
      { path: "memories", priority: 0.7 },
      { path: "after-event", priority: 0.5 },
      { path: "account-information", priority: 0.3 },
      { path: "privacy", priority: 0.3 },
      { path: "terms", priority: 0.3 },
    ].map(({ path, priority }) => ({
      url: `${SITE_URL}/${path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority,
    })),
  ];
}
