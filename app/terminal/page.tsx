import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import OrganiserDashboard from "@/components/enigma2/OrganiserDashboard";
import { getAuthorisedOrganiserAccess } from "@/lib/registration-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Restricted Terminal | ENIGMA 2.0",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function OrganiserPage() {
  const access = await getAuthorisedOrganiserAccess();

  if (!access.allowed) {
    const title =
      access.reason === "unauthenticated"
        ? "Authorised sign-in required"
        : access.reason === "unavailable"
          ? "Terminal verification unavailable"
          : "Access denied";
    const description =
      access.reason === "unauthenticated"
        ? "Sign in from the ENIGMA 2.0 homepage with an authorised organiser account before opening the terminal."
        : access.reason === "unavailable"
          ? "Organiser verification is temporarily unavailable. Please try again shortly."
          : "This terminal is strictly restricted to authorised ENIGMA 2.0 organisers. Your account does not have permission to open this workspace.";

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#060a12] px-4 py-12 text-slate-100">
        <section className="w-full max-w-md rounded-3xl border border-rose-500/25 bg-[#0b1322] p-7 shadow-2xl">
          <div className="inline-flex rounded-2xl border border-rose-400/25 bg-rose-400/10 p-3 text-rose-300">
            <Lock size={22} />
          </div>
          <p className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-300/90">
            ENIGMA 2.0 · Restricted Workspace
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">{title}</h1>
          <p className="mt-2.5 text-sm leading-6 text-slate-400">{description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full bg-cyan-300 px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-200"
            >
              Return to ENIGMA 2.0
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return <OrganiserDashboard />;
}
