import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, Download, ExternalLink, MapPin, Trophy } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { eventPath } from "@/lib/registration";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/seo";

const title = "Official Brochure (12-Page PDF) | ENIGMA 2.0 · UDCS";
const description =
  "Read online or download the official 12-page ENIGMA 2.0 Techfest brochure (16 Jan 2027, UDCS Kalina Campus, University of Mumbai) with full event details, prizes, schedule, partners & contacts.";

export const metadata: Metadata = {
  title: "Official Brochure (PDF)",
  description,
  keywords: [
    "ENIGMA 2.0 brochure",
    "ENIGMA 2.0 PDF",
    "UDCS Techfest brochure 2027",
    "University of Mumbai techfest rulebook",
    "Enigtron Prompt and Play BGES The Last Key brochure",
  ],
  alternates: { canonical: `${SITE_URL}/brochure` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/brochure`,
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

const BROCHURE_SCHEDULE = [
  { time: "09:00 – 09:30 AM", title: "Check-in at UDCS" },
  { time: "09:45 – 10:00 AM", title: "Inauguration" },
  { time: "10:00 AM – 01:00 PM", title: "Enigtron (4 Rounds)" },
  { time: "01:15 – 03:45 PM", title: "Prompt & Play (Choose One)" },
  { time: "01:15 – 03:15 PM", title: "BGES — Battleground ENIGMA Series (Choose One)" },
  { time: "04:00 – 05:30 PM", title: "The Last Key (Treasure Hunt)" },
  { time: "05:30 – 06:00 PM", title: "Prize Distribution & Closing" },
];

const EVENT_TIME_BADGES: Record<string, string> = {
  "blind-dates": "10:00 AM – 01:00 PM",
  "compile-vibes": "01:15 – 03:45 PM",
  "fifa-addicts": "01:15 – 03:15 PM",
  "decode-hunt": "04:00 – 05:30 PM",
};

export default function BrochurePage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Brochure", path: "/brochure" },
  ]);

  const paidEvents = ENIGMA2_EVENTS.filter((event) => event.id !== "the-arcade");

  return (
    <ExperienceFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      <div className="space-y-8">
        {/* Header & Primary Download / Open Actions */}
        <header className="rounded-3xl border border-white/15 bg-[#08101f]/95 p-6 sm:p-8 shadow-[0_25px_75px_rgba(0,0,0,0.55)]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-950/45 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-200">
                <BookOpen size={13} />
                ENIGMA 2.0 · 12-Page Official PDF
              </p>
              <h1 className="font-[family-name:var(--font-orbitron)] text-3xl font-black tracking-tight text-white sm:text-4xl">
                Official Event Brochure
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Browse all 12 pages of the official ENIGMA 2.0 brochure right here or save the PDF copy for your college notice board and teammates. Covers all 4 competitions, rules, updated 16 Jan 2027 timings, partner perks, and campus directions.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-mono text-slate-300">
                <span className="inline-flex items-center gap-1.5 text-cyan-200">
                  <CalendarDays size={14} /> 16 January 2027 (09:00 AM – 06:00 PM)
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-200">
                  <Trophy size={14} /> ₹25,000+ Total Prize Pool
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <MapPin size={14} className="text-cyan-300" /> UDCS, Kalina Campus
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <a
                href="/enigma-2.0-brochure.pdf"
                download="ENIGMA-2.0-Brochure.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-6 py-3 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#060911] shadow-[0_4px_24px_rgba(251,191,36,0.35)] hover:brightness-105 transition-all"
              >
                <Download size={15} />
                <span>Download Brochure (PDF)</span>
              </a>
              <a
                href="/enigma-2.0-brochure.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-300/10 px-6 py-3 font-[family-name:var(--font-orbitron)] text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-300/20 hover:text-white transition-all"
              >
                <span>Open Fullscreen PDF</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </header>

        {/* Inline 12-Page PDF Reader */}
        <section aria-label="12-Page ENIGMA 2.0 Brochure PDF Viewer" className="rounded-3xl border border-white/15 bg-[#060c18] p-2 sm:p-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3 pt-1 text-xs font-mono text-slate-300">
            <span>ENIGMA-2.0-Brochure.pdf · 12 Pages</span>
            <a
              href="/enigma-2.0-brochure.pdf"
              download="ENIGMA-2.0-Brochure.pdf"
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
            >
              <Download size={13} /> Save PDF copy
            </a>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b1222]">
            <object
              data="/enigma-2.0-brochure.pdf#view=FitH"
              type="application/pdf"
              className="h-[68vh] min-h-[440px] w-full sm:h-[78vh] sm:min-h-[640px]"
              aria-label="ENIGMA 2.0 Official 12-Page Brochure PDF"
            >
              <iframe
                src="/enigma-2.0-brochure.pdf#view=FitH"
                title="ENIGMA 2.0 Official 12-Page Brochure PDF"
                className="h-[68vh] min-h-[440px] w-full sm:h-[78vh] sm:min-h-[640px]"
              />
              <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="max-w-md text-sm text-slate-300">
                  Your mobile browser doesn&apos;t display embedded PDFs inline. Tap below to read or download the full 12-page ENIGMA 2.0 brochure directly.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href="/enigma-2.0-brochure.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-300/40 bg-cyan-300/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-100"
                  >
                    Open Fullscreen PDF <ExternalLink size={14} />
                  </a>
                  <a
                    href="/enigma-2.0-brochure.pdf"
                    download="ENIGMA-2.0-Brochure.pdf"
                    className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950"
                  >
                    <Download size={14} /> Download PDF
                  </a>
                </div>
              </div>
            </object>
          </div>
        </section>

        {/* Quick Mobile-Friendly Brochure Breakdown (All Key Pages At A Glance) */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#08101f]/90 p-6 space-y-4">
            <h2 className="font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
              Competitions Inside the Brochure
            </h2>
            <div className="space-y-3">
              {paidEvents.map((ev) => (
                <Link
                  key={ev.id}
                  href={eventPath(ev.id)}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 hover:border-cyan-300/45 hover:bg-white/[0.06] transition-all group"
                >
                  <div className="min-w-0">
                    <p className="font-[family-name:var(--font-orbitron)] text-sm font-bold text-white group-hover:text-cyan-200 truncate">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 text-xs font-mono text-slate-400">
                      {EVENT_TIME_BADGES[ev.id]} · {ev.minTeamSize}–{ev.maxTeamSize} members
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-right">
                    <div>
                      <p className="text-xs font-bold text-amber-300">{ev.prizePool}</p>
                      <p className="text-[11px] font-mono text-emerald-300">{ev.fee}</p>
                    </div>
                    <ArrowUpRight size={15} className="text-slate-400 group-hover:text-cyan-300" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#08101f]/90 p-6 space-y-4">
            <h2 className="font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
              Updated 16 Jan 2027 Schedule
            </h2>
            <ol className="space-y-2.5 text-sm">
              {BROCHURE_SCHEDULE.map((slot) => (
                <li
                  key={slot.title}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-2.5"
                >
                  <span className="font-medium text-white">{slot.title}</span>
                  <span className="font-mono text-xs text-cyan-300">{slot.time}</span>
                </li>
              ))}
            </ol>
            <div className="pt-2 flex flex-wrap gap-3 text-xs text-slate-300">
              <span>Questions?</span>
              <a href="mailto:veman@enigmaudcs.in" className="text-cyan-300 hover:underline">
                veman@enigmaudcs.in
              </a>
              <span>·</span>
              <a href="mailto:mayur@enigmaudcs.in" className="text-cyan-300 hover:underline">
                mayur@enigmaudcs.in
              </a>
              <span>·</span>
              <a href="tel:+918828069553" className="text-cyan-300 hover:underline">
                +91 88280 69553
              </a>
            </div>
          </div>
        </section>
      </div>
    </ExperienceFrame>
  );
}
