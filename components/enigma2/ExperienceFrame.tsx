import "@/app/enigma2/typography.css";
import { ArrowLeft } from "lucide-react";
import EnigmaBrand from "./EnigmaBrand";
import Image from "next/image";
import Link from "next/link";
import "./experience.css";

export default function ExperienceFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="enigma2-type relative isolate min-h-screen bg-[#04070e] text-white selection:bg-cyan-300/30">
      {/* Subtle Celestial & Ambient Stage Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <Image
          src="/images/enigma2-celestial-hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04070e]/40 via-[#04070e]/85 to-[#04070e]" />
        <div
          className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full blur-[150px]"
          style={{ background: "radial-gradient(circle, rgba(56,189,248,0.16), transparent 70%)" }}
        />
        <div
          className="absolute bottom-[-120px] left-[-8%] h-[460px] w-[460px] rounded-full blur-[150px]"
          style={{ background: "radial-gradient(circle, rgba(251,191,36,0.08), transparent 70%)" }}
        />
        <div className="eg-stars absolute -inset-20" />
      </div>

      {/* Sleek Sticky Glass Navbar */}
      <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#050914]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3 sm:gap-4 sm:px-8 sm:py-3.5">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 hover:opacity-90 transition-opacity shrink-0">
            <EnigmaBrand compact />
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2.5 text-[11px] sm:text-xs font-medium shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 sm:px-3.5 py-1.5 text-slate-100 hover:border-cyan-300/50 hover:bg-white/[0.12] hover:text-white transition-all whitespace-nowrap"
            >
              <ArrowLeft size={12} className="shrink-0" />
              <span>Home</span>
            </Link>
            <Link
              href="/events"
              className="rounded-full border border-white/10 bg-white/[0.04] px-2 sm:px-3.5 py-1.5 text-slate-200 hover:border-cyan-300/40 hover:bg-white/[0.08] hover:text-white transition-all"
            >
              Events
            </Link>
            <Link
              href="/partners"
              className="hidden sm:inline-flex rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-slate-200 hover:border-cyan-300/40 hover:bg-white/[0.08] hover:text-white transition-all"
            >
              Partners
            </Link>
            <a
              href="/enigma-2.0-brochure.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-amber-200 hover:border-amber-300/60 hover:bg-amber-400/20 hover:text-white transition-all"
            >
              Brochure
            </a>
            <Link
              href="/passes"
              className="inline-flex items-center gap-1 rounded-full border border-cyan-300/35 bg-cyan-300/10 px-2.5 sm:px-4 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-300/20 hover:text-white transition-all whitespace-nowrap"
            >
              My account ↗
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">{children}</main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-8 text-xs text-slate-500 sm:px-8">
        <span>ENIGMA 2.0 · Department of Computer Science · University of Mumbai</span>
        <div className="flex gap-5">
          <Link href="/privacy" className="hover:text-slate-300 transition-colors">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-slate-300 transition-colors">
            Terms
          </Link>
          <Link href="/#location" className="hover:text-slate-300 transition-colors">
            Location
          </Link>
        </div>
      </footer>
    </div>
  );
}
