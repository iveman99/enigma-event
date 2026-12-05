"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail, Phone, Play, ShieldCheck, X } from "lucide-react";
import { SPONSORS, type EnigmaSponsor, type SponsorAccent } from "@/lib/partners";
import { cyberAudio } from "@/lib/audio";

const SPONSOR_EMAILS = ["veman@enigmaudcs.in", "mayur@enigmaudcs.in"] as const;
const SPONSOR_CONTACTS = [
  { id: "veman", label: "veman@enigmaudcs.in", tag: "Email", href: "mailto:veman@enigmaudcs.in", copyValue: "veman@enigmaudcs.in" },
  { id: "mayur", label: "mayur@enigmaudcs.in", tag: "Email", href: "mailto:mayur@enigmaudcs.in", copyValue: "mayur@enigmaudcs.in" },
  { id: "phone", label: "+91 88280 69553", tag: "Mayur", href: "tel:+918828069553", copyValue: "+918828069553" },
] as const;

const ACCENT_STYLES: Record<
  SponsorAccent,
  {
    perimeter: string;
    cardShadow: string;
    logoGlow: string;
    logoBorder: string;
    dot: string;
    statusText: string;
    sheen: string;
    spotlight: string;
    cornerTop: string;
    cornerBottom: string;
    ctaPrimary: string;
    highlightOne: string;
    highlightTwo: string;
  }
> = {
  cyan: {
    perimeter:
      "conic-gradient(from 0deg, rgba(186,230,253,0.95) 0deg, rgba(56,189,248,0.22) 70deg, rgba(255,255,255,0.08) 150deg, rgba(251,191,36,0.85) 200deg, rgba(255,255,255,0.08) 280deg, rgba(186,230,253,0.95) 360deg)",
    cardShadow: "0 30px 100px rgba(0,0,0,0.85), 0 0 85px rgba(56,189,248,0.26)",
    logoGlow: "0 0 36px rgba(56, 189, 248, 0.22)",
    logoBorder: "border-cyan-300/40",
    dot: "bg-emerald-400",
    statusText: "text-emerald-300",
    sheen:
      "radial-gradient(560px circle at 92% 16%, rgba(186, 230, 253, 0.22), rgba(56, 189, 248, 0.1) 42%, transparent 72%)",
    spotlight: "rgba(125, 211, 252, 0.22), rgba(251, 191, 36, 0.06)",
    cornerTop: "border-cyan-200/60",
    cornerBottom: "border-amber-300/40",
    ctaPrimary:
      "bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 text-[#050811] shadow-[0_0_25px_rgba(34,211,238,0.4)]",
    highlightOne: "text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-400",
    highlightTwo: "text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 to-sky-400",
  },
  violet: {
    perimeter:
      "conic-gradient(from 0deg, rgba(196,181,253,0.95) 0deg, rgba(139,92,246,0.24) 75deg, rgba(255,255,255,0.08) 150deg, rgba(103,232,249,0.75) 210deg, rgba(255,255,255,0.08) 280deg, rgba(196,181,253,0.95) 360deg)",
    cardShadow: "0 28px 90px rgba(0,0,0,0.85), 0 0 70px rgba(139,92,246,0.22)",
    logoGlow: "0 0 34px rgba(167, 139, 250, 0.24)",
    logoBorder: "border-violet-400/40",
    dot: "bg-violet-400",
    statusText: "text-violet-300",
    sheen:
      "radial-gradient(560px circle at 92% 16%, rgba(196, 181, 253, 0.2), rgba(139, 92, 246, 0.1) 42%, transparent 72%)",
    spotlight: "rgba(167, 139, 250, 0.22), rgba(103, 232, 249, 0.06)",
    cornerTop: "border-violet-300/60",
    cornerBottom: "border-cyan-300/40",
    ctaPrimary:
      "bg-gradient-to-r from-violet-300 via-purple-300 to-cyan-200 text-[#050811] shadow-[0_0_25px_rgba(167,139,250,0.38)]",
    highlightOne: "text-transparent bg-clip-text bg-gradient-to-b from-violet-200 to-purple-400",
    highlightTwo: "text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 to-sky-400",
  },
  amber: {
    perimeter:
      "conic-gradient(from 0deg, rgba(253,230,138,0.95) 0deg, rgba(245,158,11,0.22) 70deg, rgba(255,255,255,0.08) 150deg, rgba(56,189,248,0.75) 200deg, rgba(255,255,255,0.08) 280deg, rgba(253,230,138,0.95) 360deg)",
    cardShadow: "0 28px 90px rgba(0,0,0,0.85), 0 0 70px rgba(245,158,11,0.2)",
    logoGlow: "0 0 34px rgba(251, 191, 36, 0.22)",
    logoBorder: "border-amber-400/40",
    dot: "bg-amber-400",
    statusText: "text-amber-300",
    sheen:
      "radial-gradient(560px circle at 92% 16%, rgba(253, 230, 138, 0.18), rgba(245, 158, 11, 0.09) 42%, transparent 72%)",
    spotlight: "rgba(251, 191, 36, 0.2), rgba(56, 189, 248, 0.06)",
    cornerTop: "border-amber-300/60",
    cornerBottom: "border-cyan-300/40",
    ctaPrimary:
      "bg-gradient-to-r from-amber-300 via-yellow-300 to-cyan-200 text-[#050811] shadow-[0_0_25px_rgba(245,158,11,0.35)]",
    highlightOne: "text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-400",
    highlightTwo: "text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 to-sky-400",
  },
  emerald: {
    perimeter:
      "conic-gradient(from 0deg, rgba(167,243,208,0.95) 0deg, rgba(16,185,129,0.22) 70deg, rgba(255,255,255,0.08) 150deg, rgba(56,189,248,0.75) 200deg, rgba(255,255,255,0.08) 280deg, rgba(167,243,208,0.95) 360deg)",
    cardShadow: "0 28px 90px rgba(0,0,0,0.85), 0 0 70px rgba(16,185,129,0.2)",
    logoGlow: "0 0 34px rgba(52, 211, 153, 0.22)",
    logoBorder: "border-emerald-400/40",
    dot: "bg-emerald-400",
    statusText: "text-emerald-300",
    sheen:
      "radial-gradient(560px circle at 92% 16%, rgba(167, 243, 208, 0.18), rgba(16, 185, 129, 0.09) 42%, transparent 72%)",
    spotlight: "rgba(52, 211, 153, 0.2), rgba(56, 189, 248, 0.06)",
    cornerTop: "border-emerald-300/60",
    cornerBottom: "border-cyan-300/40",
    ctaPrimary:
      "bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-200 text-[#050811] shadow-[0_0_25px_rgba(16,185,129,0.35)]",
    highlightOne: "text-transparent bg-clip-text bg-gradient-to-b from-emerald-200 to-emerald-400",
    highlightTwo: "text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 to-sky-400",
  },
};

function SponsorShowcaseCard({
  sponsor,
  compactGrid = false,
}: {
  sponsor: EnigmaSponsor;
  compactGrid?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const theme = ACCENT_STYLES[sponsor.accent];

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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      style={{ boxShadow: theme.cardShadow }}
      className="relative rounded-[28px] p-[1.5px] overflow-hidden"
    >
      {/* Smooth Perimeter Light Beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220%] aspect-square animate-[spin_10s_linear_infinite] motion-reduce:animate-none opacity-95"
        style={{ background: theme.perimeter }}
      />

      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
        style={{
          boxShadow: "inset -1.5px 1.5px 0 rgba(224, 242, 254, 0.28)",
        }}
        className={`relative h-full rounded-[26.5px] bg-[#080e1a]/92 backdrop-blur-2xl flex flex-col justify-between overflow-hidden ${
          compactGrid ? "p-5 sm:p-7 space-y-5" : "p-6 sm:p-9 space-y-6"
        }`}
      >
        {/* Precision Corner Accent Brackets */}
        <div
          className={`absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t-2 border-r-2 pointer-events-none z-20 rounded-tr-sm ${theme.cornerTop}`}
        />
        <div
          className={`absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b-2 border-l-2 pointer-events-none z-20 rounded-bl-sm ${theme.cornerBottom}`}
        />

        {/* Right-Side Floodlight Sheen */}
        <div
          aria-hidden="true"
          style={{ background: theme.sheen }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Interactive Cursor Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(500px circle at ${spotlight.x}% ${spotlight.y}%, ${theme.spotlight}, transparent 70%)`,
          }}
        />

        {/* Top Row: Partner Identity + Action Links */}
        <div
          className={`relative z-10 flex flex-col justify-between gap-5 ${
            compactGrid ? "" : "md:flex-row md:items-center md:gap-6"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <div
              style={{ boxShadow: theme.logoGlow }}
              className={`relative w-fit rounded-2xl bg-[#030711] border ${theme.logoBorder} px-4 py-3 shrink-0`}
            >
              <Image
                src={sponsor.logoSrc}
                alt={sponsor.name}
                width={sponsor.logoWidth}
                height={sponsor.logoHeight}
                className="h-9 sm:h-11 w-auto object-contain brightness-110 contrast-110"
              />
            </div>

            <div className="space-y-1.5">
              <span
                className={`inline-flex items-center gap-2 text-[11px] font-medium ${theme.statusText}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                {sponsor.partnershipTitle}
              </span>
              <h3 className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl text-white tracking-tight">
                {sponsor.name}
              </h3>
              <p className="text-xs sm:text-sm text-gray-300 font-sans leading-relaxed">
                {sponsor.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {sponsor.detailPath && (
              <Link
                href={sponsor.detailPath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => cyberAudio.playClick()}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider hover:brightness-105 transition-all hover:scale-[1.02] ${theme.ctaPrimary}`}
              >
                <Play size={12} className="fill-current" />
                <span>{sponsor.detailCtaLabel || "Explore"}</span>
                <ArrowUpRight size={13} />
              </Link>
            )}

            <a
              href={sponsor.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => cyberAudio.playClick()}
              className={
                sponsor.detailPath
                  ? "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] hover:border-cyan-300/60 text-white font-[family-name:var(--font-orbitron)] font-bold text-xs uppercase tracking-wider transition-all"
                  : `inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-[family-name:var(--font-orbitron)] font-black text-xs uppercase tracking-wider hover:brightness-105 transition-all hover:scale-[1.02] ${theme.ctaPrimary}`
              }
            >
              <span>{sponsor.websiteLabel}</span>
              <ArrowUpRight size={13} className={sponsor.detailPath ? "text-cyan-300" : ""} />
            </a>
          </div>
        </div>

        {/* Full About Bio (if provided) */}
        {sponsor.about && (
          <p className="relative z-10 text-xs sm:text-sm leading-relaxed text-slate-300/95 font-sans">
            {sponsor.about}
          </p>
        )}

        {/* Clean Divider & Single-Line Intro Above Fixed 3-Column Strip */}
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
            <p className="text-xs sm:text-sm text-gray-200 font-sans inline-flex items-center gap-2">
              {!sponsor.featured && (
                <ShieldCheck size={14} className={`${theme.statusText} shrink-0`} />
              )}
              <span>{sponsor.highlightsIntro}</span>
            </p>
            {sponsor.secondaryLink && (
              <Link
                href={sponsor.secondaryLink.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => cyberAudio.playClick()}
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 decoration-cyan-400/40 transition-colors"
              >
                {sponsor.secondaryLink.label}
              </Link>
            )}
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/15 bg-[#0b111e]/90 py-4 px-2 text-center shadow-inner">
            {sponsor.highlights.map((item, idx) => (
              <div key={item.label} className="px-1.5 sm:px-2">
                <div
                  className={`font-[family-name:var(--font-orbitron)] font-black text-base sm:text-2xl ${
                    idx === 0
                      ? theme.highlightOne
                      : idx === 1
                        ? theme.highlightTwo
                        : "text-white"
                  }`}
                >
                  {item.value}
                </div>
                <div className="text-[8.5px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-1">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Enigma2Partners() {
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const featuredSponsors = SPONSORS.filter((s) => s.featured);
  const officialSponsors = SPONSORS.filter((s) => !s.featured);

  const handleCopyContact = async (id: string, value: string) => {
    cyberAudio.playClick();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey((prev) => (prev === id ? null : prev)), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts; user can still select text or open link.
    }
  };

  return (
    <section
      id="partners"
      className="py-24 sm:py-28 scroll-mt-20 relative overflow-hidden bg-[#05070c] select-none text-gray-100"
    >
      {/* Top Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-l from-cyan-300/75 via-cyan-400/35 to-transparent pointer-events-none" />

      {/* ================================================================= */}
      {/* RIGHT-SIDE STADIUM FLOODLIGHT SYSTEM (AVOIDS WASHING OUT LOGO)    */}
      {/* ================================================================= */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(186, 230, 253, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(186, 230, 253, 0.14) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 90% 80% at 85% 15%, black 20%, transparent 78%)",
          }}
        />

        <div
          className="absolute -top-20 -right-20 w-[440px] h-[440px] rounded-full blur-[60px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(186,230,253,0.62) 24%, rgba(56,189,248,0.28) 54%, transparent 78%)",
          }}
        />

        <div
          className="absolute top-2 right-2 w-24 h-24 rounded-full blur-[18px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(186,230,253,0.55) 45%, transparent 75%)",
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.84 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: "top right",
            background:
              "conic-gradient(from 192deg at 100% 0%, transparent 0deg, rgba(186,230,253,0.28) 14deg, rgba(255,255,255,0.36) 28deg, rgba(56,189,248,0.32) 44deg, rgba(251,191,36,0.14) 56deg, transparent 70deg)",
          }}
          className="absolute -top-8 -right-8 w-[150vw] max-w-[1900px] h-[1150px] blur-[22px]"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: "top right",
            background:
              "conic-gradient(from 210deg at 100% 0%, transparent 0deg, rgba(224,242,254,0.42) 9deg, rgba(255,255,255,0.5) 17deg, rgba(56,189,248,0.28) 26deg, transparent 36deg)",
          }}
          className="absolute -top-6 -right-6 w-[140vw] max-w-[1650px] h-[980px] blur-[14px]"
        />

        <div
          className="absolute top-[58%] left-[52%] -translate-x-1/2 -translate-y-1/2 w-[960px] h-[440px] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(ellipse, rgba(125,211,252,0.24) 0%, rgba(56,189,248,0.14) 45%, transparent 75%)",
          }}
        />
      </motion.div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 md:px-14 lg:px-20 xl:px-24 relative z-10 space-y-8 sm:space-y-9">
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
            Industry partners and official sponsors backing participants, tools, and credentials at ENIGMA 2.0.
          </p>
        </div>

        {/* 1. Featured Partner Showcases (Full Width) */}
        {featuredSponsors.length > 0 && (
          <div className="space-y-6">
            {featuredSponsors.map((sponsor) => (
              <SponsorShowcaseCard key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>
        )}

        {/* 2. Official Sponsors Grid (Auto-scales from 1 full card -> 2-col grid as more sponsors join) */}
        {officialSponsors.length > 0 && (
          <div
            className={`grid gap-6 ${
              officialSponsors.length >= 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {officialSponsors.map((sponsor) => (
              <SponsorShowcaseCard
                key={sponsor.id}
                sponsor={sponsor}
                compactGrid={officialSponsors.length >= 2}
              />
            ))}
          </div>
        )}

        {/* Clean Sponsor Onboarding Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0a101d]/85 px-6 py-4 backdrop-blur-xl">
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
      </div>

      {/* Lightweight Sponsor Inquiry Modal */}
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
              className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl border border-amber-400/35 bg-[#090f1c] p-5 sm:p-7 text-left shadow-[0_25px_80px_rgba(0,0,0,0.85)] space-y-4 sm:space-y-5"
            >
              <button
                type="button"
                aria-label="Close sponsor inquiry dialog"
                onClick={() => setInquiryOpen(false)}
                className="absolute top-4 right-4 rounded-full border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="space-y-2 pr-8">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-300">
                  Official Sponsorship &amp; Partnership Proposal
                </span>
                <h3 className="font-[family-name:var(--font-orbitron)] text-xl font-black text-white">
                  Partner With UDCS
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <strong className="text-white">ENIGMA 2.0</strong> is the official one-day Tech Fest of the{" "}
                  <strong className="text-white">Department of Computer Science (UDCS)</strong>, University of Mumbai on{" "}
                  <strong className="text-cyan-200">16 Jan 2027</strong> — bringing together Bachelor’s &amp; Master’s tech students across Maharashtra and building on 9 colleges from the first edition.
                </p>
              </div>

              {/* Compact University & Department Reach Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                    University of Mumbai
                  </p>
                  <p className="text-slate-200 font-medium">
                    Est. 1857 · 885+ Colleges · 8,00,000+ Students
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                    UDCS Venue
                  </p>
                  <p className="text-slate-200 font-medium">
                    Postgraduate CS &amp; Data Science · Kalina, Mumbai 400098
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-xs text-slate-300">
                <div className="font-mono uppercase tracking-wider text-[10px] text-slate-400">
                  Partnership Ways
                </div>
                <ul className="space-y-1.5">
                  <li>• Product &amp; Platform Partnerships (tools, perks &amp; practical demos)</li>
                  <li>• Challenge Track, Stage &amp; Prize Pool Sponsorships</li>
                  <li>• Official Digital &amp; Social Media Partner Recognition</li>
                </ul>
              </div>

              <div className="space-y-2">
                {SPONSOR_CONTACTS.map((contact) => (
                  <div
                    key={contact.id}
                    className="rounded-xl border border-cyan-400/25 bg-cyan-950/25 px-3.5 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span className="shrink-0 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                        {contact.tag}
                      </span>
                      <a
                        href={contact.href}
                        onClick={() => cyberAudio.playClick()}
                        className="font-mono text-xs text-cyan-200 hover:text-white underline-offset-4 hover:underline truncate"
                      >
                        {contact.label}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyContact(contact.id, contact.copyValue)}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      {copiedKey === contact.id ? (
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
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={`mailto:${SPONSOR_EMAILS.join(",")}?subject=${encodeURIComponent(
                    "Enigma 2.0 Sponsorship & Partnership Inquiry"
                  )}&body=${encodeURIComponent(
                    "Hi ENIGMA 2.0 Organizing Team,\n\nWe are interested in sponsoring ENIGMA 2.0 at UDCS, University of Mumbai (16 Jan 2027).\n\nCompany / Brand:\nContact Name:\nPartnership Interest (Product Partner / Track / Prizes):\n"
                  )}`}
                  onClick={() => cyberAudio.playClick()}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-3 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-black hover:brightness-110 transition-all"
                >
                  <Mail size={14} />
                  <span>Open Email App</span>
                  <ArrowUpRight size={14} />
                </a>
                <a
                  href="tel:+918828069553"
                  onClick={() => cyberAudio.playClick()}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-3 font-[family-name:var(--font-orbitron)] text-xs font-bold uppercase tracking-wider text-white hover:bg-white/[0.12] hover:border-cyan-300/60 transition-all"
                >
                  <Phone size={13} className="text-cyan-300" />
                  <span>Call Mayur</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
