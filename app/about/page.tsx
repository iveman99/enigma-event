import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { eventPath } from "@/lib/registration";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/seo";

const title = "About & Participation Requirements | ENIGMA 2.0 · UDCS";
const description =
  "Everything required to participate in ENIGMA 2.0 at UDCS, University of Mumbai (16 Jan 2027, Kalina Campus): college ID verification, ₹149/₹199 entry, laptop/device rules, and competitions.";

const REQUIREMENTS = [
  "Open to all Bachelor's and Master's students across Mumbai, Navi Mumbai, Thane, and Maharashtra.",
  "Carry your valid physical College ID card (plus uploaded ID during registration) for campus check-in at UDCS Kalina.",
  "Entry fee per entry (solo or team) is ₹199 for Enigtron and Prompt & Play, and ₹149 for BGES and The Last Key.",
  "Bring your own laptop for coding competitions (Prompt & Play and Enigtron).",
  "Reporting time starts at 09:00 AM on 16 January 2027 at Swami Vivekanand Park, Vidyanagari, Kalina, Santacruz (East), Mumbai 400098.",
];

export const metadata: Metadata = {
  title: "About & Requirements",
  description,
  keywords: [
    "About ENIGMA 2.0",
    "ENIGMA 2.0 eligibility and requirements",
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
    { name: "About & Requirements", path: "/about" },
  ]);

  return (
    <ExperienceFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="mx-auto max-w-3xl space-y-9">
        <div>
          <p className="text-xs uppercase tracking-widest text-cyan-200">Enigma 2.0 · UDCS</p>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">About &amp; Requirements</h1>
          <p className="mt-5 leading-relaxed text-slate-300">
            ENIGMA 2.0 is the official one-day Techfest of the Department of Computer Science (UDCS), University of Mumbai. Join us on 16 January 2027 at Vidyanagari, Kalina, Mumbai for coding challenges, campus puzzles, and esports.
          </p>
          <p className="mt-4 leading-relaxed text-slate-300">
            Compete for a ₹25,000+ cash prize pool while receiving official verified digital certificates powered by Zenvik and 4,00,000 free 60db.ai credits.
          </p>
        </div>

        <section className="rounded-3xl border border-white/15 bg-[#08101f]/90 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">What Is Required to Participate</h2>
          <ul className="space-y-3">
            {REQUIREMENTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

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
          <Link href="/events" className="hover:underline">Competitions</Link>
          <Link href="/partners" className="hover:underline">Partners &amp; Sponsors</Link>
          <Link href="/prize-pool" className="hover:underline">Prize Pool</Link>
          <Link href="/memories" className="hover:underline">Enigma 1.0 Memories</Link>
          <Link href="/#location" className="hover:underline">Venue &amp; Location</Link>
        </nav>
      </div>
    </ExperienceFrame>
  );
}
