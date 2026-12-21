"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { useAuth, AuthProvider } from "@/lib/authContext";
import { registrationConflict } from "@/lib/registration";
import Enigma2AuthModal from "./Enigma2AuthModal";
import Enigma2RegistrationModal from "./Enigma2RegistrationModal";

export default function EventRegistrationEntry({
  eventId,
  title,
}: {
  eventId: string;
  title: string;
}) {
  return (
    <AuthProvider>
      <Entry eventId={eventId} title={title} />
    </AuthProvider>
  );
}

function Entry({ eventId, title }: { eventId: string; title: string }) {
  const {
    user,
    myRegistrations,
    isLoading,
    openProfile,
    showAuthModal,
    setShowAuthModal,
    onboardingStep,
  } = useAuth();
  const [register, setRegister] = useState(false);

  const conflict = registrationConflict(eventId, myRegistrations);

  useEffect(() => {
    if (!user?.isRegistrationReady || (showAuthModal && ["profile", "edit"].includes(onboardingStep)))
      return;
    const pending = sessionStorage.getItem("enigma-registration-event");
    if (pending !== eventId) return;
    if (conflict) {
      sessionStorage.removeItem("enigma-registration-event");
      return;
    }
    const frame = requestAnimationFrame(() => {
      sessionStorage.removeItem("enigma-registration-event");
      setShowAuthModal(false);
      setRegister(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [user, eventId, conflict, showAuthModal, onboardingStep, setShowAuthModal]);

  const existing = myRegistrations.find(
    (entry) =>
      entry.event_id === eventId &&
      entry.status !== "rejected" &&
      entry.status !== "archived"
  );

  const begin = () => {
    if (conflict) return;
    if (user?.isRegistrationReady) {
      setRegister(true);
      return;
    }
    sessionStorage.setItem("enigma-registration-event", eventId);
    openProfile(user ? "edit" : "choice");
  };

  if (existing) {
    return (
      <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] p-5 space-y-3">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-200">
          {existing.status === "approved" ? (
            <CheckCircle2 size={18} className="shrink-0 text-emerald-300" />
          ) : (
            <Clock3 size={18} className="shrink-0 text-amber-300" />
          )}
          <span>
            {existing.status === "approved"
              ? "Your entry is confirmed"
              : existing.status === "archived"
                ? "Registration cancelled"
                : "Payment verification in progress"}
          </span>
        </div>
        <Link
          href="/passes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 hover:text-white transition-colors"
        >
          <span>View your registration &amp; pass</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  if (conflict) {
    return (
      <div role="alert" className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.08] p-5 space-y-3">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-amber-100">
          <AlertTriangle size={17} className="shrink-0 mt-0.5 text-amber-300" />
          <span>{conflict.message}</span>
        </div>
        <Link
          href="/passes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 hover:text-white transition-colors"
        >
          <span>View your registrations</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        disabled={isLoading}
        onClick={begin}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-6 py-3.5 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] shadow-[0_0_28px_rgba(34,211,238,0.35)] hover:brightness-105 transition-all hover:scale-[1.01] disabled:opacity-50 cursor-pointer"
      >
        <span>{isLoading ? "Checking your account…" : "Register for this event"}</span>
        <ArrowRight size={15} />
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
        <ShieldCheck size={13} className="text-cyan-300 shrink-0" />
        <span>
          {user?.isRegistrationReady
            ? "Your verified profile will be pre-filled."
            : "Sign in & verify your college profile first."}
        </span>
      </p>

      <Enigma2AuthModal
        isOpen={showAuthModal}
        initialMessage={`Continue to ${title}.`}
        onClose={() => {
          sessionStorage.removeItem("enigma-registration-event");
          setShowAuthModal(false);
        }}
      />
      <Enigma2RegistrationModal
        isOpen={register}
        preselectedEventId={eventId}
        onClose={() => setRegister(false)}
        onOpenAuth={() => openProfile("choice")}
      />
    </>
  );
}
