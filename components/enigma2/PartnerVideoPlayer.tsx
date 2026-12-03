"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";

interface PartnerVideoPlayerProps {
  src: string;
}

export default function PartnerVideoPlayer({ src }: PartnerVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPausedAtPreviewEnd, setIsPausedAtPreviewEnd] = useState(false);
  const userInteractedRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    void video.play().catch(() => {
      // Ignore browser autoplay rejection if any; user still has controls.
    });

    const handleTimeUpdate = () => {
      if (!userInteractedRef.current && video.currentTime >= 5) {
        video.pause();
        setIsPausedAtPreviewEnd(true);
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => video.removeEventListener("timeupdate", handleTimeUpdate);
  }, []);

  const handlePlayWithSound = () => {
    const video = videoRef.current;
    if (!video) return;
    userInteractedRef.current = true;
    setIsPausedAtPreviewEnd(false);
    if (video.currentTime >= 5 && video.paused) {
      video.currentTime = 0;
    }
    video.muted = false;
    setIsMuted(false);
    void video.play();
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    userInteractedRef.current = true;
    setIsPausedAtPreviewEnd(false);
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      void video.play();
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-cyan-300/30 bg-black shadow-2xl">
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        controls
        preload="auto"
        onPlay={() => setIsPausedAtPreviewEnd(false)}
        className="aspect-video w-full bg-black object-contain"
      />

      {/* Quick Unmute / Continue Pill */}
      {isMuted && !isPausedAtPreviewEnd && (
        <button
          type="button"
          onClick={toggleMute}
          className="absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/75 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md hover:border-cyan-300/60 hover:bg-black/90 transition-all cursor-pointer"
        >
          <VolumeX size={14} className="text-cyan-300" />
          <span>Unmute Video</span>
        </button>
      )}

      {!isMuted && (
        <button
          type="button"
          onClick={toggleMute}
          className="absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md hover:bg-black/85 transition-all cursor-pointer"
        >
          <Volume2 size={14} className="text-emerald-300" />
          <span>Sound On</span>
        </button>
      )}

      {/* Shown cleanly after the 5s auto-preview pauses */}
      {isPausedAtPreviewEnd && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
          <button
            type="button"
            onClick={handlePlayWithSound}
            className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-cyan-400 px-6 py-3 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] shadow-[0_0_30px_rgba(34,211,238,0.5)] hover:bg-cyan-300 transition-all hover:scale-105 cursor-pointer"
          >
            <Play size={14} className="fill-current" />
            <span>Watch Full Video With Sound</span>
          </button>
        </div>
      )}
    </div>
  );
}
