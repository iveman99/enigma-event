"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail, Play, X } from "lucide-react";
import { cyberAudio } from "@/lib/audio";

const SPONSOR_EMAIL = "placementcell.udcs@gmail.com";

const PRODUCT_PILLS = [
  "48 kHz Studio Audio",
  "Vyas LLM + Smriti Memory",
  "WebSocket & MCP API",
];

const SPONSOR_HIGHLIGHTS = [
  "University of Mumbai · UDCS",
  "9+ Colleges Across Mumbai",
  "16 Jan 2027 · 1-Day Flagship",
  "₹25,000+ Prize Pool",
];

export default function Enigma2Partners() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleCopyEmail = async () => {
    cyberAudio.playClick();
    try {
      await navigator.clipboard.writeText(SPONSOR_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts; user can still select text or open mailto.
    }
  };

  return (
    <section
      id="partners"
      className="py-24 sm:py-28 scroll-mt-20 relative overflow-hidden bg-[#05070c] select-none text-gray-100"
    >
      {/* Top Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-cyan-300/75 via-cyan-400/35 to-transparent pointer-events-none" />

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
        {/* Subtle Architectural Grid Caught Inside Stadium Light */}
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(186, 230, 253, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(186, 230, 253, 0.14) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 90% 80% at 15% 15%, black 20%, transparent 78%)",
          }}
        />

        {/* Blazing Stadium Tower Source Flare (Top-Left Gantry) */}
        <div
          className="absolute -top-20 -left-20 w-[440px] h-[440px] rounded-full blur-[60px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(186,230,253,0.62) 24%, rgba(56,189,248,0.28) 54%, transparent 78%)",
          }}
        />

        {/* Focused Hot Floodlight Head Inside Corner */}
        <div
          className="absolute top-2 left-2 w-24 h-24 rounded-full blur-[18px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(186,230,253,0.55) 45%, transparent 75%)",
          }}
        />

        {/* Wide Volumetric Stadium Cone Sweeping Across Entire Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.84 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: "top left",
            background:
              "conic-gradient(from 102deg at 0% 0%, transparent 0deg, rgba(186,230,253,0.3) 12deg, rgba(255,255,255,0.38) 24deg, rgba(56,189,248,0.34) 38deg, rgba(251,191,36,0.14) 52deg, transparent 68deg)",
          }}
          className="absolute -top-8 -left-8 w-[150vw] max-w-[1900px] h-[1150px] blur-[22px]"
        />

        {/* Focused High-Intensity Stadium Shaft Directly Targeting 60db Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: "top left",
            background:
              "conic-gradient(from 114deg at 0% 0%, transparent 0deg, rgba(224,242,254,0.46) 8deg, rgba(255,255,255,0.54) 16deg, rgba(56,189,248,0.3) 25deg, transparent 34deg)",
          }}
          className="absolute -top-6 -left-6 w-[140vw] max-w-[1650px] h-[980px] blur-[14px]"
        />

        {/* Illuminated Arena Floor Pool Under Showcase */}
        <div
          className="absolute top-[56%] left-[48%] -translate-x-1/2 -translate-y-1/2 w-[960px] h-[440px] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(ellipse, rgba(125,211,252,0.28) 0%, rgba(56,189,248,0.16) 45%, transparent 75%)",
          }}
        />
      </motion.div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 md:px-14 lg:px-20 xl:px-24 relative z-10 space-y-9 sm:space-y-10">
        {/* ENIGMA 2.0 Eyebrow + Section Headline */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-cyan-950/45 border border-cyan-400/35 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.22)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            <span className="font-[family-name:var(--font-orbitron)] text-[10px] sm:text-xs font-bold text-cyan-200 tracking-[0.22em] uppercase">
              Official Partnerships · ENIGMA 2.0
            </span>
          </div>

          <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-5xl text-white tracking-tight drop-shadow-[0_4px_28px_rgba(0,0,0,0.85)]">
            PARTNERS &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-200 to-amber-300">
              SPONSORS.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-gray-300 font-sans max-w-xl mx-auto">
            Industry partners backing participants and builders at ENIGMA 2.0.
          </p>
        </div>

        {/* Clean Laser-Bordered Partner Card Illuminated by Left Stadium Light */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[28px] p-[1.5px] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.85),0_0_85px_rgba(56,189,248,0.26)]"
        >
          {/* Smooth Perimeter Light Beam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220%] aspect-square animate-[spin_10s_linear_infinite] motion-reduce:animate-none opacity-95"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(186,230,253,0.95) 0deg, rgba(56,189,248,0.22) 70deg, rgba(255,255,255,0.08) 150deg, rgba(251,191,36,0.85) 200deg, rgba(255,255,255,0.08) 280deg, rgba(186,230,253,0.95) 360deg)",
            }}
          />

          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
            style={{
              boxShadow: "inset 1.5px 1.5px 0 rgba(224, 242, 254, 0.28)",
            }}
            className="relative rounded-[26.5px] bg-[#080e1a]/92 backdrop-blur-2xl p-6 sm:p-9 space-y-6 overflow-hidden"
          >
            {/* Precision Corner Accent Brackets */}
            <div className="absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t-2 border-l-2 border-cyan-200/60 pointer-events-none z-20 rounded-tl-sm" />
            <div className="absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b-2 border-r-2 border-amber-300/40 pointer-events-none z-20 rounded-br-sm" />

            {/* Left-Side Floodlight Sheen Across Card & 60db Logo */}
            <div
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(560px circle at 6% 15%, rgba(224, 242, 254, 0.3), rgba(56, 189, 248, 0.15) 38%, transparent 72%)",
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Interactive Cursor Spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: spotlight.active ? 1 : 0,
                background: `radial-gradient(500px circle at ${spotlight.x}% ${spotlight.y}%, rgba(125, 211, 252, 0.22), rgba(251, 191, 36, 0.06) 45%, transparent 70%)`,
              }}
            />

            {/* Top Row: Partner Identity + Action Links */}
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                <div
                  style={{
                    boxShadow:
                      "inset 1px 1px 0 rgba(255,255,255,0.45), 0 0 48px rgba(125,211,252,0.38)",
                  }}
                  className="relative rounded-2xl bg-white/[0.11] border border-cyan-200/50 px-4 py-3 shrink-0"
                >
                  <Image
                    src="/images/partners/60db-logo.png"
                    alt="60db.ai"
                    width={136}
                    height={69}
                    className="h-10 sm:h-12 w-auto object-contain drop-shadow-[0_0_22px_rgba(255,255,255,0.7)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Official Voice AI Partner
                  </span>
                  <h3 className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl text-white tracking-tight">
                    60db.ai
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-300 font-sans max-w-md leading-relaxed">
                    Unified Voice AI platform with 500+ voices, sub-200 ms streaming, built-in memory &amp; global telephony.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/enigma2/partners/60db"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 text-[#050811] font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(34,211,238,0.4)] hover:brightness-105 transition-all hover:scale-[1.02]"
                >
                  <Play size={12} className="fill-current" />
                  <span>Watch Brand Film</span>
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

            {/* Concrete Capabilities Strip */}
            <div className="relative z-10 flex flex-wrap items-center gap-2">
              {PRODUCT_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-cyan-400/20 bg-cyan-950/35 px-3 py-1 text-[11px] font-medium text-cyan-100/90"
                >
                  {pill}
                </span>
              ))}
            </div>

            {/* Clean Divider & Single-Line Intro Above Fixed Perk Strip */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
              <p className="text-xs sm:text-sm text-gray-200 font-sans">
                Included free for every registered ENIGMA 2.0 participant:
              </p>
              <Link
                href="/enigma2/partners/60db#comparison-heading"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => cyberAudio.playClick()}
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 decoration-cyan-400/40 transition-colors"
              >
                Compare vs ElevenLabs ↗
              </Link>
            </div>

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
        <div className="rounded-2xl border border-white/15 bg-[#0a101d]/85 px-5 sm:px-6 py-4 backdrop-blur-xl space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
              <p className="text-xs sm:text-sm text-gray-200 font-sans">
                More sponsors onboarding soon. Interested in sponsoring ENIGMA 2.0?
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                cyberAudio.playClick();
                setInquiryOpen(true);
              }}
              className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <span>Become a Sponsor</span>
              <ArrowUpRight size={14} />
            </button>
          </div>

          {/* Factual Audience Highlights for Visiting Sponsors */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 pt-2 border-t border-white/10 text-[11px] font-mono text-slate-400">
            {SPONSOR_HIGHLIGHTS.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-cyan-400/70" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Lightweight Sponsor Inquiry Modal (Prevents broken mailto dead-ends) */}
      <AnimatePresence>
        {inquiryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInquiryOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-amber-400/35 bg-[#090f1c] p-6 sm:p-7 text-left shadow-[0_25px_80px_rgba(0,0,0,0.85)] space-y-5"
            >
              <button
                type="button"
                aria-label="Close sponsor inquiry dialog"
                onClick={() => setInquiryOpen(false)}
                className="absolute top-4 right-4 rounded-full border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="space-y-1.5 pr-8">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-300">
                  Sponsor ENIGMA 2.0
                </span>
                <h3 className="font-[family-name:var(--font-orbitron)] text-xl font-black text-white">
                  Partner With UDCS
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Reach CS students from 9+ Mumbai colleges at the Department of Computer Science, University of Mumbai on 16 Jan 2027.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-xs text-slate-300">
                <div className="font-mono uppercase tracking-wider text-[10px] text-slate-400">
                  Partnership Ways
                </div>
                <ul className="space-y-1.5">
                  <li>• Official Partner &amp; On-Stage Showcase</li>
                  <li>• Competition Track / API Credits &amp; Perks Partner</li>
                  <li>• Prize Pool &amp; Talent Interaction Sponsor</li>
                </ul>
              </div>

              <div className="rounded-xl border border-cyan-400/25 bg-cyan-950/25 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-cyan-200 select-all truncate">
                  {SPONSOR_EMAIL}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={12} className="text-emerald-300" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent(
                  "Enigma 2.0 Sponsorship Inquiry"
                )}&body=${encodeURIComponent(
                  "Hi ENIGMA 2.0 Team,\n\nWe are interested in sponsoring ENIGMA 2.0 at UDCS, University of Mumbai.\n\nCompany / Brand:\nContact Name:\nPartnership Interest (Title / Track / Perks):\n"
                )}`}
                onClick={() => cyberAudio.playClick()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-3 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-black hover:brightness-110 transition-all"
              >
                <Mail size={14} />
                <span>Open Email App</span>
                <ArrowUpRight size={14} />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
