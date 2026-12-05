"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle } from "lucide-react";
import { ENIGMA2_FAQS } from "@/lib/seo";
import { cyberAudio } from "@/lib/audio";

export default function Enigma2FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="relative border-t border-white/10 bg-[#060911] px-4 py-16 text-white sm:px-8 sm:py-20"
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="text-center space-y-3">
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/[0.06] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200 sm:text-xs">
            <HelpCircle size={13} />
            Quick Answers
          </p>
          <h2
            id="faq-title"
            className="font-[family-name:var(--font-orbitron)] text-2xl font-black tracking-tight sm:text-4xl"
          >
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 bg-clip-text text-transparent">
              Questions.
            </span>
          </h2>
          <p className="mx-auto max-w-xl text-xs text-slate-300 sm:text-sm">
            Essential details about ENIGMA 2.0 at the Department of Computer Science (UDCS), University of Mumbai.
          </p>
        </header>

        <div className="space-y-3">
          {ENIGMA2_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a1222]/90 transition-colors hover:border-cyan-400/35"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    cyberAudio.playClick();
                    setOpenIndex(isOpen ? null : idx);
                  }}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-white sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={17}
                    className={`shrink-0 text-cyan-300 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="border-t border-white/10 px-5 pb-4 pt-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs text-slate-400">
          <Link href="/events" className="text-cyan-300 hover:underline">
            Explore all competitions →
          </Link>
          <span>•</span>
          <Link href="/prize-pool" className="text-cyan-300 hover:underline">
            View prize pool breakdown →
          </Link>
        </div>
      </div>
    </section>
  );
}
