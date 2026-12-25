import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Trophy, Users } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { eventPath } from "@/lib/registration";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/seo";

const title = "Competitions & Techfest Events | ENIGMA 2.0";
const description =
  "Explore all four live competitions at ENIGMA 2.0 (UDCS Techfest, University of Mumbai, 16 Jan 2027): Enigtron (₹199), Prompt & Play (₹199), Battleground ENIGMA Series (₹149), and The Last Key (₹149) · ₹25,000+ Prize Pool.";

export const metadata: Metadata = {
  title: "Competitions",
  description,
  keywords: [
    "ENIGMA 2.0 competitions",
    "Mumbai Techfest competitions 2027",
    "UDCS Techfest events",
    "Prompt & Play",
    "Enigtron",
    "The Last Key",
    "BGES BGMI tournament Mumbai",
    "University of Mumbai coding competition",
  ],
  alternates: { canonical: `${SITE_URL}/events` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/events`,
    siteName: "ENIGMA 2.0 | UDCS",
    type: "website",
    locale: "en_IN",
    images: ["/images/enigma2-events-bg.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/enigma2-events-bg.jpg"],
  },
};

export default function EventsHubPage() {
  const events = ENIGMA2_EVENTS.slice(0, 4);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Competitions", path: "/events" },
      ]),
      {
        "@type": "CollectionPage",
        name: title,
        description,
        url: `${SITE_URL}/events`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: events.length,
          itemListElement: events.map((event, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: event.title,
            description: event.shortDescription,
            url: `${SITE_URL}${eventPath(event.id)}`,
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
            ENIGMA 2.0 · 16 January 2027 · Kalina Campus
          </p>
          <h1 className="font-[family-name:var(--font-orbitron)] text-3xl font-black tracking-tight text-white sm:text-5xl">
            Competitions &amp; Techfest Events
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Compete across four tracks at the official Techfest of the Department of Computer Science (UDCS), University of Mumbai for a{" "}
            <strong className="text-amber-300">₹25,000+ cash prize pool</strong>. Entry fee is ₹199 for Enigtron and Prompt &amp; Play, and ₹149 per entry for BGES and The Last Key (solo or team).
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          {events.map((event, idx) => (
            <article
              key={event.id}
              className="flex flex-col justify-between rounded-3xl border border-white/15 bg-[#08101f]/95 p-6 shadow-xl transition-colors hover:border-cyan-300/45"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                    Track 0{idx + 1} · {event.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] font-bold text-amber-200">
                    <Trophy size={12} />
                    {event.prizePool}
                  </span>
                </div>

                <div>
                  <h2 className="font-[family-name:var(--font-orbitron)] text-2xl font-black text-white">
                    {event.title}
                  </h2>
                  {event.tagline && (
                    <p className="mt-1 text-xs font-medium text-cyan-200/90">{event.tagline}</p>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-slate-300">{event.fullDescription}</p>

                <div className="flex flex-wrap gap-3 pt-1 text-xs font-mono text-slate-300">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
                    <Users size={13} className="text-cyan-300" />
                    {event.minTeamSize === event.maxTeamSize
                      ? `${event.minTeamSize} Player`
                      : `${event.minTeamSize}–${event.maxTeamSize} Members`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
                    <Clock size={13} className="text-amber-300" />
                    {event.schedule}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 text-emerald-200">
                    {event.fee}
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10">
                <Link
                  href={eventPath(event.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-5 py-2.5 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] hover:brightness-105 transition-all"
                >
                  <span>View Rules &amp; Register</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <nav className="flex flex-wrap gap-5 border-t border-white/10 pt-6 text-sm text-cyan-200">
          <Link href="/prize-pool" className="hover:underline">Full Prize Pool Breakdown</Link>
          <Link href="/about" className="hover:underline">About ENIGMA 2.0</Link>
          <Link href="/partners/60db" className="hover:underline">Official Partners &amp; Perks</Link>
          <Link href="/memories" className="hover:underline">Enigma 1.0 Archive</Link>
        </nav>
      </div>
    </ExperienceFrame>
  );
}
