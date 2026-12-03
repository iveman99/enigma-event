"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AudioLines,
  ArrowUpRight,
  Cpu,
  ExternalLink,
  Gift,
  Globe,
  Handshake,
  Play,
  Sparkles,
  Zap,
} from "lucide-react";
import { cyberAudio } from "@/lib/audio";

const PARTNER_CAPABILITIES = [
  {
    icon: AudioLines,
    title: "500+ Voices · 30+ Languages",
    detail: "48 kHz studio audio, instant voice cloning & real-time 40+ language STT.",
    accent: "text-cyan-300 border-cyan-500/25 bg-cyan-500/10",
  },
  {
    icon: Zap,
    title: "Sub-200ms Streaming Latency",
    detail: "Realtime WebSocket API, MCP server & 1,000+ developer tool integrations.",
    accent: "text-amber-300 border-amber-500/25 bg-amber-500/10",
  },
  {
    icon: Cpu,
    title: "Built-in Reasoning & Memory",
    detail: "Native Vyas (reasoning), Smriti (memory) & Judge (decisions) engine.",
    accent: "text-emerald-300 border-emerald-500/25 bg-emerald-500/10",
  },
  {
    icon: Globe,
    title: "190+ Countries Telephony",
    detail: "Global SIP & phone numbers with commercial license on every plan.",
    accent: "text-violet-300 border-violet-500/25 bg-violet-500/10",
  },
];

const OPEN_ALLIANCE_SLOTS = [
  {
    label: "TITLE SPONSOR",
    status: "1 OF 1 OPEN",
    desc: "Premier naming rights, keynote stage address & hackathon jury seat.",
  },
  {
    label: "TECH & CLOUD PARTNER",
    status: "OPEN",
    desc: "Power hackathon compute, API workshops & developer tracks.",
  },
  {
    label: "GAMING & ARENA PARTNER",
    status: "OPEN",
    desc: "Own the Zero Mercy BGMI esports arena & winner trophies.",
  },
];

const WAVE_BAR_HEIGHTS = [38, 72, 54, 92, 64, 84, 44, 76, 52];

export default function Enigma2Partners() {
  return (
    <section
      id="partners"
      className="py-24 sm:py-32 relative overflow-hidden bg-[#07080d] select-none text-gray-100"
    >
      {/* Top Laser Boundary */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent pointer-events-none" />

      {/* Ambient Backlights */}
      <div className="absolute top-1/4 -left-24 w-[520px] h-[520px] bg-cyan-500/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-24 w-[520px] h-[520px] bg-amber-500/10 rounded-full blur-[160px] pointer-events-none" />

      {/* Subtle Matrix Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.12) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 md:px-14 lg:px-20 xl:px-28 2xl:px-32 relative z-10 space-y-12 sm:space-y-14">
        {/* SECTION HEADER */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/45 border border-cyan-400/35 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="font-[family-name:var(--font-orbitron)] text-[10px] sm:text-xs font-bold text-cyan-200 tracking-[0.22em] uppercase">
              OFFICIAL PARTNERS &amp; SPONSORS
            </span>
          </div>

          <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.08] drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)]">
            POWERED BY{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 drop-shadow-[0_0_30px_rgba(6,182,212,0.5)]">
              INNOVATORS.
            </span>
          </h2>

          <p className="text-gray-300 font-sans text-sm sm:text-base leading-relaxed">
            Welcoming industry pioneers backing ENIGMA 2.0 builders with real production AI tools and exclusive creator access.
          </p>
        </div>

        {/* FLAGSHIP PARTNER SPOTLIGHT — 60DB.AI */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl border border-cyan-400/35 bg-gradient-to-br from-[#0b1323]/95 via-[#090d18]/95 to-[#06080f] p-6 sm:p-9 lg:p-11 shadow-[0_25px_70px_rgba(0,0,0,0.75),0_0_45px_rgba(6,182,212,0.12)] backdrop-blur-2xl overflow-hidden"
        >
          {/* Corner Standoff Accents */}
          <div className="absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t-2 border-l-2 border-cyan-400/70 pointer-events-none" />
          <div className="absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t-2 border-r-2 border-amber-400/70 pointer-events-none" />
          <div className="absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b-2 border-l-2 border-amber-400/70 pointer-events-none" />
          <div className="absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b-2 border-r-2 border-cyan-400/70 pointer-events-none" />

          {/* Top Official Partner Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-7 border-b border-white/10">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/40">
              <Sparkles size={13} className="text-emerald-300" />
              <span className="font-[family-name:var(--font-orbitron)] text-[10px] sm:text-xs font-bold tracking-[0.18em] text-emerald-200 uppercase">
                OFFICIAL VOICE AI PARTNER OF ENIGMA 2.0
              </span>
            </div>

            {/* Subtle Equalizer Telemetry */}
            <div className="flex items-center gap-2 text-[11px] font-mono text-cyan-300/90">
              <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                {WAVE_BAR_HEIGHTS.map((height, idx) => (
                  <span
                    key={idx}
                    className="w-[3px] rounded-full bg-gradient-to-t from-cyan-400 to-amber-300 animate-pulse"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${idx * 120}ms`,
                    }}
                  />
                ))}
              </div>
              <span className="uppercase tracking-widest text-[10px]">VOICE + REASONING ENGINE</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN: BRAND IDENTITY + $22 / 400K PARTICIPANT PERK + CTAS */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-5">
                <div className="relative px-5 py-3.5 rounded-2xl bg-white/[0.04] border border-white/15 shadow-inner">
                  <Image
                    src="/images/partners/60db-logo.png"
                    alt="60db.ai — Official Voice AI Partner"
                    width={170}
                    height={86}
                    className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_0_18px_rgba(6,182,212,0.35)]"
                  />
                </div>
                <div>
                  <div className="text-xs font-mono text-cyan-300 uppercase tracking-[0.2em] font-semibold">
                    60DB.AI
                  </div>
                  <h3 className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl text-white tracking-tight">
                    Next-Gen Voice AI Agents
                  </h3>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">
                    3–4× more credits · Built-in memory &amp; reasoning · Sub-200ms TTS
                  </p>
                </div>
              </div>

              <p className="text-sm sm:text-base text-gray-300 leading-relaxed font-sans">
                Build real-time conversational voice agents powered by native reasoning (<strong className="text-white">Vyas</strong>), persistent memory (<strong className="text-white">Smriti</strong>), studio-grade 48 kHz voices, and global telephony across 190+ countries.
              </p>

              {/* EXCLUSIVE PARTICIPANT PERK BANNER */}
              <div className="relative rounded-2xl border border-amber-400/50 bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-cyan-500/10 p-5 shadow-[0_0_30px_rgba(245,158,11,0.16)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-amber-300">
                      <Gift size={13} className="text-amber-300" />
                      <span>EXCLUSIVE PERK FOR EVERY ENIGMA 2.0 PARTICIPANT</span>
                    </div>
                    <div className="font-[family-name:var(--font-orbitron)] font-black text-xl sm:text-2xl text-white tracking-tight">
                      <span className="text-amber-300">$22</span> Creator Plan ·{" "}
                      <span className="text-cyan-300">4,00,000 Credits</span> FREE
                    </div>
                    <p className="text-xs sm:text-sm text-gray-200 font-sans">
                      Every registered ENIGMA 2.0 participant unlocks <strong className="text-white">1 Month Free</strong> of the Creator tier (<span className="text-amber-200 font-semibold">400,000 credits</span>, $22 value) to prototype and ship Voice AI apps.
                    </p>
                  </div>

                  <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between rounded-xl bg-black/45 border border-amber-400/30 px-4 py-2.5 text-center sm:text-right">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
                      1 MONTH FREE
                    </span>
                    <span className="font-[family-name:var(--font-orbitron)] font-black text-lg sm:text-xl text-amber-300">
                      $22 VALUE
                    </span>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS — REDIRECT TO NEW TAB FOR FULL VIDEO / WEBSITE */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/enigma2/partners/60db"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-cyan-300 hover:brightness-110 text-[#050811] font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(6,182,212,0.45)] transition-all hover:scale-[1.02]"
                >
                  <Play size={15} className="fill-current" />
                  <span>Watch Full Video</span>
                  <ExternalLink size={13} />
                </Link>

                <a
                  href="https://60db.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-cyan-400/50 text-white font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider transition-all"
                >
                  <span>Explore 60db.ai</span>
                  <ArrowUpRight size={15} className="text-cyan-300" />
                </a>
              </div>
            </div>

            {/* RIGHT COLUMN: VIDEO PREVIEW CARD + KEY SPECS */}
            <div className="lg:col-span-5 space-y-4">
              <Link
                href="/enigma2/partners/60db"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => cyberAudio.playClick()}
                className="group relative block rounded-2xl overflow-hidden border border-white/15 hover:border-cyan-400/60 bg-black shadow-2xl transition-all duration-300"
              >
                <div className="relative aspect-video w-full overflow-hidden">
                  <video
                    src="/videos/60db-brand.mp4"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  {/* Play Overlay Pill */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-black/75 border border-cyan-400/60 text-white backdrop-blur-md shadow-[0_0_25px_rgba(6,182,212,0.45)] group-hover:scale-105 transition-transform">
                      <Play size={15} className="text-cyan-300 fill-cyan-300" />
                      <span className="font-[family-name:var(--font-orbitron)] text-[11px] font-bold tracking-wider uppercase">
                        Watch Brand Film ↗
                      </span>
                    </div>
                  </div>

                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[10px] font-mono text-gray-200">
                    <span className="px-2 py-0.5 rounded bg-black/60 border border-white/15">
                      60DB.AI SHOWCASE
                    </span>
                    <span className="text-cyan-300">Opens in new tab</span>
                  </div>
                </div>
              </Link>

              {/* 4 Concise Platform Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PARTNER_CAPABILITIES.map((cap) => (
                  <div
                    key={cap.title}
                    className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-colors space-y-1.5"
                  >
                    <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${cap.accent}`}>
                      <cap.icon size={14} />
                    </div>
                    <h4 className="font-[family-name:var(--font-orbitron)] font-bold text-[11px] text-white leading-snug">
                      {cap.title}
                    </h4>
                    <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                      {cap.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* COMPACT OPEN SPONSORSHIP STRIP */}
        <div className="rounded-3xl border border-white/10 bg-[#0b0f19]/80 p-6 sm:p-7 backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-md">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-amber-300">
                <Handshake size={14} />
                <span>SPONSORSHIP SLOTS OPEN</span>
              </div>
              <h3 className="font-[family-name:var(--font-orbitron)] font-bold text-lg sm:text-xl text-white">
                Partner With ENIGMA 2.0
              </h3>
              <p className="text-xs text-gray-400 font-sans leading-relaxed">
                Reach 500+ engineering and computer science delegates across 40+ colleges at University of Mumbai.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
              {OPEN_ALLIANCE_SLOTS.map((slot) => (
                <div
                  key={slot.label}
                  className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-orbitron)] font-bold text-[10px] text-white tracking-wider">
                      {slot.label}
                    </span>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30">
                      {slot.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-sans leading-snug">
                    {slot.desc}
                  </p>
                </div>
              ))}
            </div>

            <a
              href="mailto:placementcell.udcs@gmail.com?subject=Enigma%202.0%20Partnership%20Inquiry"
              onClick={() => cyberAudio.playClick()}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(245,158,11,0.35)] hover:brightness-110 transition-all"
            >
              <span>Become a Sponsor</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
