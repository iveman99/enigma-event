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
      className="py-20 sm:py-28 relative overflow-hidden bg-[#07080c] select-none text-gray-100"
    >
      {/* Top Laser Border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent pointer-events-none" />

      {/* Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[260px] bg-cyan-500/8 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 relative z-10 space-y-8">
        {/* Minimal Editorial Heading */}
        <div className="text-center space-y-2">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] sm:text-xs font-bold text-cyan-300/85 uppercase tracking-[0.28em]">
            OFFICIAL VOICE AI PARTNER // SPONSORS
          </p>
          <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-5xl text-white tracking-tight">
            PARTNERS &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-400">
              SPONSORS.
            </span>
          </h2>
        </div>

        {/* Sleek Code5x-Style Futuristic Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-2xl border border-white/10 bg-[#0b0f18]/95 px-6 sm:px-10 lg:px-12 py-8 sm:py-9 shadow-[0_25px_70px_rgba(0,0,0,0.75)] overflow-hidden"
        >
          {/* Subtle Top Specular Line */}
          <div className="absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-10">
            {/* LEFT: Clean Brand Wordmark + Underline + Mono Tagline */}
            <div className="space-y-3 max-w-sm">
              <div className="inline-flex flex-col">
                <div className="flex items-center gap-3">
                  <Image
                    src="/images/partners/60db-logo.png"
                    alt="60db.ai"
                    width={96}
                    height={49}
                    className="h-8 sm:h-9 w-auto object-contain"
                  />
                  <span className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl tracking-tight text-white">
                    60db<span className="text-cyan-400">.ai</span>
                  </span>
                </div>
                {/* Accent Underline Bar */}
                <div className="mt-2 h-[3px] w-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 shadow-[0_0_12px_rgba(34,211,238,0.6)]" />
              </div>

              <div className="space-y-1 pt-1 font-mono text-xs sm:text-[13px]">
                <p className="text-gray-300">
                  official voice ai partner · 4L credits ($22) free
                </p>
                <div className="flex flex-wrap items-center gap-4 text-gray-400">
                  <a
                    href="https://60db.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => cyberAudio.playClick()}
                    className="inline-flex items-center gap-1 hover:text-cyan-300 transition-colors"
                  >
                    <span>60db.ai</span>
                    <ArrowUpRight size={12} />
                  </a>
                  <span className="text-white/20">·</span>
                  <Link
                    href="/enigma2/partners/60db"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => cyberAudio.playClick()}
                    className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 transition-colors"
                  >
                    <span>watch full video</span>
                    <ArrowUpRight size={12} />
                  </Link>
                </div>
              </div>
            </div>

            {/* RIGHT: Futuristic Code Window */}
            <div className="w-full lg:w-[490px] shrink-0 rounded-xl border border-white/10 bg-[#070910] shadow-[0_18px_45px_rgba(0,0,0,0.7)] overflow-hidden">
              {/* IDE Window Title Bar */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.07] bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                  </div>
                  <span className="font-mono text-[11px] text-gray-400">
                    voice-partner.ts
                  </span>
                </div>

                {/* Glowing Video CTA Pill */}
                <Link
                  href="/enigma2/partners/60db"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 hover:brightness-110 text-white font-mono text-[10px] font-bold tracking-wide shadow-[0_0_16px_rgba(6,182,212,0.45)] transition-all"
                >
                  <Play size={9} className="fill-current" />
                  <span>Watch Video</span>
                </Link>
              </div>

              {/* Code Lines */}
              <div className="px-4 py-4 font-mono text-[11px] sm:text-xs leading-6 overflow-x-auto">
                <div className="whitespace-nowrap flex items-center">
                  <span className="w-6 shrink-0 text-gray-600 select-none">1</span>
                  <span>
                    <span className="text-indigo-400">const</span>{" "}
                    <span className="text-cyan-300">voice</span>{" "}
                    <span className="text-gray-400">=</span>{" "}
                    <span className="text-indigo-400">async</span>{" "}
                    <span className="text-gray-300">(participant) =&gt; {"{"}</span>
                  </span>
                </div>

                <div className="whitespace-nowrap flex items-center justify-between gap-4">
                  <div className="flex items-center">
                    <span className="w-6 shrink-0 text-gray-600 select-none">2</span>
                    <span className="pl-3">
                      <span className="text-indigo-400">const</span>{" "}
                      <span className="text-gray-200">perk</span>{" "}
                      <span className="text-gray-400">=</span>{" "}
                      <span className="text-sky-300">grant</span>
                      <span className="text-gray-400">(participant,</span>{" "}
                      <span className="text-amber-300">&apos;4,00,000&apos;</span>
                      <span className="text-gray-400">)</span>
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 opacity-60" aria-hidden="true">
                    <span className="h-[2px] w-10 rounded-full bg-cyan-400/70" />
                    <span className="h-[2px] w-5 rounded-full bg-indigo-400/60" />
                  </div>
                </div>

                <div className="whitespace-nowrap flex items-center justify-between gap-4">
                  <div className="flex items-center">
                    <span className="w-6 shrink-0 text-gray-600 select-none">3</span>
                    <span className="pl-3">
                      <span className="text-indigo-400">await</span>{" "}
                      <span className="text-sky-300">db60.activate</span>
                      <span className="text-gray-400">(perk, {"{"}</span>{" "}
                      <span className="text-gray-300">free:</span>{" "}
                      <span className="text-amber-300">&apos;$22 / 1 mo&apos;</span>{" "}
                      <span className="text-gray-400">{"}"})</span>
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 opacity-45" aria-hidden="true">
                    <span className="h-[2px] w-7 rounded-full bg-indigo-400/70" />
                    <span className="h-[2px] w-3 rounded-full bg-cyan-400/60" />
                  </div>
                </div>

                <div className="whitespace-nowrap flex items-center">
                  <span className="w-6 shrink-0 text-gray-600 select-none">4</span>
                  <span className="pl-3 inline-flex items-center">
                    <span className="text-indigo-400">return</span>
                    <span className="ml-1.5 text-gray-200">voice.</span>
                    <span className="text-cyan-300">live</span>
                    <span className="ml-0.5 inline-block w-2 h-3.5 bg-cyan-400 animate-pulse" aria-hidden="true" />
                  </span>
                </div>

                <div className="whitespace-nowrap flex items-center">
                  <span className="w-6 shrink-0 text-gray-600 select-none">5</span>
                  <span className="text-gray-300">{"}"}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Subtle Sponsor Line */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center font-mono text-[11px] text-gray-500">
          <span>more partners onboarding soon</span>
          <span className="text-white/20">·</span>
          <a
            href="mailto:placementcell.udcs@gmail.com?subject=Enigma%202.0%20Sponsorship%20Inquiry"
            onClick={() => cyberAudio.playClick()}
            className="inline-flex items-center gap-1 text-cyan-300/80 hover:text-cyan-200 transition-colors"
          >
            <span>sponsor enigma 2.0</span>
            <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </section>
  );
}
