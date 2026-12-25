import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/private/",
        "/api/",
        "/terminal",
        "/enigma2/terminal",
        "/passes",
        "/enigma2/passes",
        "/enigma-access",
      ],
    },
    host: "https://www.enigmaudcs.in",
    sitemap: "https://www.enigmaudcs.in/sitemap.xml",
  };
}
