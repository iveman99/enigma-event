"use client";

import { useState } from "react";
import type { CollegeMetric, DailyMetric, EventAnalytics } from "@/lib/terminal-analytics";

/**
 * Interactive SVG Bar/Area Velocity Chart showing daily submissions, confirmed entries, and revenue.
 */
export function RegistrationVelocityChart({ series }: { series: DailyMetric[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!series.length) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-slate-500">
        No registration timeline data yet. Submissions will plot chronologically here.
      </div>
    );
  }

  const maxTotal = Math.max(1, ...series.map((d) => d.totalEntries));
  const active = hoveredIdx !== null ? series[hoveredIdx] : series[series.length - 1];

  const svgW = 560;
  const svgH = 180;
  const padL = 28;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const innerW = svgW - padL - padR;
  const innerH = svgH - padT - padB;
  const slotW = innerW / Math.max(series.length, 1);
  const barW = Math.min(28, Math.max(10, slotW * 0.56));

  return (
    <div className="space-y-3">
      {/* Live Metric Readout Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2 text-xs">
        <span className="font-mono font-semibold text-slate-200">{active.label}</span>
        <div className="flex flex-wrap items-center gap-4 tabular-nums">
          <span className="text-cyan-300">
            <strong>{active.approvedEntries}</strong> confirmed
          </span>
          <span className="text-amber-300">
            <strong>{active.pendingEntries}</strong> pending
          </span>
          <span className="text-slate-300">
            <strong>₹{active.revenue.toLocaleString("en-IN")}</strong> verified
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="w-full h-44 sm:h-48 overflow-hidden select-none"
        role="img"
        aria-label="Daily registration velocity chart"
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padT + innerH * (1 - ratio);
          const tickVal = Math.round(maxTotal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke="rgba(255,255,255,0.07)"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill="#64748b"
                fontSize="9.5"
                fontFamily="var(--font-jetbrains-mono), monospace"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {series.map((d, idx) => {
          const cx = padL + slotW * idx + slotW / 2;
          const x = cx - barW / 2;
          const totalH = (d.totalEntries / maxTotal) * innerH;
          const approvedH = (d.approvedEntries / maxTotal) * innerH;
          const pendingH = (d.pendingEntries / maxTotal) * innerH;
          const baseY = padT + innerH;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={d.dateKey}
              onClick={() => setHoveredIdx(idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {/* Hover guide band */}
              <rect
                x={cx - slotW / 2}
                y={padT}
                width={slotW}
                height={innerH}
                rx={6}
                fill={isHovered ? "rgba(34,211,238,0.06)" : "transparent"}
              />
              {/* Other / Rejected remainder */}
              {totalH > 0 && (
                <rect
                  x={x}
                  y={baseY - totalH}
                  width={barW}
                  height={Math.max(2, totalH)}
                  rx={4}
                  fill="rgba(148,163,184,0.22)"
                />
              )}
              {/* Pending Stack */}
              {pendingH > 0 && (
                <rect
                  x={x}
                  y={baseY - approvedH - pendingH}
                  width={barW}
                  height={pendingH}
                  rx={3}
                  fill="#fbbf24"
                  opacity={isHovered ? 1 : 0.85}
                />
              )}
              {/* Approved Stack */}
              {approvedH > 0 && (
                <rect
                  x={x}
                  y={baseY - approvedH}
                  width={barW}
                  height={approvedH}
                  rx={3}
                  fill="#22d3ee"
                  opacity={isHovered ? 1 : 0.9}
                />
              )}
              {/* X-axis label (show all if <= 8 days, otherwise alternate) */}
              {(series.length <= 8 || idx % 2 === 0 || idx === series.length - 1) && (
                <text
                  x={cx}
                  y={svgH - 8}
                  textAnchor="middle"
                  fill={isHovered ? "#e2e8f0" : "#64748b"}
                  fontSize="9"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                >
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-cyan-400" /> Confirmed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-amber-400" /> Pending review
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-slate-400/40" /> Correction / Other
        </span>
      </div>
    </div>
  );
}

/**
 * Compact SVG Ring Gauge for Approval Rate, Gate Turnout, and Collection Ratio.
 */
export function RadialProgressRing({
  value,
  max,
  label,
  sublabel,
  color = "#22d3ee",
}: {
  value: number;
  max: number;
  label: string;
  sublabel: string;
  color?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4">
      <div className="relative h-16 w-16 shrink-0">
        <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="5.5"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="5.5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold tabular-nums text-white">
          {pct}%
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white truncate">{label}</p>
        <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">{sublabel}</p>
      </div>
    </div>
  );
}

/**
 * Horizontal Bar Chart showing Top Colleges by participant reach.
 */
export function CollegeReachBars({ colleges }: { colleges: CollegeMetric[] }) {
  if (!colleges.length) {
    return (
      <p className="py-8 text-center text-xs text-slate-500">
        College breakdown will appear once participants register.
      </p>
    );
  }

  const maxParticipants = Math.max(1, ...colleges.map((c) => c.participants));

  return (
    <div className="space-y-3">
      {colleges.map((item) => {
        const widthPct = Math.max(6, Math.round((item.participants / maxParticipants) * 100));
        return (
          <div key={item.college} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-medium text-slate-200" title={item.college}>
                {item.college}
              </span>
              <span className="shrink-0 font-mono tabular-nums text-slate-400">
                <strong className="text-white">{item.participants}</strong>{" "}
                {item.participants === 1 ? "student" : "students"} · {item.approved} confirmed
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300"
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Compact Competition Performance Bars comparing entries, players, and revenue across all 4 tracks.
 */
export function EventComparisonBars({ metrics }: { metrics: EventAnalytics[] }) {
  const maxEntries = Math.max(1, ...metrics.map((m) => m.entries));
  const totalRevenue = metrics.reduce((s, m) => s + m.revenue, 0);

  return (
    <div className="space-y-4">
      {metrics.map((ev) => {
        const confirmedW = (ev.approved / maxEntries) * 100;
        const pendingW = (ev.pending / maxEntries) * 100;
        const revShare = totalRevenue > 0 ? Math.round((ev.revenue / totalRevenue) * 100) : 0;

        return (
          <div key={ev.id} className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-white">{ev.title}</span>
              <div className="flex items-center gap-3 font-mono tabular-nums text-[11px] text-slate-400">
                <span className="text-cyan-300">{ev.approved} confirmed</span>
                <span className="text-amber-300">{ev.pending} pending</span>
                <span className="text-slate-200">{ev.players} players</span>
                <span className="text-emerald-300">
                  ₹{ev.revenue.toLocaleString("en-IN")} ({revShare}%)
                </span>
              </div>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="bg-cyan-400 transition-all" style={{ width: `${confirmedW}%` }} />
              <div className="bg-amber-400 transition-all" style={{ width: `${pendingW}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
