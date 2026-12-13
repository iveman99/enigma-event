import { Code2, Cpu, Compass, Gamepad2, PlayCircle } from "lucide-react";
import PartnerVideoPlayer from "./PartnerVideoPlayer";

const motifs = {
  "compile-vibes": {
    label: "PROMPT / BUILD / PLAY",
    word: "PROMPT",
    Icon: Code2,
    color: "#67e8f9",
    glow: "rgba(34,211,238,0.22)",
    badgeBg: "rgba(34,211,238,0.12)",
  },
  "blind-dates": {
    label: "THINK · SOLVE · WIN",
    word: "ENIGTRON",
    Icon: Cpu,
    color: "#f0abfc",
    glow: "rgba(217,70,239,0.22)",
    badgeBg: "rgba(217,70,239,0.12)",
  },
  "decode-hunt": {
    label: "UNLOCK THE LAST KEY",
    word: "LAST KEY",
    Icon: Compass,
    color: "#c4b5fd",
    glow: "rgba(139,92,246,0.24)",
    badgeBg: "rgba(139,92,246,0.12)",
  },
  "fifa-addicts": {
    label: "THE ENIGMATIC WAY",
    word: "BGES",
    Icon: Gamepad2,
    color: "#86efac",
    glow: "rgba(34,197,94,0.22)",
    badgeBg: "rgba(34,197,94,0.12)",
  },
};

export default function EventArtwork({
  eventId,
  videoUrl,
  eventTitle,
}: {
  eventId: string;
  videoUrl?: string;
  eventTitle?: string;
}) {
  const m = motifs[eventId as keyof typeof motifs] || motifs["compile-vibes"];

  return (
    <div
      className={`eg-artwork backdrop-blur-xl ${
        videoUrl
          ? "p-5 sm:p-6 gap-4"
          : "aspect-[1.15] min-h-[300px] p-5 sm:p-6"
      }`}
      style={{
        color: m.color,
        backgroundImage: `radial-gradient(ellipse at 70% 25%, ${m.glow}, transparent 65%), linear-gradient(145deg, rgba(12,21,38,0.9), rgba(5,9,18,0.98))`,
      }}
    >
      {/* Corner Standoff Brackets */}
      <div className="pointer-events-none absolute top-4 left-4 h-3.5 w-3.5 rounded-tl-sm border-t-2 border-l-2 border-white/40" />
      <div className="pointer-events-none absolute top-4 right-4 h-3.5 w-3.5 rounded-tr-sm border-t-2 border-r-2 border-white/40" />
      <div className="pointer-events-none absolute bottom-4 left-4 h-3.5 w-3.5 rounded-bl-sm border-b-2 border-l-2 border-white/40" />
      <div className="pointer-events-none absolute bottom-4 right-4 h-3.5 w-3.5 rounded-br-sm border-b-2 border-r-2 border-white/40" />

      {/* Subtle Matrix Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
        }}
      />

      {/* Ambient Orbital Rings Behind Stage */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="eg-orbit eg-orbit-one" />
        <div className="eg-orbit eg-orbit-two" />
      </div>

      {/* Top HUD Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/35 px-3 py-1 backdrop-blur-md">
          <m.Icon size={14} strokeWidth={1.8} />
          <span className="font-[family-name:var(--font-orbitron)] text-[10px] font-bold tracking-[0.18em] text-white">
            {m.word}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-200 backdrop-blur-md">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              videoUrl ? "bg-emerald-400 animate-pulse" : "bg-amber-300"
            }`}
          />
          {videoUrl ? "Event Briefing" : "Video Coming Soon"}
        </span>
      </div>

      {/* Center Stage: Live Video Player OR Emblem Backdrop */}
      {videoUrl ? (
        <div className="relative z-10 w-full">
          <PartnerVideoPlayer src={videoUrl} compact />
        </div>
      ) : (
        <div className="relative z-10 my-auto flex flex-col items-center gap-4 px-4 py-4 text-center">
          <span
            style={{ backgroundColor: m.badgeBg, boxShadow: `0 0 40px ${m.glow}` }}
            className="rounded-2xl border border-current/30 p-4 sm:p-5 shadow-2xl backdrop-blur-md"
          >
            <m.Icon size={46} strokeWidth={1.35} />
          </span>
          <span className="font-[family-name:var(--font-orbitron)] text-2xl font-black tracking-[0.16em] text-white sm:text-3xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
            {m.word}
          </span>
          <div className="inline-flex max-w-xs items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-[11px] text-slate-200 backdrop-blur-md">
            <PlayCircle size={14} className="shrink-0 text-current" />
            <span>
              {eventTitle ? `${eventTitle} explanation video dropping soon` : "Event explanation video dropping soon"}
            </span>
          </div>
        </div>
      )}

      {/* Bottom Slogan Footer */}
      <div className="relative z-10 flex items-center justify-center gap-2 font-mono text-[10px] tracking-[0.25em] opacity-85">
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        <span>{m.label}</span>
      </div>
    </div>
  );
}
