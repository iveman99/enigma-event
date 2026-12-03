"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Gift, Play } from "lucide-react";
import { cyberAudio } from "@/lib/audio";

export default function Enigma2Partners() {
  return (
    <section
      id="partners"
      className="py-16 sm:py-24 relative overflow-hidden bg-[#07080d] select-none text-gray-100"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 relative z-10 space-y-10">
        {/* Clean Section Heading */}
        <div className="text-center space-y-2.5">
          <p className="font-[family-name:var(--font-orbitron)] text-[10px] sm:text-xs font-bold text-cyan-300 tracking-[0.25em] uppercase">
            OFFICIAL PARTNERS &amp; SPONSORS
          </p>
          <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-5xl text-white tracking-tight">
            OUR{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-amber-300">
              PARTNERS.
            </span>
          </h2>
        </div>

        {/* Single Sleek Partner Card: 60db.ai */}
        <div className="relative rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#0c1424]/95 via-[#090d18]/95 to-[#070910] p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
            {/* Left: Logo, Role, Perk & Links */}
            <div className="md:col-span-7 space-y-5">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 shrink-0">
                  <Image
                    src="/images/partners/60db-logo.png"
                    alt="60db.ai"
                    width={132}
                    height={67}
                    className="h-10 sm:h-11 w-auto object-contain"
                  />
                </div>
                <div>
                  <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-emerald-300">
                    Official Voice AI Partner
                  </span>
                  <h3 className="font-[family-name:var(--font-orbitron)] font-bold text-xl sm:text-2xl text-white mt-0.5">
                    60db.ai
                  </h3>
                </div>
              </div>

              {/* Participant Perk Highlight */}
              <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3.5 flex items-start gap-3">
                <Gift size={18} className="text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-[family-name:var(--font-orbitron)] font-bold text-sm sm:text-base text-white">
                    $22 Creator Plan · 4,00,000 Credits Free (1 Month)
                  </p>
                  <p className="text-xs text-gray-300 font-sans mt-0.5">
                    Included free for every ENIGMA 2.0 participant.
                  </p>
                </div>
              </div>

              {/* Clean New-Tab Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/enigma2/partners/60db"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-[#050811] font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider transition-all"
                >
                  <Play size={13} className="fill-current" />
                  <span>Watch Full Video</span>
                </Link>

                <a
                  href="https://60db.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-white font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider transition-all"
                >
                  <span>Visit 60db.ai</span>
                  <ArrowUpRight size={14} className="text-cyan-300" />
                </a>
              </div>
            </div>

            {/* Right: Compact Video Preview Tile (opens full video in new tab) */}
            <div className="md:col-span-5">
              <Link
                href="/enigma2/partners/60db"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => cyberAudio.playClick()}
                className="group relative block aspect-video rounded-2xl overflow-hidden border border-white/15 hover:border-cyan-400/60 bg-black transition-all"
              >
                <video
                  src="/videos/60db-brand.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                  <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/75 border border-white/25 text-[11px] font-[family-name:var(--font-orbitron)] font-bold text-white uppercase tracking-wider backdrop-blur-md">
                    <Play size={12} className="text-cyan-300 fill-cyan-300" />
                    <span>Full Video ↗</span>
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Minimal Footer Strip for More Sponsors */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4 text-center sm:text-left">
          <p className="text-xs sm:text-sm text-gray-300 font-sans">
            Want to sponsor <span className="text-white font-semibold">ENIGMA 2.0</span>? More partner announcements coming soon.
          </p>
          <a
            href="mailto:placementcell.udcs@gmail.com?subject=Enigma%202.0%20Sponsorship%20Inquiry"
            onClick={() => cyberAudio.playClick()}
            className="inline-flex items-center gap-1.5 text-xs font-[family-name:var(--font-orbitron)] font-bold text-amber-300 hover:text-amber-200 uppercase tracking-wider shrink-0"
          >
            <span>Sponsor With Us</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
