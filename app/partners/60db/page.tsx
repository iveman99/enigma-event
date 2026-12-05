import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import PartnerVideoPlayer from "@/components/enigma2/PartnerVideoPlayer";
import { buildBreadcrumbSchema, SITE_URL } from "@/lib/seo";

const title = "60db.ai — Official Voice AI Partner | ENIGMA 2.0";
const description =
  "Watch the 60db.ai brand film, view the $22 Creator Plan participant perk (4,00,000 credits free for 1 month), and compare 60db.ai vs ElevenLabs.";

export const metadata: Metadata = {
  title: "60db.ai — Official Voice AI Partner",
  description,
  keywords: [
    "60db.ai",
    "60db.ai ENIGMA 2.0",
    "60db.ai vs ElevenLabs",
    "Voice AI credits students",
    "UDCS Techfest Partner",
  ],
  alternates: { canonical: `${SITE_URL}/partners/60db` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/partners/60db`,
    siteName: "ENIGMA 2.0 | UDCS",
    type: "website",
    locale: "en_IN",
    images: ["/images/enigma2-celestial-hero.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/enigma2-celestial-hero.jpg"],
  },
};

const CAPABILITIES = [
  "Sub-200 ms Streaming TTS",
  "500+ Voices · 30 Languages",
  "40+ STT Languages",
  "190+ Country Telephony",
];

const PRICING_ROWS = [
  { plan: "Free", price: "$0", credits60db: "3,000", credits11: "10,000", edge: "ElevenLabs gives more", highlight: false },
  { plan: "Starter", price: "$6", credits60db: "120,000", credits11: "30,000", edge: "4× more", highlight: false },
  { plan: "Creator", price: "$22", credits60db: "400,000", credits11: "121,000", edge: "~3.3× more", highlight: true },
  { plan: "Pro", price: "$99", credits60db: "2,000,000", credits11: "600,000", edge: "~3.3× more", highlight: false },
];

const KEY_FEATURES = [
  { feature: "Voice Cloning", val60db: "Instant on every plan (incl. Free)", val11: "Starter+ (Instant) / Creator+ (Pro)" },
  { feature: "Commercial License", val60db: "All plans, including Free", val11: "Paid plans only" },
  { feature: "Concurrency & Team", val60db: "Unlimited team members & Pro concurrency", val11: "Seats on Scale/Business · 10 reqs (Pro)" },
  { feature: "Audio Quality", val60db: "48 kHz on all plans", val11: "44.1 kHz" },
  { feature: "Built-in LLM & Memory", val60db: "Vyas (reasoning), Smriti (memory), Judge", val11: "No native equivalent" },
  { feature: "Telephony & Agents", val60db: "Phone & SIP in 190+ countries", val11: "Via integrations (ElevenAgents)" },
  { feature: "Developer Tools", val60db: "Realtime WebSocket API, MCP, 1,000+ tools", val11: "API, SDKs" },
];

export default function SixtyDbPartnerPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Partners", path: "/#partners" },
    { name: "60db.ai", path: "/partners/60db" },
  ]);

  return (
    <ExperienceFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="relative mx-auto max-w-4xl">
        {/* Right-Side Stadium Floodlight Illuminating Showcase Above Backdrop */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full blur-[65px]"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(186,230,253,0.48) 28%, rgba(56,189,248,0.2) 58%, transparent 80%)",
            }}
          />
          <div
            style={{
              transformOrigin: "top right",
              background:
                "conic-gradient(from 192deg at 100% 0%, transparent 0deg, rgba(186,230,253,0.24) 14deg, rgba(255,255,255,0.28) 28deg, rgba(56,189,248,0.26) 44deg, rgba(251,191,36,0.12) 56deg, transparent 70deg)",
            }}
            className="absolute -top-8 -right-8 w-[150vw] max-w-[1900px] h-[1100px] blur-[22px]"
          />
          <div
            style={{
              transformOrigin: "top right",
              background:
                "conic-gradient(from 210deg at 100% 0%, transparent 0deg, rgba(224,242,254,0.34) 9deg, rgba(255,255,255,0.4) 17deg, rgba(56,189,248,0.2) 26deg, transparent 36deg)",
            }}
            className="absolute -top-6 -right-6 w-[140vw] max-w-[1650px] h-[950px] blur-[14px]"
          />
        </div>

        <div className="relative z-10 space-y-10">
          <Link
            href="/#partners"
            className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-cyan-200 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Partners</span>
          </Link>

          {/* Partner Header */}
          <header className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div
                  style={{
                    boxShadow: "0 0 36px rgba(56, 189, 248, 0.22)",
                  }}
                  className="rounded-2xl border border-cyan-300/40 bg-[#030711] px-4 py-3"
                >
                  <Image
                    src="/images/partners/60db-logo.png"
                    alt="60db.ai"
                    width={140}
                    height={71}
                    className="h-10 w-auto object-contain brightness-110 contrast-110"
                    priority
                  />
                </div>
                <div>
                  <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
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
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-5 py-2.5 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] shadow-[0_0_25px_rgba(34,211,238,0.3)] hover:brightness-105 transition-all"
              >
                <span>Visit 60db.ai</span>
                <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CAPABILITIES.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-cyan-300/20 bg-cyan-950/35 px-3 py-1 text-xs text-cyan-100/90"
                >
                  {item}
                </span>
              ))}
            </div>
          </header>

          {/* Auto-Playing 5s Preview Video Player */}
          <PartnerVideoPlayer src="/videos/60db-brand.mp4" />

          {/* Participant Perk Card (Matches Showcase Strip) */}
          <section className="relative rounded-3xl p-[1.5px] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220%] aspect-square animate-[spin_10s_linear_infinite] motion-reduce:animate-none opacity-80"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(186,230,253,0.9) 0deg, rgba(56,189,248,0.12) 70deg, rgba(255,255,255,0.05) 150deg, rgba(251,191,36,0.78) 200deg, rgba(255,255,255,0.05) 280deg, rgba(186,230,253,0.9) 360deg)",
              }}
            />

            <div
              style={{ boxShadow: "inset 1px 1px 0 rgba(224,242,254,0.22)" }}
              className="relative rounded-[22.5px] bg-[#080f1c]/95 backdrop-blur-2xl p-5 sm:p-7 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-[family-name:var(--font-orbitron)] text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                  ENIGMA 2.0 Participant Perk
                </h2>
                <span className="text-xs text-slate-300 font-sans">
                  Included free for every registered participant
                </span>
              </div>

              <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/15 bg-[#0b1323]/95 py-4 px-2 text-center shadow-inner">
                <div className="px-2">
                  <div className="font-[family-name:var(--font-orbitron)] font-black text-xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-400">
                    $22
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-1">
                    Creator Plan
                  </div>
                </div>
                <div className="px-2">
                  <div className="font-[family-name:var(--font-orbitron)] font-black text-xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 to-sky-400">
                    4L Credits
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-1">
                    4,00,000 Free
                  </div>
                </div>
                <div className="px-2">
                  <div className="font-[family-name:var(--font-orbitron)] font-black text-xl sm:text-3xl text-white">
                    1 Month
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-gray-400 mt-1">
                    Every Participant
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Build voice agents, hackathon prototypes, or real-time apps with 48 kHz studio audio, commercial rights, and unlimited team seats during your event month.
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
                      <td className="px-4 py-3 text-slate-100">
                        <span className="inline-flex items-start gap-2">
                          <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-cyan-300" />
                          <span>{row.val60db}</span>
                        </span>
                      </td>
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

          {/* Closing Conversion Row (For Sponsor & Event Registration) */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#081220]/85 px-6 py-5 backdrop-blur-xl">
            <p className="text-sm text-slate-200 text-center sm:text-left">
              Ready to build with 4,00,000 free 60db.ai credits at ENIGMA 2.0?
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <a
                href="https://60db.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 font-[family-name:var(--font-orbitron)] text-xs font-bold uppercase tracking-wider text-white hover:bg-white/[0.12] transition-all"
              >
                <span>Explore 60db.ai</span>
                <ArrowUpRight size={13} className="text-cyan-300" />
              </a>
              <Link
                href="/#events"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-2 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-black hover:brightness-110 transition-all"
              >
                <span>Register for ENIGMA 2.0</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </ExperienceFrame>
  );
}
