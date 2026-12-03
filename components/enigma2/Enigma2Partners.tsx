"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import { cyberAudio } from "@/lib/audio";

export default function Enigma2Partners() {
  return (
    <section
      id="partners"
      className="py-24 sm:py-28 relative overflow-hidden bg-[#07080c] select-none text-gray-100"
    >
      {/* Top Laser Border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent pointer-events-none" />

      {/* Ambient Atmospheric Blooms */}
      <div className="absolute top-1/3 left-1/4 w-[520px] h-[520px] bg-cyan-500/10 rounded-full blur-[170px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[460px] h-[460px] bg-amber-500/10 rounded-full blur-[160px] pointer-events-none" />

      {/* Subtle Matrix Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 md:px-14 lg:px-20 xl:px-28 2xl:px-32 relative z-10 space-y-12">
        {/* Monumental Editorial Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <p className="font-[family-name:var(--font-jetbrains-mono)] font-bold text-[11px] sm:text-xs text-cyan-300/90 uppercase tracking-[0.28em]">
            STRATEGIC ALLIANCE // ENIGMA 2.0
          </p>
          <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.08] drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)]">
            PARTNERS &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 drop-shadow-[0_0_30px_rgba(6,182,212,0.45)]">
              SPONSORS.
            </span>
          </h2>
        </div>

        {/* Obsidian Glass Partner Stage */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[28px] border border-white/15 bg-gradient-to-br from-[#0d1424]/90 via-[#080c16]/95 to-[#06080f] p-6 sm:p-8 lg:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.85)] backdrop-blur-2xl overflow-hidden"
        >
          {/* Top Rim Specular Highlight */}
          <div className="absolute top-0 left-12 right-12 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent pointer-events-none" />

          {/* Corner Precision Brackets */}
          <div className="absolute top-3.5 left-3.5 w-3 h-3 border-t border-l border-white/35 pointer-events-none" />
          <div className="absolute top-3.5 right-3.5 w-3 h-3 border-t border-r border-white/35 pointer-events-none" />
          <div className="absolute bottom-3.5 left-3.5 w-3 h-3 border-b border-l border-white/35 pointer-events-none" />
          <div className="absolute bottom-3.5 right-3.5 w-3 h-3 border-b border-r border-white/35 pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT: Brand Identity + Clean Perk Telemetry + Actions */}
            <div className="lg:col-span-6 space-y-6">
              {/* Role Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/30">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                </span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold tracking-[0.2em] text-emerald-300 uppercase">
                  Official Voice AI Partner
                </span>
              </div>

              {/* Brand Lockup */}
              <div className="flex items-center gap-5">
                <div className="relative px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 shadow-inner shrink-0">
                  <Image
                    src="/images/partners/60db-logo.png"
                    alt="60db.ai"
                    width={136}
                    height={69}
                    className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl text-white tracking-tight">
                    60db.ai
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-400 font-sans mt-0.5">
                    Voice AI with built-in reasoning &amp; memory
                  </p>
                </div>
              </div>

              {/* Clean Architectural Perk Metric Strip */}
              <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.025] py-3.5 px-2 text-center">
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

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/enigma2/partners/60db"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white text-[#07090f] hover:bg-cyan-200 font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider shadow-[0_6px_25px_rgba(255,255,255,0.2)] transition-all hover:scale-[1.03]"
                >
                  <Play size={13} className="fill-current" />
                  <span>Watch Full Video</span>
                </Link>

                <a
                  href="https://60db.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-white/20 bg-white/[0.04] hover:bg-white/[0.1] hover:border-cyan-300/50 text-white font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider transition-all"
                >
                  <span>Visit 60db.ai</span>
                  <ArrowUpRight size={14} className="text-cyan-300" />
                </a>
              </div>
            </div>

            {/* RIGHT: Clean Unobstructed Video Viewport */}
            <div className="lg:col-span-6">
              <Link
                href="/enigma2/partners/60db"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => cyberAudio.playClick()}
                className="group relative block aspect-video rounded-2xl overflow-hidden border border-white/15 hover:border-cyan-400/60 bg-black shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-all duration-300"
              >
                <video
                  src="/videos/60db-brand.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-500"
                />

                {/* Subtle Bottom Gradient Only — Keeps Visual Clean */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />

                {/* Floating Corner Action Pill */}
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gray-200/90">
                    60DB.AI BRAND FILM
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/75 border border-white/25 group-hover:border-cyan-300/70 text-[10px] font-[family-name:var(--font-orbitron)] font-bold text-white uppercase tracking-wider backdrop-blur-md transition-all">
                    <Play size={11} className="text-cyan-300 fill-cyan-300" />
                    <span>Open Full Video ↗</span>
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Minimal Typographic Sponsor Invitation */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-center text-xs font-mono text-gray-400">
          <span>More sponsors &amp; partners announcing soon</span>
          <span className="hidden sm:inline text-white/20">•</span>
          <a
            href="mailto:placementcell.udcs@gmail.com?subject=Enigma%202.0%20Sponsorship%20Inquiry"
            onClick={() => cyberAudio.playClick()}
            className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 underline underline-offset-4 decoration-amber-400/40 transition-colors"
          >
            <span>Sponsor ENIGMA 2.0</span>
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </section>
  );
}
