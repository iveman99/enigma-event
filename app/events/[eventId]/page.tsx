import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import EventArtwork from "@/components/enigma2/EventArtwork";
import EventRegistrationEntry from "@/components/enigma2/EventRegistrationEntry";
import { ENIGMA2_EVENTS, type Enigma2Event } from "@/lib/enigma2Data";
import { eventPath, eventSlug, resolveEventId } from "@/lib/registration";
import { buildBreadcrumbSchema, SITE_URL, UDCS_ORGANIZATION, UDCS_PLACE } from "@/lib/seo";

const events = ENIGMA2_EVENTS.slice(0, 4);

const ACCENT_THEMES: Record<
  Enigma2Event["accentColor"],
  {
    pill: string;
    gradientText: string;
    glow: string;
    iconBox: string;
    bar: string;
    ruleBadge: string;
  }
> = {
  cyan: {
    pill: "border-cyan-400/35 bg-cyan-950/45 text-cyan-200",
    gradientText: "from-cyan-200 via-sky-300 to-amber-200",
    glow: "rgba(34,211,238,0.18)",
    iconBox: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
    bar: "from-cyan-400 to-sky-300",
    ruleBadge: "border-cyan-400/30 bg-cyan-400/10 text-cyan-200",
  },
  magenta: {
    pill: "border-fuchsia-400/35 bg-fuchsia-950/45 text-fuchsia-200",
    gradientText: "from-fuchsia-200 via-pink-300 to-amber-200",
    glow: "rgba(217,70,239,0.18)",
    iconBox: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-300",
    bar: "from-fuchsia-400 to-pink-300",
    ruleBadge: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200",
  },
  violet: {
    pill: "border-violet-400/35 bg-violet-950/45 text-violet-200",
    gradientText: "from-violet-200 via-purple-300 to-cyan-200",
    glow: "rgba(139,92,246,0.2)",
    iconBox: "border-violet-400/30 bg-violet-400/10 text-violet-300",
    bar: "from-violet-400 to-purple-300",
    ruleBadge: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  },
  green: {
    pill: "border-emerald-400/35 bg-emerald-950/45 text-emerald-200",
    gradientText: "from-emerald-200 via-teal-300 to-amber-200",
    glow: "rgba(16,185,129,0.18)",
    iconBox: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    bar: "from-emerald-400 to-teal-300",
    ruleBadge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  },
  blue: {
    pill: "border-sky-400/35 bg-sky-950/45 text-sky-200",
    gradientText: "from-sky-200 via-cyan-300 to-amber-200",
    glow: "rgba(56,189,248,0.18)",
    iconBox: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    bar: "from-sky-400 to-cyan-300",
    ruleBadge: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  },
};

export function generateStaticParams() {
  return events.map((event) => ({ eventId: eventSlug(event.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ eventId: string }>;
}): Promise<Metadata> {
  const { eventId } = await params;
  const resolvedId = resolveEventId(eventId);
  const event = resolvedId ? events.find((e) => e.id === resolvedId) : undefined;
  if (!event) {
    return { title: "Event not found", robots: { index: false, follow: false } };
  }
  const canonicalUrl = `${SITE_URL}${eventPath(event.id)}`;
  const title = `${event.title} | ENIGMA 2.0 · UDCS Techfest`;
  const description = `${event.fullDescription} Fee: ${event.fee}. Prize Pool: ${event.prizePool} at UDCS, University of Mumbai (16 Jan 2027).`;

  return {
    title: event.title,
    description,
    keywords: [
      event.title,
      `${event.title} ENIGMA 2.0`,
      `${event.title} Mumbai University`,
      event.category,
      "ENIGMA 2.0",
      "UDCS Techfest",
      "University of Mumbai",
      "Mumbai college competition 2027",
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "ENIGMA 2.0 | UDCS",
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: "/images/enigma2-celestial-hero.jpg",
          width: 1200,
          height: 675,
          alt: `${event.title} — ENIGMA 2.0`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/enigma2-celestial-hero.jpg"],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const resolvedId = resolveEventId(eventId);
  const event = resolvedId ? events.find((e) => e.id === resolvedId) : undefined;
  if (!event) notFound();

  const canonicalSlug = eventSlug(event.id);
  if (eventId !== canonicalSlug) {
    permanentRedirect(eventPath(event.id));
  }

  const track = events.indexOf(event) + 1;
  const totalMarks = event.judgingCriteria?.reduce((sum, item) => sum + item.marks, 0) ?? 100;
  const theme = ACCENT_THEMES[event.accentColor] || ACCENT_THEMES.cyan;

  const teamLabel =
    event.minTeamSize === event.maxTeamSize
      ? `${event.badge} (${event.minTeamSize})`
      : `${event.badge} (${event.minTeamSize}–${event.maxTeamSize} members)`;

  const canonicalUrl = `${SITE_URL}${eventPath(event.id)}`;
  const eventSchema = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Events", path: "/#events" },
        { name: event.title, path: eventPath(event.id) },
      ]),
      {
        "@type": "Event",
        name: `${event.title} — ENIGMA 2.0`,
        description: event.fullDescription,
        startDate: "2027-01-16T09:00:00+05:30",
        endDate: "2027-01-16T17:30:00+05:30",
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        url: canonicalUrl,
        image: `${SITE_URL}/images/enigma2-celestial-hero.jpg`,
        location: UDCS_PLACE,
        organizer: UDCS_ORGANIZATION,
        offers: {
          "@type": "Offer",
          price: "149",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: canonicalUrl,
        },
      },
      ...(event.videoUrl
        ? [
            {
              "@type": "VideoObject",
              name: `${event.title} — Official Event Briefing Video`,
              description: event.shortDescription,
              thumbnailUrl: `${SITE_URL}/images/enigma2-celestial-hero.jpg`,
              uploadDate: "2026-12-04T00:00:00+05:30",
              contentUrl: `${SITE_URL}${event.videoUrl}`,
              embedUrl: canonicalUrl,
            },
          ]
        : []),
    ],
  };

  return (
    <ExperienceFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
      />
      <div className="relative space-y-10">
        {/* Top Back Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#events"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-300/40 hover:text-white transition-all"
          >
            <ArrowLeft size={13} />
            <span>Back to events</span>
          </Link>

          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.2em] ${theme.pill}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            Challenge 0{track} · {event.category}
          </span>
        </div>

        {/* Hero Section */}
        <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          <div className="space-y-5">
            <h1 className="font-[family-name:var(--font-orbitron)] text-3xl font-black leading-[1.12] tracking-tight sm:text-5xl xl:text-[3.4rem]">
              <span className={`text-transparent bg-clip-text bg-gradient-to-r ${theme.gradientText}`}>
                {event.title}
              </span>
            </h1>

            {event.tagline && (
              <p className="border-l-2 border-cyan-300/60 pl-4 text-sm font-medium tracking-wide text-slate-200 sm:text-base">
                {event.tagline}
              </p>
            )}

            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base sm:leading-7">
              {event.fullDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#registration"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-6 py-3 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] shadow-[0_0_30px_rgba(34,211,238,0.35)] hover:brightness-105 transition-all hover:scale-[1.02]"
              >
                <span>Register Now · {event.fee}</span>
                <ArrowUpRight size={15} />
              </a>
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200">
                Prize Pool: {event.prizePool}
              </span>
            </div>
          </div>

          <EventArtwork
            eventId={event.id}
            videoUrl={event.videoUrl}
            eventTitle={event.title}
          />
        </section>

        {/* 4-Card Bento Key Specs */}
        <dl className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
          {[
            { label: "Date & Time", value: event.date, Icon: CalendarDays },
            { label: "Duration", value: event.duration || event.schedule, Icon: Clock3 },
            { label: "Team Size", value: teamLabel, Icon: Users },
            { label: "Prize Pool", value: event.prizePool, Icon: Trophy },
          ].map(({ label, value, Icon }) => (
            <div
              key={label}
              style={{ boxShadow: "inset 1px 1px 0 rgba(255,255,255,0.08)" }}
              className="rounded-2xl border border-white/10 bg-[#08101f]/90 p-4 sm:p-5 backdrop-blur-xl"
            >
              <dt className="flex items-center gap-2.5 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400">
                <span className={`rounded-lg border p-1.5 ${theme.iconBox}`}>
                  <Icon size={14} />
                </span>
                <span>{label}</span>
              </dt>
              <dd className="mt-3 font-[family-name:var(--font-orbitron)] text-sm font-bold text-white sm:text-base">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Main 2-Column Content + Sticky Registration */}
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_360px]">
          <div className="space-y-10">
            {/* Prize Pool Podium Breakdown */}
            {event.prizeBreakdown && event.prizeBreakdown.length > 0 && (
              <section className="rounded-3xl border border-white/10 bg-[#070f1d]/85 p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-amber-300">
                      Rewards Breakdown
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                      Prize Pool ({event.prizePool})
                    </h2>
                  </div>
                  <Trophy size={22} className="text-amber-300" />
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {event.prizeBreakdown.map((tier, idx) => {
                    const podiumStyle =
                      idx === 0
                        ? "border-amber-400/45 bg-gradient-to-b from-amber-400/15 to-amber-500/[0.03] shadow-[0_0_35px_rgba(251,191,36,0.12)]"
                        : idx === 1
                          ? "border-cyan-300/35 bg-gradient-to-b from-cyan-400/10 to-white/[0.02]"
                          : "border-white/15 bg-white/[0.03]";
                    const amountColor =
                      idx === 0
                        ? "text-amber-300"
                        : idx === 1
                          ? "text-cyan-200"
                          : "text-slate-100";

                    return (
                      <div
                        key={tier.position}
                        className={`rounded-2xl border px-4 py-5 text-center ${podiumStyle}`}
                      >
                        <p className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
                          {tier.position}
                        </p>
                        <p
                          className={`mt-2 font-[family-name:var(--font-orbitron)] text-2xl font-black ${amountColor}`}
                        >
                          {tier.amount}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Rules & Guidelines */}
            <section className="rounded-3xl border border-white/10 bg-[#070f1d]/85 p-5 sm:p-7 space-y-5">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300">
                  Competition Rules
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                  Rules &amp; Guidelines
                </h2>
              </div>

              <ol className="space-y-3">
                {event.rules.map((rule, i) => (
                  <li
                    key={rule}
                    className="flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-[#0a1325]/90 p-4 hover:border-white/20 transition-colors"
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${theme.ruleBadge}`}
                    >
                      0{i + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-slate-200">{rule}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Event Day Notes / Award Categories */}
            {event.participantNotes && event.participantNotes.length > 0 && (
              <section className="rounded-3xl border border-white/10 bg-[#070f1d]/85 p-5 sm:p-7 space-y-4">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300">
                    Highlights &amp; Notes
                  </p>
                  <h2 className="mt-1 font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                    What to Expect
                  </h2>
                </div>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {event.participantNotes.map((note) => (
                    <li
                      key={note}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#0a1325]/90 p-4 text-sm leading-relaxed text-slate-200"
                    >
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Judging Criteria With Visual Score Bars */}
            {(event.judgingCriteria?.length || event.winnerBasis) && (
              <section className="rounded-3xl border border-white/10 bg-[#070f1d]/85 p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300">
                      Evaluation &amp; Scoring
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                      {event.judgingCriteria?.length
                        ? `Judging Criteria (${totalMarks} Marks)`
                        : "Winner Selection"}
                    </h2>
                  </div>
                  {event.judgingCriteria?.length ? (
                    <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-200">
                      Total: {totalMarks} pts
                    </span>
                  ) : null}
                </div>

                {event.judgingCriteria && event.judgingCriteria.length > 0 && (
                  <div className="space-y-3">
                    {event.judgingCriteria.map((row) => (
                      <div
                        key={row.criterion}
                        className="rounded-2xl border border-white/10 bg-[#0a1325]/90 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-white">{row.criterion}</span>
                          <span className="shrink-0 font-mono text-xs font-bold text-cyan-200">
                            {row.marks} marks
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${theme.bar}`}
                            style={{ width: `${Math.min((row.marks / totalMarks) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {event.winnerBasis && (
                  <div className="flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-4 text-sm leading-relaxed text-amber-50">
                    <Sparkles size={17} className="mt-0.5 shrink-0 text-amber-300" />
                    <p>
                      <strong className="text-amber-200">Winning Basis:</strong> {event.winnerBasis}
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* Event Flow Timeline Stepper */}
            {event.eventFlow && event.eventFlow.length > 0 && (
              <section className="rounded-3xl border border-white/10 bg-[#070f1d]/85 p-5 sm:p-7 space-y-5">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300">
                    Run of Show
                  </p>
                  <h2 className="mt-1 font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                    Event Flow ({event.duration || event.schedule})
                  </h2>
                </div>

                <ol className="relative space-y-3 pl-4 before:absolute before:left-[19px] before:top-3 before:bottom-3 before:w-px before:bg-gradient-to-b before:from-cyan-400/60 before:via-sky-400/30 before:to-transparent">
                  {event.eventFlow.map((step, idx) => (
                    <li key={step.activity} className="relative flex items-center gap-4 pl-5">
                      <span className="absolute left-0 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-cyan-300 bg-[#070f1d] shadow-[0_0_10px_rgba(34,211,238,0.6)]" />
                      <div className="flex flex-1 flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0a1325]/90 px-4 py-3.5">
                        <span className="text-sm font-medium text-white">
                          <span className="mr-2 font-mono text-xs text-slate-400">
                            0{idx + 1}.
                          </span>
                          {step.activity}
                        </span>
                        <span className="rounded-full border border-cyan-300/25 bg-cyan-950/50 px-3 py-1 font-mono text-xs font-semibold text-cyan-200">
                          {step.duration}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Coordinators */}
            <section className="rounded-3xl border border-white/10 bg-[#070f1d]/85 p-5 sm:p-7 space-y-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300">
                  Event Support
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                  Questions? Talk to the Team.
                </h2>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {event.coordinators.map((person) => (
                  <a
                    key={person.name}
                    href={`tel:${person.phone.replace(/\s/g, "")}`}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0a1325]/90 p-4 hover:border-cyan-300/45 hover:bg-[#0d182f] transition-all"
                  >
                    <div>
                      <p className="font-semibold text-white group-hover:text-cyan-100 transition-colors">
                        {person.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">{person.role}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-950/40 px-3 py-1.5 font-mono text-xs text-cyan-200 group-hover:border-cyan-300/60">
                      <Phone size={12} />
                      <span>{person.phone}</span>
                    </span>
                  </a>
                ))}
              </div>
            </section>
          </div>

          {/* Sticky Luxury Checkout Card */}
          <aside
            id="registration"
            className="scroll-mt-24 relative rounded-[28px] p-[1.5px] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.75)] lg:sticky lg:top-24"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(145deg, rgba(125,211,252,0.55), rgba(56,189,248,0.12) 45%, rgba(251,191,36,0.45))",
              }}
            />

            <div
              style={{ boxShadow: "inset 1px 1px 0 rgba(255,255,255,0.22)" }}
              className="relative rounded-[26.5px] bg-[#08101f]/96 p-6 sm:p-7 backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300">
                  Official Entry
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-200">
                  UPI Verified Pass
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-[family-name:var(--font-orbitron)] text-4xl font-black text-white">
                  {event.fee}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {event.feeNote ||
                  (event.badge === "Team"
                    ? "One registration and payment per team."
                    : event.badge === "Solo"
                      ? "One registration per participant."
                      : `Enter solo or with a team of up to ${event.maxTeamSize}.`)}
              </p>

              <div className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-xs text-slate-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Team Size</span>
                  <span className="font-medium text-white">{teamLabel}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Prize Pool</span>
                  <span className="font-semibold text-amber-300">{event.prizePool}</span>
                </div>
              </div>

              <div className="mt-6">
                <EventRegistrationEntry eventId={event.id} title={event.title} />
              </div>

              <p className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
                <MapPin size={14} className="mt-0.5 shrink-0 text-cyan-300" />
                <span>{event.venue}</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </ExperienceFrame>
  );
}
