"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Cpu, Crown, Gamepad2, Lock, Play, Sparkles } from "lucide-react";
import { cyberAudio } from "@/lib/audio";

const OPEN_SPONSOR_NODES = [
  {
    code: "NODE_02 // EXCLUSIVE 1 OF 1",
    tier: "Title Sponsor",
    perk: "Premier naming rights, main-stage keynote & flagship jury seat.",
    icon: Crown,
    accent: "text-amber-300 border-amber-400/30 bg-amber-400/10",
    hoverBorder: "hover:border-amber-400/60",
    glow: "from-amber-500/15 via-transparent to-transparent",
  },
  {
    code: "NODE_03 // INFRASTRUCTURE",
    tier: "Tech & Cloud Partner",
    perk: "Hackathon API tracks, developer workshops & innovation booth.",
    icon: Cpu,
    accent: "text-cyan-300 border-cyan-400/30 bg-cyan-400/10",
    hoverBorder: "hover:border-cyan-400/60",
    glow: "from-cyan-500/15 via-transparent to-transparent",
  },
  {
    code: "NODE_04 // ESPORTS ARENA",
    tier: "Gaming & Arena Partner",
    perk: "Zero Mercy BGMI arena branding, broadcast overlays & trophies.",
    icon: Gamepad2,
    accent: "text-emerald-300 border-emerald-400/30 bg-emerald-400/10",
    hoverBorder: "hover:border-emerald-400/60",
    glow: "from-emerald-500/15 via-transparent to-transparent",
  },
];

const WAVE_BARS = [32, 68, 48, 95, 60, 86, 40, 78, 52, 90, 44, 70];

export default function Enigma2Partners() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, active: true });
  };

  return (
    <section
      id="partners"
      className="py-24 sm:py-32 relative overflow-hidden bg-[#06080d] select-none text-gray-100"
    >
      {/* Top Laser Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/45 to-transparent pointer-events-none" />

      {/* Deep Space Ambient Blooms */}
      <div className="absolute top-1/4 -left-24 w-[560px] h-[560px] bg-cyan-500/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-24 w-[520px] h-[520px] bg-amber-500/10 rounded-full blur-[170px] pointer-events-none" />

      {/* Perspective Cyber Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(56, 189, 248, 0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.18) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 md:px-14 lg:px-20 xl:px-28 2xl:px-32 relative z-10 space-y-12">
        {/* SECTION HEADER */}
        <div className="text-center space-y-3.5 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-950/50 border border-cyan-400/35 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-300" />
            </span>
            <span className="font-[family-name:var(--font-jetbrains-mono)] font-bold text-[10px] sm:text-xs text-cyan-200 uppercase tracking-[0.25em]">
              ALLIANCE MATRIX // ENIGMA 2.0
            </span>
          </div>

          <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.08] drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)]">
            PARTNERS &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 drop-shadow-[0_0_35px_rgba(6,182,212,0.5)]">
              SPONSORS.
            </span>
          </h2>
        </div>

        {/* ============================================================== */}
        {/* NODE 01: HOLOGRAPHIC LASER-BORDERED 60DB.AI HERO PARTNER STAGE */}
        {/* ============================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[30px] p-[1.5px] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.85),0_0_55px_rgba(6,182,212,0.14)]"
        >
          {/* Rotating Conic Laser Perimeter Beam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220%] aspect-square animate-[spin_9s_linear_infinite] motion-reduce:animate-none opacity-80"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(34,211,238,0.85) 0deg, rgba(56,189,248,0.15) 60deg, rgba(255,255,255,0.05) 140deg, rgba(251,191,36,0.85) 190deg, rgba(16,185,129,0.2) 250deg, rgba(255,255,255,0.05) 310deg, rgba(34,211,238,0.85) 360deg)",
            }}
          />

          {/* Interactive Obsidian Spotlight Container */}
          <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
            className="relative rounded-[28.5px] bg-[#070b14]/95 backdrop-blur-2xl p-6 sm:p-8 lg:p-10 overflow-hidden"
          >
            {/* Dynamic Cursor Spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: spotlight.active ? 1 : 0,
                background: `radial-gradient(560px circle at ${spotlight.x}% ${spotlight.y}%, rgba(34, 211, 238, 0.14), rgba(251, 191, 36, 0.05) 40%, transparent 70%)`,
              }}
            />

            {/* Acoustic Concentric Sonar Rings Background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full border border-cyan-400/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 top-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full border border-cyan-400/10"
            />

            {/* Top Telemetry Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-6 mb-7 border-b border-white/10">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/35">
                <Sparkles size={13} className="text-emerald-300" />
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] sm:text-[11px] font-bold tracking-[0.2em] text-emerald-200 uppercase">
                  Official Voice AI Partner
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                  {WAVE_BARS.map((height, idx) => (
                    <span
                      key={idx}
                      className="w-[2.5px] rounded-full bg-gradient-to-t from-cyan-400 to-amber-300 animate-pulse motion-reduce:animate-none"
                      style={{
                        height: `${height}%`,
                        animationDelay: `${idx * 110}ms`,
                      }}
                    />
                  ))}
                </div>
                <span className="font-mono text-[10px] tracking-[0.22em] text-cyan-300/85 uppercase">
                  NODE_01 // ACTIVE
                </span>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* LEFT: Partner Identity + Fixed Perk Telemetry + CTAs */}
              <div className="lg:col-span-6 space-y-6">
                <div className="flex items-center gap-5">
                  <div className="relative px-4 py-3.5 rounded-2xl bg-gradient-to-b from-white/[0.08] to-white/[0.02] border border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.5)] shrink-0">
                    <Image
                      src="/images/partners/60db-logo.png"
                      alt="60db.ai"
                      width={142}
                      height={72}
                      className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
                      60db.ai
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-300 font-sans mt-1">
                      Voice AI with built-in reasoning &amp; memory
                    </p>
                  </div>
                </div>

                {/* FIXED 3-COLUMN PARTICIPANT PERK STRIP */}
                <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/15 bg-[#0b111e]/90 py-4 px-2 text-center shadow-inner">
                  <div className="px-2">
                    <div className="font-[family-name:var(--font-orbitron)] font-black text-lg sm:text-xl text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-400">
                      $22
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-0.5">
                      Creator Plan
                    </div>
                  </div>
                  <div className="px-2">
                    <div className="font-[family-name:var(--font-orbitron)] font-black text-lg sm:text-xl text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 to-sky-400">
                      4L Credits
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-0.5">
                      4,00,000 Free
                    </div>
                  </div>
                  <div className="px-2">
                    <div className="font-[family-name:var(--font-orbitron)] font-black text-lg sm:text-xl text-white">
                      1 Month
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-0.5">
                      Every Delegate
                    </div>
                  </div>
                </div>

                {/* Futuristic Pill CTAs */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    href="/enigma2/partners/60db"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => cyberAudio.playClick()}
                    className="group/cta relative inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 text-[#050811] font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider shadow-[0_0_30px_rgba(34,211,238,0.4)] hover:shadow-[0_0_40px_rgba(34,211,238,0.65)] transition-all hover:scale-[1.03]"
                  >
                    <Play size={13} className="fill-current" />
                    <span>Watch Full Video</span>
                    <ArrowUpRight size={14} className="transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                  </Link>

                  <a
                    href="https://60db.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => cyberAudio.playClick()}
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-white/20 bg-white/[0.04] hover:bg-white/[0.1] hover:border-cyan-300/60 text-white font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    <span>Visit 60db.ai</span>
                    <ArrowUpRight size={14} className="text-cyan-300" />
                  </a>
                </div>
              </div>

              {/* RIGHT: Sci-Fi Telemetry Cinema Viewport */}
              <div className="lg:col-span-6">
                <Link
                  href="/enigma2/partners/60db"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="group relative block rounded-2xl overflow-hidden border border-white/15 hover:border-cyan-300/70 bg-black shadow-[0_25px_60px_rgba(0,0,0,0.85)] transition-all duration-300"
                >
                  {/* Mini HUD Chrome Header */}
                  <div className="flex items-center justify-between px-3.5 py-2 bg-[#0a101d]/95 border-b border-white/10 text-[9px] font-mono uppercase tracking-[0.2em] text-gray-400">
                    <span className="flex items-center gap-1.5 text-cyan-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse motion-reduce:animate-none" />
                      REC // 60DB.AI_FILM.MP4
                    </span>
                    <span>48 KHZ · VOICE ENGINE</span>
                  </div>

                  <div className="relative aspect-video w-full overflow-hidden">
                    <video
                      src="/videos/60db-brand.mp4"
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500"
                    />

                    {/* Subtle Scanline Overlay */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[linear-gradient(rgba(0,0,0,0)_50%,rgba(0,0,0,0.9)_50%)] bg-[length:100%_4px]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                    {/* Floating Bottom HUD Bar */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-black/65 border border-white/15 text-[9px] font-mono tracking-widest text-gray-200 uppercase backdrop-blur-md">
                        BRAND SHOWCASE
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/80 border border-cyan-400/50 group-hover:bg-cyan-400 group-hover:text-black text-[10px] font-[family-name:var(--font-orbitron)] font-bold text-white uppercase tracking-wider backdrop-blur-md transition-all">
                        <Play size={11} className="fill-current" />
                        <span>Open Full Film ↗</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ============================================================== */}
        {/* FUTURISTIC BENTO SPONSOR MATRIX (UPCOMING ALLIANCE NODES)      */}
        {/* ============================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {OPEN_SPONSOR_NODES.map((node, idx) => (
            <motion.a
              key={node.tier}
              href={`mailto:placementcell.udcs@gmail.com?subject=${encodeURIComponent(`Enigma 2.0 — ${node.tier} Inquiry`)}`}
              onClick={() => cyberAudio.playClick()}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: idx * 0.08, duration: 0.45 }}
              className={`group relative rounded-2xl border border-white/10 ${node.hoverBorder} bg-[#090d17]/85 p-5 backdrop-blur-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 shadow-xl`}
            >
              {/* Subtle Corner Glow on Hover */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${node.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] tracking-[0.2em] text-gray-400 uppercase">
                    {node.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/15 text-gray-300">
                    <Lock size={9} />
                    <span>Open Slot</span>
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${node.accent}`}>
                    <node.icon size={16} />
                  </div>
                  <h4 className="font-[family-name:var(--font-orbitron)] font-bold text-base text-white group-hover:text-cyan-200 transition-colors">
                    {node.tier}
                  </h4>
                </div>

                <p className="text-xs text-gray-400 font-sans leading-relaxed">
                  {node.perk}
                </p>

                <div className="pt-1 flex items-center justify-between text-[10px] font-[family-name:var(--font-orbitron)] font-bold uppercase tracking-wider text-gray-400 group-hover:text-white transition-colors">
                  <span>Claim Sponsorship</span>
                  <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
