import type { Metadata } from "next";
import Link from "next/link";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { eventPath } from "@/lib/registration";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/seo";

const title = "Prize Pool (₹25,000+) | ENIGMA 2.0, UDCS";
const description =
  "Explore the ₹25,000+ cash prize pool across Prompt & Play, Enigtron, The Last Key, and BGES at ENIGMA 2.0, Department of Computer Science, University of Mumbai.";

export const metadata: Metadata = {
  title: "Prize Pool (₹25,000+)",
  description,
  keywords: [
    "ENIGMA 2.0 Prize Pool",
    "UDCS Techfest prizes",
    "Mumbai coding competition prizes",
    "BGMI tournament prize pool Mumbai",
  ],
  alternates: { canonical: `${SITE_URL}/prize-pool` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/prize-pool`,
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

export default function PrizePoolPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Prize Pool", path: "/prize-pool" },
  ]);

  return (
    <ExperienceFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="mx-auto max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-cyan-200">Enigma 2.0 · UDCS</p>
        <h1 className="mt-6 text-3xl font-bold sm:text-4xl">₹25,000+ Prize Pool</h1>
        <p className="mt-4 text-slate-300">
          Explore the cash prize breakdown across all four competitions at Enigma 2.0 on 16 January 2027.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {ENIGMA2_EVENTS.slice(0, 4).map((event) => (
            <Link
              key={event.id}
              href={eventPath(event.id)}
              className="block rounded-2xl border border-white/15 bg-[#0d2031]/75 p-5 hover:border-cyan-300/45 transition-colors"
            >
              <h2 className="text-xl font-semibold text-white">{event.title}</h2>
              <p className="mt-2 font-mono text-lg font-bold text-amber-300">{event.prizePool}</p>
              <p className="mt-1 text-xs text-slate-400">{event.fee}</p>
            </Link>
          ))}
        </div>
        <nav className="mt-10 flex flex-wrap gap-6 text-sm text-cyan-200">
          <Link href="/about" className="hover:underline">About Enigma 2.0</Link>
          <Link href="/#events" className="hover:underline">Events &amp; Registration</Link>
          <Link href="/partners/60db" className="hover:underline">Participant Perks</Link>
        </nav>
      </div>
    </ExperienceFrame>
  );
}
