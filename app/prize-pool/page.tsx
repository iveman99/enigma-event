import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import Link from "next/link";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import { eventPath } from "@/lib/registration";

export const metadata = {
  title: "Prize Pool | Enigma 2.0, UDCS",
  description:
    "Explore the Enigma 2.0 prize pool and competition prizes at the official Techfest of the Department of Computer Science, University of Mumbai.",
  alternates: { canonical: "https://www.enigmaudcs.in/prize-pool" },
};

export default function PrizePoolPage() {
  return (
    <ExperienceFrame>
      <div className="mx-auto max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-cyan-200">Enigma 2.0 · UDCS</p>
        <h1 className="mt-8 text-3xl font-bold sm:text-4xl">Prize Pool</h1>
        <p className="mt-6 text-slate-300">
          Explore the competition prizes for Enigma 2.0 on 16 January 2027.
        </p>
        {ENIGMA2_EVENTS.slice(0, 4).map((event) => (
          <Link
            key={event.id}
            href={eventPath(event.id)}
            className="mt-6 block rounded-xl border border-white/15 bg-[#0d2031]/75 p-5 hover:border-cyan-300/40 transition-colors"
          >
            <h2 className="text-xl">{event.title}</h2>
            <p className="mt-2 text-cyan-200">{event.prizePool}</p>
          </Link>
        ))}
        <nav className="mt-10 flex gap-6">
          <Link href="/about">About</Link>
          <Link href="/#events">Events and registration</Link>
        </nav>
      </div>
    </ExperienceFrame>
  );
}
