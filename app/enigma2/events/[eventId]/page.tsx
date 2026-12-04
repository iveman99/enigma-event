import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, PlayCircle, Trophy, Users } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import EventArtwork from "@/components/enigma2/EventArtwork";
import EventRegistrationEntry from "@/components/enigma2/EventRegistrationEntry";
import PartnerVideoPlayer from "@/components/enigma2/PartnerVideoPlayer";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";

const events = ENIGMA2_EVENTS.slice(0, 4);

export function generateStaticParams() {
  return events.map((event) => ({ eventId: event.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ eventId: string }>;
}): Promise<Metadata> {
  const { eventId } = await params;
  const event = events.find((e) => e.id === eventId);
  return {
    title: event ? `${event.title} | Enigma 2.0` : "Event not found",
    description: event?.shortDescription,
    alternates: { canonical: `https://www.enigmaudcs.in/enigma2/events/${eventId}` },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const event = events.find((e) => e.id === eventId);
  if (!event) notFound();
  const track = events.indexOf(event) + 1;
  const totalMarks = event.judgingCriteria?.reduce((sum, item) => sum + item.marks, 0) ?? 100;

  return (
    <ExperienceFrame>
      <Link href="/#events" className="text-xs text-slate-400 hover:text-cyan-200">
        ← Back to events
      </Link>

      <section className="grid items-center gap-6 py-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:py-10">
        <div>
          <p className="text-[10px] uppercase tracking-[.3em] text-cyan-200">
            Challenge 0{track} / {event.category}
          </p>
          <h1 className="mt-5 max-w-2xl font-[family-name:var(--font-orbitron)] text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl xl:text-6xl">
            {event.title}
          </h1>
          {event.tagline && (
            <p className="mt-3 text-sm font-medium tracking-wide text-cyan-200/90">
              {event.tagline}
            </p>
          )}
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
            {event.fullDescription}
          </p>
          <a
            href="#registration"
            className="mt-7 inline-flex items-center gap-3 text-sm font-medium text-cyan-200 hover:text-white transition-colors"
          >
            Join the challenge
            <ArrowUpRight size={17} />
          </a>
        </div>
        <EventArtwork eventId={event.id} />
      </section>

      <dl className="grid grid-cols-2 gap-5 border-y border-white/15 py-6 md:grid-cols-4">
        {[
          { label: "Date & Time", value: event.date, Icon: CalendarDays },
          { label: "Duration", value: event.duration || event.schedule, Icon: Clock3 },
          {
            label: "Participation",
            value:
              event.minTeamSize === event.maxTeamSize
                ? `${event.badge} (${event.minTeamSize})`
                : `${event.badge} (${event.minTeamSize}–${event.maxTeamSize} members)`,
            Icon: Users,
          },
          { label: "Prize pool", value: event.prizePool, Icon: Trophy },
        ].map(({ label, value, Icon }) => (
          <div key={label}>
            <dt className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-400">
              <Icon size={13} />
              {label}
            </dt>
            <dd className="mt-2 text-sm font-medium text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1fr_340px]">
        <div className="space-y-12">
          {/* Event Video Explanation (Live player or placeholder until uploaded) */}
          <section>
            <p className="text-[10px] uppercase tracking-[.25em] text-cyan-200">Video Walkthrough</p>
            <h2 className="mt-2 text-2xl font-semibold">Event Explanation</h2>
            <div className="mt-5">
              {event.videoUrl ? (
                <PartnerVideoPlayer src={event.videoUrl} />
              ) : (
                <div className="relative flex aspect-video w-full flex-col items-center justify-center rounded-3xl border border-dashed border-cyan-300/25 bg-[#081220]/70 p-6 text-center">
                  <div className="rounded-full border border-cyan-300/30 bg-cyan-950/40 p-4 text-cyan-300">
                    <PlayCircle size={32} strokeWidth={1.5} />
                  </div>
                  <p className="mt-4 font-[family-name:var(--font-orbitron)] text-sm font-bold tracking-wide text-white">
                    Video Explanation Coming Soon
                  </p>
                  <p className="mt-1.5 max-w-md text-xs text-slate-400">
                    A short briefing video explaining the rules, rounds, and winning strategy for {event.title} will be added here shortly.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Prize Breakdown (when specified) */}
          {event.prizeBreakdown && event.prizeBreakdown.length > 0 && (
            <section>
              <p className="text-[10px] uppercase tracking-[.25em] text-amber-300">Rewards</p>
              <h2 className="mt-2 text-2xl font-semibold">Prize Pool Breakdown ({event.prizePool})</h2>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {event.prizeBreakdown.map((tier) => (
                  <div
                    key={tier.position}
                    className="rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-4 text-center"
                  >
                    <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      {tier.position}
                    </p>
                    <p className="mt-1.5 font-[family-name:var(--font-orbitron)] text-lg sm:text-2xl font-bold text-amber-300">
                      {tier.amount}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Rules */}
          <section>
            <p className="text-[10px] uppercase tracking-[.25em] text-cyan-200">Before you enter</p>
            <h2 className="mt-3 text-3xl font-semibold">Rules &amp; Guidelines.</h2>
            <ol className="mt-6 divide-y divide-white/10">
              {event.rules.map((rule, i) => (
                <li key={rule} className="flex gap-5 py-5">
                  <span className="pt-1 font-mono text-[11px] text-cyan-200/60">0{i + 1}</span>
                  <p className="text-sm leading-7 text-slate-300">{rule}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Extra Participant Information */}
          {event.participantNotes && event.participantNotes.length > 0 && (
            <section>
              <p className="text-[10px] uppercase tracking-[.25em] text-cyan-200">Event Day Notes</p>
              <h2 className="mt-2 text-2xl font-semibold">What to expect.</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {event.participantNotes.map((note) => (
                  <li
                    key={note}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-300"
                  >
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-cyan-300" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Judging Criteria & Winner Basis */}
          {event.judgingCriteria && event.judgingCriteria.length > 0 && (
            <section>
              <p className="text-[10px] uppercase tracking-[.25em] text-cyan-200">Scoring System</p>
              <h2 className="mt-2 text-2xl font-semibold">Judging Criteria ({totalMarks} Marks)</h2>
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.03]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-white/[0.04] text-xs font-mono uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3">Criterion</th>
                      <th className="px-5 py-3 text-right">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {event.judgingCriteria.map((row) => (
                      <tr key={row.criterion}>
                        <td className="px-5 py-3.5 text-slate-200">{row.criterion}</td>
                        <td className="px-5 py-3.5 text-right font-mono font-semibold text-cyan-200">
                          {row.marks}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-cyan-400/[0.07]">
                      <td className="px-5 py-3.5 font-semibold text-white">Total Marks</td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-white">
                        {totalMarks}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {event.winnerBasis && (
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  <strong className="text-white">Winner selection:</strong> {event.winnerBasis}
                </p>
              )}
            </section>
          )}

          {/* Event Flow */}
          {event.eventFlow && event.eventFlow.length > 0 && (
            <section>
              <p className="text-[10px] uppercase tracking-[.25em] text-cyan-200">Run of Show</p>
              <h2 className="mt-2 text-2xl font-semibold">Event Flow ({event.duration || "3 Hours"})</h2>
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.03]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-white/[0.04] text-xs font-mono uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3">Activity</th>
                      <th className="px-5 py-3 text-right">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {event.eventFlow.map((step) => (
                      <tr key={step.activity}>
                        <td className="px-5 py-3.5 text-slate-200">{step.activity}</td>
                        <td className="px-5 py-3.5 text-right font-mono text-cyan-200">
                          {step.duration}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Coordinators */}
          <section>
            <h2 className="text-xl font-semibold">Questions? Talk to the team.</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {event.coordinators.map((person) => (
                <a
                  key={person.name}
                  href={`tel:${person.phone.replace(/\s/g, "")}`}
                  className="group border-l border-white/20 py-1 pl-5 transition hover:border-cyan-200"
                >
                  <p className="font-medium text-white">{person.name}</p>
                  <p className="mt-1 text-xs text-slate-400">{person.role}</p>
                  <p className="mt-3 text-sm text-cyan-200">{person.phone} ↗</p>
                </a>
              ))}
            </div>
          </section>
        </div>

        <aside
          id="registration"
          className="scroll-mt-6 rounded-3xl border border-cyan-200/20 bg-[#0d2031]/85 p-7 shadow-2xl backdrop-blur-xl lg:sticky lg:top-8"
        >
          <p className="text-[10px] uppercase tracking-[.25em] text-cyan-200">Event entry</p>
          <h2 className="mt-4 text-3xl font-semibold">{event.fee}</h2>
          <p className="mt-2 text-xs leading-6 text-slate-400">
            {event.feeNote ||
              (event.badge === "Team"
                ? "One registration and payment per team."
                : event.badge === "Solo"
                  ? "One registration per participant."
                  : `Enter solo or with a team of up to ${event.maxTeamSize}.`)}
          </p>
          <div className="mt-6">
            <EventRegistrationEntry eventId={event.id} title={event.title} />
          </div>
          <p className="mt-6 border-t border-white/10 pt-5 text-xs leading-6 text-slate-400">
            {event.venue}
          </p>
        </aside>
      </div>
    </ExperienceFrame>
  );
}
