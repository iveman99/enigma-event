import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, Phone, Play } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import { SPONSORS } from "@/lib/partners";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/seo";

const title = "Partners & Sponsors | ENIGMA 2.0 · UDCS";
const description =
  "Meet the official sponsors and industry partners of ENIGMA 2.0 (UDCS Techfest, University of Mumbai): 60db.ai (Official Voice AI Partner) and Zenvik (Official Certification Sponsor).";

export const metadata: Metadata = {
  title: "Partners & Sponsors",
  description,
  keywords: [
    "ENIGMA 2.0 Sponsors",
    "ENIGMA UDCS Partners",
    "60db.ai ENIGMA 2.0",
    "Zenvik ENIGMA 2.0",
    "University of Mumbai Techfest Sponsors",
    "Sponsor UDCS Mumbai",
  ],
  alternates: { canonical: `${SITE_URL}/partners` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/partners`,
    siteName: "ENIGMA 2.0 | UDCS",
    type: "website",
    locale: "en_IN",
    images: ["/images/enigma2-celestial-hero.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/enigma2-celestial-hero.jpg"],
  },
};

export default function PartnersHubPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Partners & Sponsors", path: "/partners" },
      ]),
      {
        "@type": "CollectionPage",
        name: title,
        description,
        url: `${SITE_URL}/partners`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: SPONSORS.length,
          itemListElement: SPONSORS.map((sponsor, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: `${sponsor.name} — ${sponsor.partnershipTitle}`,
            description: sponsor.tagline,
            url: sponsor.detailPath ? `${SITE_URL}${sponsor.detailPath}` : sponsor.websiteUrl,
          })),
        },
      },
    ],
  };

  return (
    <ExperienceFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-950/45 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-200">
            Official Partnerships · ENIGMA 2.0
          </p>
          <h1 className="font-[family-name:var(--font-orbitron)] text-3xl font-black tracking-tight text-white sm:text-5xl">
            Partners &amp; Sponsors
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Industry partners and official sponsors empowering participants with Voice AI credits, verified digital credentials, and prizes at the Department of Computer Science (UDCS), University of Mumbai.
          </p>
        </header>

        <div className="space-y-6">
          {SPONSORS.map((sponsor) => (
            <article
              key={sponsor.id}
              className="rounded-3xl border border-white/15 bg-[#08101f]/95 p-6 sm:p-8 shadow-xl space-y-5"
            >
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-fit rounded-2xl border border-white/15 bg-[#030711] px-4 py-3 shrink-0">
                    <Image
                      src={sponsor.logoSrc}
                      alt={sponsor.name}
                      width={sponsor.logoWidth}
                      height={sponsor.logoHeight}
                      className="h-9 sm:h-11 w-auto object-contain"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                      {sponsor.partnershipTitle}
                    </p>
                    <h2 className="font-[family-name:var(--font-orbitron)] text-2xl font-black text-white">
                      {sponsor.name}
                    </h2>
                    <p className="text-sm text-slate-300">{sponsor.tagline}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {sponsor.detailPath && (
                    <Link
                      href={sponsor.detailPath}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-5 py-2.5 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] hover:brightness-105 transition-all"
                    >
                      <Play size={12} className="fill-current" />
                      <span>{sponsor.detailCtaLabel || "Explore"}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  )}
                  <a
                    href={sponsor.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2.5 font-[family-name:var(--font-orbitron)] text-xs font-bold uppercase tracking-wider text-white hover:bg-white/[0.12] transition-all"
                  >
                    <span>{sponsor.websiteLabel}</span>
                    <ArrowUpRight size={13} className="text-cyan-300" />
                  </a>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3">
                <p className="text-xs text-slate-300">{sponsor.highlightsIntro}</p>
                <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/15 bg-[#0b1323]/90 py-3.5 px-2 text-center">
                  {sponsor.highlights.map((item) => (
                    <div key={item.label} className="px-2">
                      <div className="font-[family-name:var(--font-orbitron)] text-sm sm:text-xl font-black text-white">
                        {item.value}
                      </div>
                      <div className="mt-1 text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <section className="rounded-3xl border border-amber-400/30 bg-[#0a111f]/95 p-6 sm:p-8 space-y-4">
          <h2 className="font-[family-name:var(--font-orbitron)] text-xl font-black text-white">
            Become a Sponsor for ENIGMA 2.0
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Interested in partnering with the Department of Computer Science (UDCS), University of Mumbai on 16 January 2027? Connect directly with our sponsorship team:
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-mono">
            <a
              href="mailto:veman@enigmaudcs.in"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-950/35 px-4 py-2 text-cyan-200 hover:text-white"
            >
              <Mail size={13} />
              <span>veman@enigmaudcs.in</span>
            </a>
            <a
              href="mailto:mayur@enigmaudcs.in"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-950/35 px-4 py-2 text-cyan-200 hover:text-white"
            >
              <Mail size={13} />
              <span>mayur@enigmaudcs.in</span>
            </a>
            <a
              href="tel:+918828069553"
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-950/30 px-4 py-2 text-amber-200 hover:text-white"
            >
              <Phone size={13} />
              <span>+91 88280 69553 (Mayur)</span>
            </a>
          </div>
        </section>

        <nav className="flex flex-wrap gap-5 border-t border-white/10 pt-6 text-sm text-cyan-200">
          <Link href="/events" className="hover:underline">Competitions</Link>
          <Link href="/prize-pool" className="hover:underline">Prize Pool</Link>
          <Link href="/about" className="hover:underline">About &amp; Requirements</Link>
        </nav>
      </div>
    </ExperienceFrame>
  );
}
