import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  AudioLines,
  Cpu,
  Gift,
  Globe,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";

export const metadata: Metadata = {
  title: "60db.ai — Official Voice AI Partner | Enigma 2.0",
  description:
    "Official Voice AI Partner of Enigma 2.0. Watch the 60db.ai brand film and claim $22 Creator Plan (400,000 credits free for 1 month) included for every participant.",
  alternates: { canonical: "https://www.enigmaudcs.in/enigma2/partners/60db" },
};

const HIGHLIGHTS = [
  {
    icon: AudioLines,
    title: "Studio-Grade Voice & Speech",
    points: [
      "500+ expressive voices across 30+ languages",
      "48 kHz audio output across every plan",
      "Instant voice cloning even on the Free tier",
      "Real-time & file Speech-to-Text in 40+ languages",
    ],
  },
  {
    icon: Cpu,
    title: "Built-in Reasoning & Memory",
    points: [
      "Vyas engine for real-time agent reasoning",
      "Smriti persistent memory across conversations",
      "Judge module for automated decision verification",
      "Native voice agents with CRM & helpdesk integrations",
    ],
  },
  {
    icon: Zap,
    title: "Developer-First Stack",
    points: [
      "Sub-200 ms ultra-low-latency streaming TTS",
      "Realtime WebSocket API & MCP server support",
      "1,000+ ready developer tools and integrations",
      "Unlimited concurrency (Pro) & unlimited team seats",
    ],
  },
  {
    icon: Globe,
    title: "Global Telephony & Licensing",
    points: [
      "Phone numbers & SIP routing across 190+ countries",
      "Commercial license included on all plans",
      "3–4× more credits per dollar for builders",
      "Creator tier: 400,000 monthly credits ($22 value)",
    ],
  },
];

export default function SixtyDbPartnerPage() {
  return (
    <ExperienceFrame>
      <div className="mx-auto max-w-5xl space-y-10">
        <Link
          href="/enigma2#partners"
          className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-cyan-200 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Enigma 2.0 Partners</span>
        </Link>

        {/* Hero Header */}
        <header className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-200">
            <Sparkles size={13} />
            <span>Official Voice AI Partner · Enigma 2.0</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-4 backdrop-blur-md">
              <Image
                src="/images/partners/60db-logo.png"
                alt="60db.ai"
                width={180}
                height={91}
                className="h-12 sm:h-14 w-auto object-contain"
                priority
              />
            </div>

            <div className="space-y-1.5 max-w-2xl">
              <h1 className="font-[family-name:var(--font-orbitron)] text-3xl sm:text-5xl font-black tracking-tight text-white">
                60db.ai Brand Showcase
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Voice AI infrastructure with built-in reasoning, memory, and global telephony — giving builders 3–4× more credits and production-ready speed.
              </p>
            </div>
          </div>
        </header>

        {/* Full Video Player */}
        <section aria-label="60db.ai full brand video" className="space-y-3">
          <div className="relative overflow-hidden rounded-3xl border border-cyan-300/35 bg-black shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(6,182,212,0.18)]">
            <video
              src="/videos/60db-brand.mp4"
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full bg-black object-contain"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>Official 60db.ai introduction film · Voice AI for builders</span>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://60db.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-cyan-200 hover:text-white underline underline-offset-4"
              >
                <span>Visit 60db.ai</span>
                <ArrowUpRight size={13} />
              </a>
              <a
                href="https://60db.ai/pricing"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-cyan-200 hover:text-white underline underline-offset-4"
              >
                <span>View Plans</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </section>

        {/* Participant Offer Banner */}
        <section className="rounded-3xl border border-amber-400/45 bg-gradient-to-r from-amber-500/15 via-[#101829]/90 to-cyan-500/10 p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-amber-300 font-bold">
                <Gift size={15} />
                <span>Included With Enigma 2.0 Participation</span>
              </div>
              <h2 className="font-[family-name:var(--font-orbitron)] text-2xl sm:text-3xl font-black text-white">
                Creator Plan ($22 Value) — 4,00,000 Credits Free for 1 Month
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Every registered ENIGMA 2.0 participant receives 1 full month of the 60db.ai Creator Plan (<strong className="text-white">400,000 credits</strong>, worth <strong className="text-amber-300">$22</strong>) completely free to experiment, build voice agents, and power hackathon prototypes.
              </p>
            </div>

            <div className="shrink-0 flex flex-col gap-2.5">
              <a
                href="https://60db.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 px-6 py-3.5 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-black shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:brightness-110 transition-all"
              >
                <span>Open 60db.ai</span>
                <ArrowUpRight size={15} />
              </a>
              <Link
                href="/enigma2#events"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-medium text-white hover:bg-white/10 transition-colors"
              >
                <ShieldCheck size={14} className="text-cyan-300" />
                <span>Register for Enigma 2.0</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Core Capabilities Grid */}
        <section className="space-y-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-cyan-200">
              Platform Architecture
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-orbitron)] text-2xl sm:text-3xl font-bold text-white">
              Why Builders Ship With 60db.ai
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {HIGHLIGHTS.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-white/15 bg-[#0b1828]/80 p-6 backdrop-blur-md space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-200">
                    <item.icon size={19} />
                  </div>
                  <h3 className="font-[family-name:var(--font-orbitron)] text-base font-bold text-white">
                    {item.title}
                  </h3>
                </div>

                <ul className="space-y-2 text-sm text-slate-300">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-300 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </ExperienceFrame>
  );
}
