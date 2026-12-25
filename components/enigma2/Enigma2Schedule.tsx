"use client";

import React, { useState } from "react";
import { cyberAudio } from "@/lib/audio";

interface Milestone {
  id: string;
  time: string;
  title: string;
  description: string;
  cx: number;
  cy: number;
  stalkTop: number;
  color: string;
  rx: number;
  ry: number;
  titleSize: string;
  descSize: string;
  timeSize: string;
  chooseOne?: boolean;
}

const MILESTONES: Milestone[] = [
  {
    id: "reg",
    time: "09:00 – 09:30 AM",
    title: "Registration",
    description: "Arrival & Check-in",
    cx: 175,
    cy: 250,
    stalkTop: 18,
    color: "#38bdf8",
    rx: 44,
    ry: 15,
    titleSize: "13.5",
    descSize: "10.5",
    timeSize: "9.5",
  },
  {
    id: "inaug",
    time: "09:45 – 10:00 AM",
    title: "Inauguration",
    description: "Opening & Briefing",
    cx: 325,
    cy: 270,
    stalkTop: 64,
    color: "#60a5fa",
    rx: 42,
    ry: 14.5,
    titleSize: "13",
    descSize: "10",
    timeSize: "9.5",
  },
  {
    id: "enigtron",
    time: "10:00 AM – 01:00 PM",
    title: "Enigtron",
    description: "4-Round Tech Gauntlet",
    cx: 475,
    cy: 290,
    stalkTop: 110,
    color: "#d946ef",
    rx: 40,
    ry: 14,
    titleSize: "13",
    descSize: "10",
    timeSize: "9",
  },
  {
    id: "prompt",
    time: "01:15 – 03:45 PM",
    title: "Prompt & Play",
    description: "AI Vibe Coding",
    cx: 625,
    cy: 310,
    stalkTop: 156,
    color: "#06b6d4",
    rx: 38,
    ry: 13.5,
    titleSize: "12.5",
    descSize: "9.5",
    timeSize: "9",
    chooseOne: true,
  },
  {
    id: "bges",
    time: "01:15 – 03:15 PM",
    title: "BGES",
    description: "BGMI Showdown",
    cx: 775,
    cy: 330,
    stalkTop: 202,
    color: "#10b981",
    rx: 36,
    ry: 13.5,
    titleSize: "12.5",
    descSize: "9.5",
    timeSize: "9",
    chooseOne: true,
  },
  {
    id: "lastkey",
    time: "04:00 – 05:30 PM",
    title: "The Last Key",
    description: "Campus Treasure Hunt",
    cx: 925,
    cy: 350,
    stalkTop: 248,
    color: "#a855f7",
    rx: 35,
    ry: 13,
    titleSize: "12",
    descSize: "9.5",
    timeSize: "9",
  },
  {
    id: "awards",
    time: "05:30 – 06:00 PM",
    title: "Prize Distribution",
    description: "Awards & Closing",
    cx: 1075,
    cy: 370,
    stalkTop: 294,
    color: "#f59e0b",
    rx: 34,
    ry: 12.5,
    titleSize: "11.5",
    descSize: "9.5",
    timeSize: "8.5",
  },
];

export default function Enigma2Schedule() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section id="schedule" className="py-14 sm:py-20 relative overflow-hidden bg-[#06080e] select-none text-gray-100">
      {/* Top Laser Border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent pointer-events-none" />

      {/* Cyber Ambient Lighting Spotlights (zero-blur gradients) */}
      <div
        aria-hidden="true"
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(6,182,212,0.11) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)" }}
      />

      {/* Slide Container (Generous padding so floating docks never overlap) */}
      <div className="max-w-[1340px] mx-auto px-4 sm:px-8 md:px-12 lg:px-20 xl:px-28 2xl:px-32 relative z-10">
        
        {/* ============================================================== */}
        {/* PRESENTATION SLIDE (Faithful Dribbble Recreation)               */}
        {/* ============================================================== */}
        <div 
          className="rounded-3xl border border-white/20 shadow-[0_25px_80px_rgba(0,0,0,0.7)] overflow-hidden relative"
          style={{
            background: "radial-gradient(circle at 85% 15%, rgba(244, 114, 182, 0.15), transparent 45%), radial-gradient(circle at 15% 85%, rgba(56, 189, 248, 0.12), transparent 45%), #0c101d",
          }}
        >
          
          {/* SLIDE INNER CONTENT */}
          <div className="p-6 sm:p-10 lg:p-12 relative z-10">
            
            {/* TOP ROW: LEFT HEADING & BIG DATE/TIMINGS + RIGHT STAT CARD */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2">
              
              {/* Left Column: Eyebrow, Heading & BIG Date/Timings (No sloppy words) */}
              <div className="space-y-4 shrink-0">
                <div>
                  <h2 className="font-[family-name:var(--font-orbitron)] font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-[1.05]">
                    Event <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300">
                      Timeline.
                    </span>
                  </h2>
                </div>

                {/* BIG DATE & TIMINGS: 09:00 AM - 06:00 PM IN BIG CYBER FONT */}
                <div className="flex flex-wrap items-center gap-6 sm:gap-8 pt-1">
                  <div>
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] sm:text-[11px] font-bold text-gray-400 tracking-[0.2em] uppercase block">
                      DATE
                    </span>
                    <div className="font-[family-name:var(--font-orbitron)] font-black text-xl sm:text-2xl lg:text-3xl text-white tracking-wider mt-0.5">
                      16 JAN 2027
                    </div>
                  </div>

                  <div className="w-px h-9 bg-white/20 hidden sm:block" />

                  <div>
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] sm:text-[11px] font-bold text-cyan-400 tracking-[0.2em] uppercase block">
                      TIMINGS
                    </span>
                    <div className="font-[family-name:var(--font-orbitron)] font-black text-xl sm:text-2xl lg:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 tracking-wider mt-0.5 drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]">
                      09:00 — 06:00 <span className="text-sm sm:text-base font-bold text-cyan-400">PM</span>
                    </div>
                  </div>
                </div>
              </div>


            </div>

            {/* ============================================================== */}
            {/* MOBILE VERTICAL TIMELINE (< md)                                */}
            {/* ============================================================== */}
            <ol className="md:hidden mt-6 space-y-3 relative pl-4 before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-px before:bg-gradient-to-b before:from-cyan-400/70 before:via-fuchsia-400/50 before:to-amber-400/70">
              {MILESTONES.map((item) => (
                <li key={item.id} className="relative pl-5">
                  <span
                    className="absolute left-0 top-4 h-2.5 w-2.5 -translate-x-[5px] rounded-full border-2 border-[#0c101d]"
                    style={{
                      backgroundColor: item.color,
                      boxShadow: `0 0 12px ${item.color}`,
                    }}
                  />
                  <div
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 backdrop-blur-md ${
                      item.chooseOne
                        ? "border-amber-400/35 bg-amber-400/[0.05] border-l-2 border-l-amber-400"
                        : "border-white/10 bg-white/[0.04]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="font-[family-name:var(--font-orbitron)] text-sm font-bold text-white truncate">
                          {item.title}
                        </h3>
                        {item.chooseOne && (
                          <span className="rounded-full border border-amber-400/45 bg-amber-400/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-200">
                            Choose One
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-xs text-slate-300">
                        {item.description}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full border px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold"
                      style={{
                        color: item.color,
                        borderColor: `${item.color}55`,
                        backgroundColor: `${item.color}18`,
                      }}
                    >
                      {item.time}
                    </span>
                  </div>
                </li>
              ))}
            </ol>

            {/* ============================================================== */}
            {/* DESKTOP CENTER: CHAINED RINGS (md+ ONLY)                       */}
            {/* ============================================================== */}
            <div className="hidden md:block mt-4 w-full relative">
              <svg
                viewBox="0 0 1260 420"
                className="w-full h-auto block select-none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="dribbbleChainGrad" x1="320" y1="240" x2="1100" y2="380" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                    <stop offset="35%" stopColor="#06b6d4" stopOpacity="0.9" />
                    <stop offset="70%" stopColor="#d946ef" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.95" />
                  </linearGradient>

                  <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* 1. Underlying Connecting Chain Link between rings */}
                {MILESTONES.map((item, i) => {
                  if (i === MILESTONES.length - 1) return null;
                  const next = MILESTONES[i + 1];
                  return (
                    <line
                      key={`link-${i}`}
                      x1={item.cx + item.rx * 0.72}
                      y1={item.cy + 5}
                      x2={next.cx - next.rx * 0.72}
                      y2={next.cy - 5}
                      stroke="url(#dribbbleChainGrad)"
                      strokeWidth="2"
                      opacity="0.55"
                    />
                  );
                })}

                {/* 2. Chained Isometric Rings with Descending Sizes */}
                {MILESTONES.map((item, i) => {
                  const isHovered = hoveredId === item.id;
                  return (
                    <g 
                      key={`ring-${i}`} 
                      filter={isHovered ? "url(#softGlow)" : undefined}
                      className="cursor-pointer"
                      onMouseEnter={() => {
                        setHoveredId(item.id);
                        cyberAudio.playHover();
                      }}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      {/* Outer Glow Ellipse */}
                      <ellipse
                        cx={item.cx}
                        cy={item.cy}
                        rx={isHovered ? item.rx + 4 : item.rx}
                        ry={isHovered ? item.ry + 2 : item.ry}
                        stroke={isHovered ? "#ffffff" : item.color}
                        strokeWidth={isHovered ? "2.5" : "1.8"}
                        fill="rgba(8, 12, 22, 0.75)"
                        opacity={isHovered ? 1 : 0.8}
                        className="transition-all duration-300"
                      />
                      {/* Inner Concentric Ring */}
                      <ellipse
                        cx={item.cx}
                        cy={item.cy}
                        rx={item.rx * 0.75}
                        ry={item.ry * 0.7}
                        stroke={item.color}
                        strokeWidth="1"
                        opacity="0.45"
                      />
                      {/* Center Point */}
                      <circle
                        cx={item.cx}
                        cy={item.cy}
                        r={isHovered ? "3.5" : "2.5"}
                        fill={item.color}
                      />
                    </g>
                  );
                })}

                {/* 3. Tall Descending Vertical Stalk Lines & Anchors (Starts Much Bigger) */}
                {MILESTONES.map((item, i) => {
                  const isHovered = hoveredId === item.id;
                  return (
                    <g key={`stalk-${i}`}>
                      <line
                        x1={item.cx}
                        y1={item.cy - item.ry}
                        x2={item.cx}
                        y2={item.stalkTop}
                        stroke={isHovered ? item.color : "rgba(255, 255, 255, 0.45)"}
                        strokeWidth={isHovered ? "2" : "1.5"}
                        className="transition-all duration-300"
                      />
                      {/* Top Anchor Dot */}
                      <circle
                        cx={item.cx}
                        cy={item.stalkTop}
                        r="2.8"
                        fill={isHovered ? item.color : "#ffffff"}
                      />
                    </g>
                  );
                })}

                {/* 4. Vector-Locked Text Labels with Cyber Font Styling */}
                {MILESTONES.map((item, i) => {
                  const isHovered = hoveredId === item.id;
                  return (
                    <g
                      key={`text-${i}`}
                      className="cursor-pointer"
                      onMouseEnter={() => {
                        setHoveredId(item.id);
                        cyberAudio.playHover();
                      }}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      {/* Line 1: Title (Orbitron Bold Cyber Font) */}
                      <text
                        x={item.cx + 12}
                        y={item.stalkTop + 14}
                        fill={isHovered ? "#fbbf24" : "#ffffff"}
                        fontFamily="var(--font-orbitron), sans-serif"
                        fontWeight="800"
                        fontSize={item.titleSize}
                        letterSpacing="0.02em"
                        className="transition-colors duration-200"
                      >
                        {item.title}
                      </text>

                      {/* Line 2: Description (JetBrains Mono) */}
                      <text
                        x={item.cx + 12}
                        y={item.stalkTop + 29}
                        fill={isHovered ? "#e2e8f0" : "#94a3b8"}
                        fontFamily="var(--font-jetbrains-mono), monospace"
                        fontWeight="500"
                        fontSize={item.descSize}
                        letterSpacing="0.01em"
                        className="transition-colors duration-200"
                      >
                        {item.description}
                      </text>

                      {/* Line 3: Time Tag (JetBrains Mono Bold) */}
                      <text
                        x={item.cx + 12}
                        y={item.stalkTop + 43}
                        fill={item.color}
                        fontFamily="var(--font-jetbrains-mono), monospace"
                        fontWeight="700"
                        fontSize={item.timeSize}
                        letterSpacing="0.05em"
                      >
                        {item.time}
                      </text>
                    </g>
                  );
                })}

                {/* 5. Parallel Track Bracket ("CHOOSE ONE": Prompt & Play vs BGES) */}
                <g aria-label="Choose one between Prompt & Play and BGES">
                  <path
                    d="M 625 334 L 625 376 L 775 376 L 775 354"
                    stroke="#fbbf24"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    opacity="0.75"
                  />
                  <rect
                    x="650"
                    y="364"
                    width="100"
                    height="22"
                    rx="11"
                    fill="#161b2a"
                    stroke="#fbbf24"
                    strokeWidth="1.2"
                  />
                  <text
                    x="700"
                    y="378.5"
                    textAnchor="middle"
                    fill="#fde68a"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    fontWeight="700"
                    fontSize="9.5"
                    letterSpacing="0.1em"
                  >
                    CHOOSE ONE
                  </text>
                </g>
              </svg>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
