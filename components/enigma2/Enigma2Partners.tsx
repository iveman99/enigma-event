"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import { cyberAudio } from "@/lib/audio";

export default function Enigma2Partners() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <section
      id="partners"
      className="py-24 sm:py-28 relative overflow-hidden bg-[#05070c] select-none text-gray-100"
    >
      {/* Top Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-cyan-300/60 via-cyan-400/35 to-transparent pointer-events-none" />

      {/* ================================================================= */}
      {/* LEFT-SIDE STADIUM FLOODLIGHT SYSTEM (LIGHTS ENTIRE ARENA & 60DB)  */}
      {/* ================================================================= */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Blazing Stadium Tower Source Flare (Top-Left) */}
        <div
          className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-[65px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(125,211,252,0.55) 28%, rgba(6,182,212,0.22) 58%, transparent 78%)",
          }}
        />

        {/* Wide Volumetric Stadium Cone Sweeping Across Entire Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.82 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: "top left",
            background:
              "conic-gradient(from 102deg at 0% 0%, transparent 0deg, rgba(186,230,253,0.28) 12deg, rgba(255,255,255,0.34) 24deg, rgba(56,189,248,0.32) 38deg, rgba(251,191,36,0.12) 52deg, transparent 68deg)",
          }}
          className="absolute -top-8 -left-8 w-[150vw] max-w-[1900px] h-[1100px] blur-[22px]"
        />

        {/* Focused High-Intensity Stadium Shaft Directly Targeting 60db Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: "top left",
            background:
              "conic-gradient(from 114deg at 0% 0%, transparent 0deg, rgba(224,242,254,0.42) 8deg, rgba(255,255,255,0.48) 16deg, rgba(56,189,248,0.28) 25deg, transparent 34deg)",
          }}
          className="absolute -top-6 -left-6 w-[140vw] max-w-[1650px] h-[950px] blur-[14px]"
        />

        {/* Illuminated Arena Floor Pool Under Showcase */}
        <div
          className="absolute top-[56%] left-[48%] -translate-x-1/2 -translate-y-1/2 w-[920px] h-[420px] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(ellipse, rgba(125,211,252,0.26) 0%, rgba(56,189,248,0.16) 45%, transparent 75%)",
          }}
        />
      </motion.div>

      <div className="max-w-4xl mx-auto px-4 sm:px-8 relative z-10 space-y-10">
        {/* Clean Header */}
        <div className="text-center space-y-2.5">
          <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-5xl text-white tracking-tight drop-shadow-[0_4px_28px_rgba(0,0,0,0.85)]">
            PARTNERS &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-200 to-amber-300">
              SPONSORS.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-gray-300 font-sans">
            Supporting participants and builders at ENIGMA 2.0.
          </p>
        </div>

        {/* Clean Laser-Bordered Partner Card Illuminated by Left Stadium Light */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[28px] p-[1.5px] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.85),0_0_80px_rgba(56,189,248,0.24)]"
        >
          {/* Smooth Perimeter Light Beam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220%] aspect-square animate-[spin_10s_linear_infinite] motion-reduce:animate-none opacity-90"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(125,211,252,0.95) 0deg, rgba(56,189,248,0.18) 70deg, rgba(255,255,255,0.08) 150deg, rgba(251,191,36,0.85) 200deg, rgba(255,255,255,0.08) 280deg, rgba(125,211,252,0.95) 360deg)",
            }}
          />

          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
            className="relative rounded-[26.5px] bg-[#080e1a]/90 backdrop-blur-2xl p-6 sm:p-9 space-y-6 overflow-hidden"
          >
            {/* Left-Side Floodlight Sheen Across Card & 60db Logo */}
            <div
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(520px circle at 8% 18%, rgba(186, 230, 253, 0.28), rgba(56, 189, 248, 0.14) 38%, transparent 72%)",
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Interactive Cursor Spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: spotlight.active ? 1 : 0,
                background: `radial-gradient(500px circle at ${spotlight.x}% ${spotlight.y}%, rgba(125, 211, 252, 0.2), rgba(251, 191, 36, 0.06) 45%, transparent 70%)`,
              }}
            />

            {/* Top Row: Partner Identity + Action Links */}
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="relative rounded-2xl bg-white/[0.1] border border-cyan-200/45 px-4 py-3 shrink-0 shadow-[0_0_45px_rgba(125,211,252,0.35)]">
                  <Image
                    src="/images/partners/60db-logo.png"
                    alt="60db.ai"
                    width={136}
                    height={69}
                    className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_0_20px_rgba(255,255,255,0.65)]"
                  />
                </div>

                <div className="space-y-1">
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Official Voice AI Partner
                  </span>
                  <h3 className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl text-white tracking-tight">
                    60db.ai
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/enigma2/partners/60db"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 text-[#050811] font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(34,211,238,0.4)] hover:brightness-105 transition-all hover:scale-[1.02]"
                >
                  <Play size={12} className="fill-current" />
                  <span>Watch Video</span>
                  <ArrowUpRight size={13} />
                </Link>

                <a
                  href="https://60db.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] hover:border-cyan-300/60 text-white font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider transition-all"
                >
                  <span>Visit 60db.ai</span>
                  <ArrowUpRight size={13} className="text-cyan-300" />
                </a>
              </div>
            </div>

            {/* Clean Single-Line Intro Above Fixed Perk Strip */}
            <p className="relative z-10 text-xs sm:text-sm text-gray-200 font-sans">
              Included free for every registered ENIGMA 2.0 participant:
            </p>

            {/* Fixed 3-Column Perk Strip */}
            <div className="relative z-10 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/15 bg-[#0b111e]/90 py-4 px-2 text-center shadow-inner">
              <div className="px-2">
                <div className="font-[family-name:var(--font-orbitron)] font-black text-lg sm:text-2xl text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-400">
                  $22
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-1">
                  Creator Plan
                </div>
              </div>
              <div className="px-2">
                <div className="font-[family-name:var(--font-orbitron)] font-black text-lg sm:text-2xl text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 to-sky-400">
                  4L Credits
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-1">
                  4,00,000 Free
                </div>
              </div>
              <div className="px-2">
                <div className="font-[family-name:var(--font-orbitron)] font-black text-lg sm:text-2xl text-white">
                  1 Month
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-1">
                  Every Participant
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Clean Sponsor Onboarding Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0a101d]/80 px-6 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
            <p className="text-xs sm:text-sm text-gray-200 font-sans">
              More sponsors onboarding soon. Interested in sponsoring ENIGMA 2.0?
            </p>
          </div>

          <a
            href="mailto:placementcell.udcs@gmail.com?subject=Enigma%202.0%20Sponsorship%20Inquiry"
            onClick={() => cyberAudio.playClick()}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all hover:scale-[1.02]"
          >
            <span>Become a Sponsor</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
