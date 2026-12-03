import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Gift } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";

export const metadata: Metadata = {
  title: "60db.ai — Official Voice AI Partner & Comparison | Enigma 2.0",
  description:
    "Watch the 60db.ai brand video, claim the $22 Creator Plan (400,000 credits free for 1 month), and compare 60db.ai vs ElevenLabs pricing and features.",
  alternates: { canonical: "https://www.enigmaudcs.in/enigma2/partners/60db" },
};

const PRICING_ROWS = [
  {
    plan: "Free",
    price: "$0",
    credits60db: "3,000",
    credits11: "10,000",
    advantage: "ElevenLabs gives more",
    highlight: false,
  },
  {
    plan: "Starter",
    price: "$6",
    credits60db: "120,000",
    credits11: "30,000",
    advantage: "4× more",
    highlight: false,
  },
  {
    plan: "Creator",
    price: "$22",
    credits60db: "400,000",
    credits11: "121,000",
    advantage: "~3.3× more",
    highlight: true,
  },
  {
    plan: "Pro",
    price: "$99",
    credits60db: "2,000,000",
    credits11: "600,000",
    advantage: "~3.3× more",
    highlight: false,
  },
];

const FEATURE_ROWS = [
  {
    feature: "Text-to-Speech",
    val60db: "500+ voices, 30 languages",
    val11: "17,500+ library voices, 29–90+ languages (by model)",
  },
  {
    feature: "Speech-to-Text",
    val60db: "40+ languages, real-time + files",
    val11: "Yes (Scribe)",
  },
  {
    feature: "Latency",
    val60db: "Sub-200 ms streaming TTS",
    val11: "~75 ms (Flash model)",
  },
  {
    feature: "Voice cloning",
    val60db: "Instant cloning on every plan (incl. Free)",
    val11: "Instant from Starter; professional from Creator",
  },
  {
    feature: "Commercial license",
    val60db: "All plans, including Free",
    val11: "Paid plans only",
  },
  {
    feature: "Concurrency (Pro)",
    val60db: "Unlimited",
    val11: "10 requests",
  },
  {
    feature: "Team members",
    val60db: "Unlimited on all plans",
    val11: "Seats on Scale/Business",
  },
  {
    feature: "Audio quality",
    val60db: "48 kHz on all plans",
    val11: "44.1 kHz",
  },
  {
    feature: "Voice agents",
    val60db: "Yes, with CRM & helpdesk integrations",
    val11: "Yes (ElevenAgents)",
  },
  {
    feature: "Built-in LLM & memory",
    val60db: "Yes — Vyas (reasoning), Smriti (memory), Judge (decisions)",
    val11: "No native equivalent",
  },
  {
    feature: "Telephony",
    val60db: "Phone numbers & SIP in 190+ countries",
    val11: "Telephony via integrations",
  },
  {
    feature: "Dubbing / Sound effects",
    val60db: "—",
    val11: "Yes",
  },
  {
    feature: "Developer tools",
    val60db: "Realtime WebSocket API, MCP server, 1,000+ tools",
    val11: "API, SDKs",
  },
];

const CHOOSE_60DB = [
  "More credits for the same money",
  "Voice agents with memory and reasoning built in",
  "Unlimited concurrency and team members",
  "Phone calls in 190+ countries",
  "Commercial use even on the free plan",
];

const CHOOSE_11LABS = [
  "The largest voice library",
  "Support for many more languages",
  "The lowest possible latency",
  "Dubbing and sound-effects tools",
  "A bigger free tier to test with",
];

export default function SixtyDbPartnerPage() {
  return (
    <ExperienceFrame>
      <div className="mx-auto max-w-5xl space-y-12">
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
                60db.ai Partner Showcase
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

        {/* Full Brand Video */}
        <div className="overflow-hidden rounded-3xl border border-cyan-300/30 bg-black shadow-2xl">
          <video
            src="/videos/60db-brand.mp4"
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="aspect-video w-full bg-black object-contain"
          />
        </div>

        {/* Participant Perk */}
        <section className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-5 sm:p-6 flex items-start gap-3.5">
          <Gift size={20} className="text-amber-300 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-[family-name:var(--font-orbitron)] text-base sm:text-lg font-bold text-white">
              ENIGMA 2.0 Participant Perk: $22 Creator Plan (4,00,000 Credits Free for 1 Month)
            </h2>
            <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
              Every registered ENIGMA 2.0 participant gets 1 month free on the 60db.ai Creator plan (400,000 credits, $22 value) to build Voice AI apps with 500+ voices, 48 kHz audio, built-in memory &amp; reasoning, and real-time APIs.
            </p>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 60DB.AI VS ELEVENLABS FULL COMPARISON                          */}
        {/* ============================================================== */}
        <section aria-labelledby="comparison-heading" className="space-y-8 pt-2 border-t border-white/10">
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-cyan-300">
              Platform Comparison
            </p>
            <h2
              id="comparison-heading"
              className="font-[family-name:var(--font-orbitron)] text-2xl sm:text-4xl font-black text-white tracking-tight"
            >
              60db.ai vs ElevenLabs
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-4xl">
              <strong className="text-white">In one line:</strong> At the same monthly price, 60db.ai gives about 3–4× more credits and higher concurrency, plus built-in memory, reasoning and telephony. ElevenLabs has a bigger voice library, more languages and extra creative tools like dubbing and sound effects.
            </p>
          </div>

          {/* 1. Pricing Comparison Table */}
          <div className="space-y-4">
            <h3 className="font-[family-name:var(--font-orbitron)] text-lg sm:text-xl font-bold text-white">
              1. Pricing — same price, more credits
            </h3>

            <div className="overflow-x-auto rounded-2xl border border-white/15 bg-[#081220]/90 backdrop-blur-md">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-white/15 bg-white/[0.04] text-xs font-mono uppercase tracking-wider text-slate-300">
                  <tr>
                    <th className="px-5 py-3.5">Plan</th>
                    <th className="px-5 py-3.5">Monthly price (both)</th>
                    <th className="px-5 py-3.5 text-cyan-300">60db.ai credits / mo</th>
                    <th className="px-5 py-3.5">ElevenLabs credits / mo</th>
                    <th className="px-5 py-3.5 text-emerald-300">60db.ai advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {PRICING_ROWS.map((row) => (
                    <tr
                      key={row.plan}
                      className={row.highlight ? "bg-amber-400/[0.07]" : "hover:bg-white/[0.02]"}
                    >
                      <td className="px-5 py-4 font-semibold text-white">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{row.plan}</span>
                          {row.highlight && (
                            <span className="rounded-full border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-amber-200">
                              Free for Enigma 2.0
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-200 font-mono">{row.price}</td>
                      <td className="px-5 py-4 font-mono font-bold text-cyan-200">{row.credits60db}</td>
                      <td className="px-5 py-4 font-mono text-slate-300">{row.credits11}</td>
                      <td className="px-5 py-4 font-medium text-emerald-300">{row.advantage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Yearly billing: 60db.ai charges 10 months for 12. ElevenLabs also has higher tiers: Scale $299, Business $990 and Enterprise.
            </p>
          </div>

          {/* 2. Features at a glance */}
          <div className="space-y-4">
            <h3 className="font-[family-name:var(--font-orbitron)] text-lg sm:text-xl font-bold text-white">
              2. Features at a glance
            </h3>

            <div className="overflow-x-auto rounded-2xl border border-white/15 bg-[#081220]/90 backdrop-blur-md">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-white/15 bg-white/[0.04] text-xs font-mono uppercase tracking-wider text-slate-300">
                  <tr>
                    <th className="px-5 py-3.5 w-[22%]">Feature</th>
                    <th className="px-5 py-3.5 w-[39%] text-cyan-300">60db.ai</th>
                    <th className="px-5 py-3.5 w-[39%]">ElevenLabs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {FEATURE_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-medium text-white align-top">{row.feature}</td>
                      <td className="px-5 py-3.5 text-slate-200 align-top">{row.val60db}</td>
                      <td className="px-5 py-3.5 text-slate-300 align-top">{row.val11}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. Which one should you pick? */}
          <div className="space-y-4">
            <h3 className="font-[family-name:var(--font-orbitron)] text-lg sm:text-xl font-bold text-white">
              3. Which one should you pick?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-cyan-400/35 bg-cyan-400/[0.06] p-6 space-y-4">
                <h4 className="font-[family-name:var(--font-orbitron)] text-sm font-bold uppercase tracking-wider text-cyan-200">
                  Choose 60db.ai if you want
                </h4>
                <ul className="space-y-2.5 text-sm text-slate-200">
                  {CHOOSE_60DB.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check size={16} className="text-cyan-300 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-6 space-y-4">
                <h4 className="font-[family-name:var(--font-orbitron)] text-sm font-bold uppercase tracking-wider text-slate-200">
                  Choose ElevenLabs if you want
                </h4>
                <ul className="space-y-2.5 text-sm text-slate-300">
                  {CHOOSE_11LABS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check size={16} className="text-slate-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed border-t border-white/10 pt-5">
            Sources: 60db.ai, 60db.ai/pricing, elevenlabs.io and elevenlabs.io/pricing, checked 30 Nov 2026. ElevenLabs regular (non-promotional) monthly prices shown. Credit definitions differ between platforms, so compare actual usage (characters/minutes) for your use case. Prices and features may change.
          </p>
        </section>
      </div>
    </ExperienceFrame>
  );
}
