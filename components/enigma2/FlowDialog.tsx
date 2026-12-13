"use client";
import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import EnigmaBrand from "./EnigmaBrand";
import { X } from "lucide-react";

export const flowField =
  "w-full min-h-[44px] rounded-xl border border-white/15 bg-[#0c1628]/90 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15";

export const flowButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-6 py-3 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] shadow-[0_0_24px_rgba(34,211,238,0.28)] hover:brightness-105 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

export default function FlowDialog({
  title,
  onClose,
  children,
  immersive = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  immersive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab") return;
      const nodes = ref.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'
      );
      if (!nodes?.length) return;
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || document.activeElement === ref.current)
      ) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#02050b]/88 p-3 backdrop-blur-xl sm:p-5">
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          boxShadow:
            "inset 1px 1px 0 rgba(224,242,254,0.18), 0 32px 110px rgba(0,0,0,0.85)",
        }}
        className={`relative max-h-[92dvh] w-full overflow-y-auto rounded-[28px] border border-cyan-300/25 bg-[#070d19] p-5 text-white outline-none sm:p-8 ${
          immersive ? "eg-registration max-w-4xl" : "max-w-2xl"
        }`}
      >
        {immersive && (
          <div className="eg-registration-atmosphere" aria-hidden="true">
            <i />
            <i />
          </div>
        )}

        {/* Corner Brackets */}
        <div className="pointer-events-none absolute top-4 left-4 h-3 w-3 rounded-tl-sm border-t-2 border-l-2 border-cyan-300/45" />
        <div className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 rounded-br-sm border-b-2 border-r-2 border-amber-300/35" />

        <div className="relative z-10">
          <header className="mb-6 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <EnigmaBrand compact />
              <h2 className="mt-3 font-[family-name:var(--font-orbitron)] text-xl font-black tracking-tight text-white sm:text-2xl">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-full border border-white/15 bg-white/[0.04] p-2.5 text-slate-300 hover:border-white/30 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </header>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
