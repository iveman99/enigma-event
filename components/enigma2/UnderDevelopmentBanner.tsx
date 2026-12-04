"use client";

import { cyberAudio } from "@/lib/audio";

export default function UnderDevelopmentBanner({ className = "" }: { className?: string }) {
  return (
    <div
      role="status"
      className={`w-full border-b-2 border-amber-400/50 bg-gradient-to-r from-[#161209]/95 via-[#1e170a]/95 to-[#161209]/95 px-4 py-2.5 sm:py-3 text-center text-sm sm:text-base font-medium text-amber-50 shadow-[0_6px_28px_rgba(245,158,11,0.16)] backdrop-blur-md ${className}`}
    >
      <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 animate-pulse shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
        <span className="font-bold tracking-wide text-amber-200">
          Website is under development.
        </span>
        <span className="text-amber-100/90">
          Please contact admin for any details:
        </span>
        <a
          href="mailto:veman@enigmaudcs.in"
          onClick={() => cyberAudio.playClick()}
          className="font-bold text-cyan-300 underline decoration-cyan-400/70 underline-offset-4 hover:text-cyan-200 transition-colors"
        >
          veman@enigmaudcs.in
        </a>
      </span>
    </div>
  );
}
