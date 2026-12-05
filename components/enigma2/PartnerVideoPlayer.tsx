"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Play, Volume2, VolumeX } from "lucide-react";

interface PartnerVideoPlayerProps {
  src: string;
  compact?: boolean;
}

const PREVIEW_SECONDS = 5;

export default function PartnerVideoPlayer({ src, compact = false }: PartnerVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isPausedAtPreviewEnd, setIsPausedAtPreviewEnd] = useState(false);
  const [inPreviewMode, setInPreviewMode] = useState(true);
  const [previewProgress, setPreviewProgress] = useState(0);
  const userInteractedRef = useRef(false);
  const previewCompletedRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    void video.play().catch(() => {
      // Ignore browser autoplay rejection if any; user still has controls.
    });

    const handleTimeUpdate = () => {
      if (!userInteractedRef.current && !previewCompletedRef.current) {
        const pct = Math.min((video.currentTime / PREVIEW_SECONDS) * 100, 100);
        setPreviewProgress(pct);
        if (video.currentTime >= PREVIEW_SECONDS) {
          previewCompletedRef.current = true;
          video.pause();
          setIsPausedAtPreviewEnd(true);
          setInPreviewMode(false);
        }
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => video.removeEventListener("timeupdate", handleTimeUpdate);
  }, []);

  const handlePlayWithSound = () => {
    const video = videoRef.current;
    if (!video) return;
    userInteractedRef.current = true;
    setInPreviewMode(false);
    setIsPausedAtPreviewEnd(false);
    if (video.currentTime >= PREVIEW_SECONDS && video.paused) {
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
    setInPreviewMode(false);
    setIsPausedAtPreviewEnd(false);
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      void video.play();
    }
  };

  return (
    <div
      style={{
        boxShadow: compact
          ? "0 18px 45px rgba(0,0,0,0.72)"
          : "inset 1px 1px 0 rgba(224,242,254,0.28), 0 24px 70px rgba(0,0,0,0.7)",
      }}
      className={`relative overflow-hidden bg-black ${
        compact
          ? "rounded-2xl border border-white/15"
          : "rounded-3xl border border-cyan-200/35"
      }`}
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        controls
        preload="auto"
        onLoadedData={() => setIsBuffering(false)}
        onCanPlay={() => setIsBuffering(false)}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onError={() => setIsBuffering(false)}
        onPlay={() => {
          setIsBuffering(false);
          setIsPausedAtPreviewEnd(false);
          if (previewCompletedRef.current) {
            userInteractedRef.current = true;
            setInPreviewMode(false);
          }
        }}
        className="aspect-video w-full bg-black object-contain"
      />

      {isBuffering && !isPausedAtPreviewEnd && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[1px]">
          <Loader2 size={24} className="animate-spin text-cyan-300" />
        </div>
      )}

      {/* Minimal 5s Preview Indicator */}
      {inPreviewMode && !isPausedAtPreviewEnd && (
        <div className="pointer-events-none absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10 rounded-full border border-white/20 bg-black/70 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-medium text-cyan-200 backdrop-blur-md">
          5s Auto Preview
        </div>
      )}

      {/* Quick Unmute / Continue Pill */}
      {isMuted && !isPausedAtPreviewEnd && (
        <button
          type="button"
          onClick={toggleMute}
          className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/25 bg-black/75 px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs font-medium text-white backdrop-blur-md hover:border-cyan-300/60 hover:bg-black/90 transition-all cursor-pointer"
        >
          <VolumeX size={13} className="text-cyan-300" />
          <span>Unmute Video</span>
        </button>
      )}

      {!isMuted && (
        <button
          type="button"
          onClick={toggleMute}
          className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-medium text-slate-200 backdrop-blur-md hover:bg-black/85 transition-all cursor-pointer"
        >
          <Volume2 size={13} className="text-emerald-300" />
          <span>Sound On</span>
        </button>
      )}

      {/* Subtle Preview Progress Bar Along Top Edge */}
      {inPreviewMode && !isPausedAtPreviewEnd && (
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-0.5 bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-cyan-300 to-amber-300 transition-[width] duration-150 ease-linear"
            style={{ width: `${previewProgress}%` }}
          />
        </div>
      )}

      {/* Shown cleanly after the 5s auto-preview pauses */}
      {isPausedAtPreviewEnd && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 px-3 backdrop-blur-[2px]">
          <button
            type="button"
            onClick={handlePlayWithSound}
            className="pointer-events-auto inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-4 py-2 sm:px-6 sm:py-3 font-[family-name:var(--font-orbitron)] text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#050811] shadow-[0_0_32px_rgba(34,211,238,0.55)] hover:brightness-105 transition-all hover:scale-105 cursor-pointer"
          >
            <Play size={13} className="fill-current" />
            <span>Watch Full Video With Sound</span>
          </button>
        </div>
      )}
    </div>
  );
}
