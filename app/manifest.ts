import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ENIGMA 2.0 — UDCS Techfest, University of Mumbai",
    short_name: "ENIGMA 2.0",
    description:
      "Official Techfest of the Department of Computer Science (UDCS), University of Mumbai on 16 January 2027 at Kalina Campus.",
    start_url: "/",
    display: "standalone",
    background_color: "#07080b",
    theme_color: "#07080b",
    icons: [
      {
        src: "/favicon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
