export type SponsorAccent = "cyan" | "violet" | "amber" | "emerald";

export interface SponsorHighlight {
  value: string;
  label: string;
}

export interface EnigmaSponsor {
  id: string;
  name: string;
  partnershipTitle: string;
  websiteUrl: string;
  websiteLabel: string;
  logoSrc: string;
  logoWidth: number;
  logoHeight: number;
  tagline: string;
  about?: string;
  highlightsIntro: string;
  highlights: [SponsorHighlight, SponsorHighlight, SponsorHighlight];
  accent: SponsorAccent;
  featured?: boolean;
  detailPath?: string;
  detailCtaLabel?: string;
  secondaryLink?: {
    href: string;
    label: string;
  };
}

/**
 * Official Partners & Sponsors Registry for ENIGMA 2.0.
 *
 * To onboard a new sponsor:
 * 1. Save their logo under `public/images/partners/`
 * 2. Append a new `EnigmaSponsor` entry to `SPONSORS` below
 */
export const SPONSORS: EnigmaSponsor[] = [
  {
    id: "60db",
    name: "60db.ai",
    partnershipTitle: "Official Voice AI Partner",
    websiteUrl: "https://60db.ai",
    websiteLabel: "Visit 60db.ai",
    logoSrc: "/images/partners/60db-logo.png",
    logoWidth: 136,
    logoHeight: 69,
    tagline: "Voice AI platform with 500+ voices, built-in memory & reasoning.",
    highlightsIntro: "Included free for every registered ENIGMA 2.0 participant:",
    highlights: [
      { value: "$22", label: "Creator Plan" },
      { value: "4L Credits", label: "4,00,000 Free" },
      { value: "1 Month", label: "Every Participant" },
    ],
    accent: "cyan",
    featured: true,
    detailPath: "/partners/60db",
    detailCtaLabel: "Watch Brand Film",
    secondaryLink: {
      href: "/partners/60db#comparison-heading",
      label: "Compare vs ElevenLabs ↗",
    },
  },
  {
    id: "zenvik",
    name: "Zenvik",
    partnershipTitle: "Official Certification Sponsor",
    websiteUrl: "https://zenvik.me/",
    websiteLabel: "Visit zenvik.me",
    logoSrc: "/images/partners/zenvik-logo.png",
    logoWidth: 200,
    logoHeight: 56,
    tagline:
      "Fully managed digital certification — design, personalization, automated delivery & verification.",
    about:
      "Zenvik is a fully managed digital certification service that simplifies certificate design, personalization, automated generation, individual email delivery, verification, and post-event support for institutions and event organizers.",
    highlightsIntro: "Powering verified digital certificates for ENIGMA 2.0:",
    highlights: [
      { value: "Automated", label: "Design & Issue" },
      { value: "1-Click", label: "Email Delivery" },
      { value: "Verified", label: "Credentials & Support" },
    ],
    accent: "violet",
  },
];
