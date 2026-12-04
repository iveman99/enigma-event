import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import Link from "next/link";

export const metadata = {
  title: "About Enigma 2.0 | UDCS, University of Mumbai",
  description:
    "Enigma 2.0 is the official Techfest of the Department of Computer Science, University of Mumbai. Join us on 16 January 2027 at Vidyanagari, Kalina, Mumbai for coding challenges, campus puzzles and esports.",
  alternates: { canonical: "https://www.enigmaudcs.in/about" },
};

export default function AboutPage() {
  return (
    <ExperienceFrame>
      <div className="mx-auto max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-cyan-200">Enigma 2.0 · UDCS</p>
        <h1 className="mt-8 text-3xl font-bold sm:text-4xl">About Enigma 2.0</h1>
        <p className="mt-6 leading-relaxed text-slate-300">
          Enigma 2.0 is the official Techfest of the Department of Computer Science, University of Mumbai. Join us on 16 January 2027 at Vidyanagari, Kalina, Mumbai for coding challenges, campus puzzles and esports.
        </p>
        <p className="mt-6">
          Open to bachelor’s and master’s students. Explore Prompt &amp; Play, Enigtron, Battlegrounds ENIGMA Series (BGES) and The Last Key.
        </p>
        <nav className="mt-12 flex gap-6">
          <Link href="/about">About</Link>
          <Link href="/#events">Events</Link>
          <Link href="/#location">Location</Link>
        </nav>
      </div>
    </ExperienceFrame>
  );
}
