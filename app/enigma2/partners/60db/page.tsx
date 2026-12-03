import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Gift } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";

export const metadata: Metadata = {
  title: "60db.ai — Official Voice AI Partner | Enigma 2.0",
  description:
    "Watch the 60db.ai brand video and learn about the $22 Creator Plan (400,000 credits free for 1 month) for Enigma 2.0 participants.",
  alternates: { canonical: "https://www.enigmaudcs.in/enigma2/partners/60db" },
};

export default function SixtyDbPartnerPage() {
  return (
    <ExperienceFrame>
      <div className="mx-auto max-w-4xl space-y-8">
        <Link
          href="/enigma2#partners"
          className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-cyan-200 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Partners</span>
        </Link>

        {/* Partner Header */}
        <header className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3">
              <Image
                src="/images/partners/60db-logo.png"
                alt="60db.ai"
                width={140}
                height={71}
                className="h-10 w-auto object-contain"
                priority
              />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-300">
                Official Voice AI Partner · Enigma 2.0
              </p>
              <h1 className="font-[family-name:var(--font-orbitron)] text-2xl sm:text-4xl font-black text-white mt-0.5">
                What is 60db.ai?
              </h1>
            </div>
          </div>

          <a
            href="https://60db.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 font-[family-name:var(--font-orbitron)] text-xs font-bold uppercase tracking-wider text-[#050811] hover:bg-cyan-300 transition-colors"
          >
            <span>Visit 60db.ai</span>
            <ArrowUpRight size={14} />
          </a>
        </header>

        {/* Full Brand Video */}
        <div className="overflow-hidden rounded-3xl border border-cyan-300/30 bg-black shadow-2xl">
          <video
            src="/videos/60db-brand.mp4"
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="aspect-video w-full bg-black object-contain"
          />
        </div>

        {/* Participant Perk */}
        <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-5 flex items-start gap-3.5">
          <Gift size={20} className="text-amber-300 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-[family-name:var(--font-orbitron)] text-base sm:text-lg font-bold text-white">
              ENIGMA 2.0 Participant Perk: $22 Creator Plan (4,00,000 Credits Free for 1 Month)
            </h2>
            <p className="mt-1 text-sm text-slate-200 leading-relaxed">
              Every registered ENIGMA 2.0 participant gets 1 month free on the 60db.ai Creator plan (400,000 credits, $22 value) to build Voice AI apps with 500+ voices, 48 kHz audio, built-in memory &amp; reasoning, and real-time APIs.
            </p>
          </div>
        </div>
      </div>
    </ExperienceFrame>
  );
}
