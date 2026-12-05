import type { Metadata } from "next";
import Link from "next/link";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { eventPath } from "@/lib/registration";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/seo";

const title = "About ENIGMA 2.0 | UDCS Techfest, University of Mumbai";
const description =
  "Learn about ENIGMA 2.0, the annual Techfest hosted by the Department of Computer Science (UDCS), University of Mumbai at Kalina Campus on 16 January 2027.";

export const metadata: Metadata = {
  title: "About ENIGMA 2.0",
  description,
  keywords: [
    "About ENIGMA 2.0",
    "UDCS Techfest",
    "Department of Computer Science University of Mumbai",
    "Kalina Campus tech fest 2027",
  ],
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/about`,
    siteName: "ENIGMA 2.0 | UDCS",
    type: "website",
    locale: "en_IN",
    images: ["/images/enigma2-about-citadel.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/enigma2-about-citadel.jpg"],
  },
};

export default function AboutPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About ENIGMA 2.0", path: "/about" },
  ]);

  return (
    <ExperienceFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-cyan-200">Enigma 2.0 · UDCS</p>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">About Enigma 2.0</h1>
          <p className="mt-5 leading-relaxed text-slate-300">
            ENIGMA 2.0 is the official one-day Techfest of the Department of Computer Science (UDCS), University of Mumbai. Join us on 16 January 2027 at Vidyanagari, Kalina, Mumbai for coding challenges, campus puzzles, and esports.
          </p>
          <p className="mt-4 leading-relaxed text-slate-300">
            Open to bachelor’s and master’s students across Mumbai and Maharashtra, featuring a ₹25,000+ cash prize pool, official Zenvik digital certificates, and 4,00,000 free 60db.ai credits for participants.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Competitions at ENIGMA 2.0</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {ENIGMA2_EVENTS.slice(0, 4).map((event) => (
              <Link
                key={event.id}
                href={eventPath(event.id)}
                className="rounded-2xl border border-white/15 bg-[#0b1526]/80 p-4 hover:border-cyan-300/50 transition-colors"
              >
                <p className="font-semibold text-white">{event.title}</p>
                <p className="mt-1 text-xs text-cyan-200">{event.prizePool} Prize Pool · {event.fee}</p>
              </Link>
            ))}
          </div>
        </section>

        <nav className="flex flex-wrap gap-5 border-t border-white/10 pt-6 text-sm text-cyan-200">
          <Link href="/prize-pool" className="hover:underline">Prize Pool</Link>
          <Link href="/partners/60db" className="hover:underline">Official Partners</Link>
          <Link href="/memories" className="hover:underline">Enigma 1.0 Memories</Link>
          <Link href="/#location" className="hover:underline">Venue &amp; Location</Link>
        </nav>
      </div>
    </ExperienceFrame>
  );
}
