import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Gift } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import PartnerVideoPlayer from "@/components/enigma2/PartnerVideoPlayer";

export const metadata: Metadata = {
  title: "60db.ai — Official Voice AI Partner | Enigma 2.0",
  description:
    "Watch the 60db.ai brand video, claim the $22 Creator Plan (400,000 credits free for 1 month), and compare 60db.ai vs ElevenLabs.",
  alternates: { canonical: "https://www.enigmaudcs.in/enigma2/partners/60db" },
};

const PRICING_ROWS = [
  { plan: "Free", price: "$0", credits60db: "3,000", credits11: "10,000", edge: "ElevenLabs gives more", highlight: false },
  { plan: "Starter", price: "$6", credits60db: "120,000", credits11: "30,000", edge: "4× more", highlight: false },
  { plan: "Creator", price: "$22", credits60db: "400,000", credits11: "121,000", edge: "~3.3× more", highlight: true },
  { plan: "Pro", price: "$99", credits60db: "2,000,000", credits11: "600,000", edge: "~3.3× more", highlight: false },
];

const KEY_FEATURES = [
  { feature: "Voice Cloning", val60db: "Instant on every plan (incl. Free)", val11: "Starter+ (Instant) / Creator+ (Pro)" },
  { feature: "Commercial License", val60db: "All plans, including Free", val11: "Paid plans only" },
  { feature: "Audio Quality", val60db: "48 kHz on all plans", val11: "44.1 kHz" },
  { feature: "Built-in LLM & Memory", val60db: "Vyas (reasoning), Smriti (memory), Judge", val11: "No native equivalent" },
  { feature: "Telephony & Agents", val60db: "Phone & SIP in 190+ countries", val11: "Via integrations (ElevenAgents)" },
  { feature: "Developer Tools", val60db: "Realtime WebSocket API, MCP, 1,000+ tools", val11: "API, SDKs" },
];

export default function SixtyDbPartnerPage() {
  return (
    <ExperienceFrame>
      <div className="mx-auto max-w-4xl space-y-10">
        <Link
          href="/enigma2#partners"
          className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-cyan-200 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Partners</span>
        </Link>

        {/* Partner Header */}
        <header className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3">
              <Image
                src="/images/partners/60db-logo.png"
                alt="60db.ai"
                width={140}
                height={71}
                className="h-10 w-auto object-contain"
                priority
              />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-300">
                Official Voice AI Partner · Enigma 2.0
              </p>
              <h1 className="font-[family-name:var(--font-orbitron)] text-2xl sm:text-4xl font-black text-white mt-0.5">
                60db.ai
              </h1>
            </div>
          </div>

          <a
            href="https://60db.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2.5 font-[family-name:var(--font-orbitron)] text-xs font-bold uppercase tracking-wider text-[#050811] hover:bg-cyan-300 transition-colors"
          >
            <span>Visit 60db.ai</span>
            <ArrowUpRight size={14} />
          </a>
        </header>

        {/* Auto-Playing 5s Preview Video Player */}
        <PartnerVideoPlayer src="/videos/60db-brand.mp4" />

        {/* Participant Perk */}
        <section className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-5 sm:p-6 flex items-start gap-3.5">
          <Gift size={20} className="text-amber-300 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-[family-name:var(--font-orbitron)] text-base sm:text-lg font-bold text-white">
              ENIGMA 2.0 Participant Perk: $22 Creator Plan (4,00,000 Credits Free for 1 Month)
            </h2>
            <p className="mt-1 text-sm text-slate-200 leading-relaxed">
              Every registered ENIGMA 2.0 participant gets 1 month free on the 60db.ai Creator plan (400,000 credits, $22 value).
            </p>
          </div>
        </section>

        {/* Concise 60db.ai vs ElevenLabs Comparison */}
        <section aria-labelledby="comparison-heading" className="space-y-6 pt-2 border-t border-white/10">
          <div className="space-y-2">
            <h2
              id="comparison-heading"
              className="font-[family-name:var(--font-orbitron)] text-xl sm:text-3xl font-black text-white tracking-tight"
            >
              60db.ai vs ElevenLabs
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              At the same monthly price, <strong className="text-white">60db.ai gives 3–4× more credits</strong>, unlimited concurrency &amp; team members, plus built-in memory, reasoning and telephony—while ElevenLabs offers a larger voice library and dubbing/SFX tools.
            </p>
          </div>

          {/* Pricing & Credits Table */}
          <div className="overflow-x-auto rounded-2xl border border-white/15 bg-[#081220]/90">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-white/15 bg-white/[0.04] text-xs font-mono uppercase tracking-wider text-slate-300">
                <tr>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3 text-cyan-300">60db.ai Credits</th>
                  <th className="px-4 py-3">ElevenLabs Credits</th>
                  <th className="px-4 py-3 text-emerald-300">Advantage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {PRICING_ROWS.map((row) => (
                  <tr key={row.plan} className={row.highlight ? "bg-amber-400/[0.08]" : ""}>
                    <td className="px-4 py-3.5 font-semibold text-white">
                      {row.plan}
                      {row.highlight && (
                        <span className="ml-2 rounded-full border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 text-[10px] font-mono uppercase text-amber-200">
                          Free Perk
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-200">{row.price}</td>
                    <td className="px-4 py-3.5 font-mono font-bold text-cyan-200">{row.credits60db}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-300">{row.credits11}</td>
                    <td className="px-4 py-3.5 font-medium text-emerald-300">{row.edge}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Key Highlights Table */}
          <div className="overflow-x-auto rounded-2xl border border-white/15 bg-[#081220]/90">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-white/15 bg-white/[0.04] text-xs font-mono uppercase tracking-wider text-slate-300">
                <tr>
                  <th className="px-4 py-3 w-[28%]">Feature</th>
                  <th className="px-4 py-3 w-[36%] text-cyan-300">60db.ai</th>
                  <th className="px-4 py-3 w-[36%]">ElevenLabs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {KEY_FEATURES.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-4 py-3 font-medium text-white">{row.feature}</td>
                    <td className="px-4 py-3 text-slate-200">{row.val60db}</td>
                    <td className="px-4 py-3 text-slate-400">{row.val11}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-slate-400">
            Sources: 60db.ai/pricing &amp; elevenlabs.io/pricing (30 Nov 2026). Yearly billing on 60db.ai charges 10 months for 12.
          </p>
        </section>
      </div>
    </ExperienceFrame>
  );
}
