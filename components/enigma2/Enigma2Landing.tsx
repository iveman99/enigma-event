"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/authContext";
import Enigma2Navbar from "@/components/enigma2/Enigma2Navbar";
import Enigma2Hero from "@/components/enigma2/Enigma2Hero";
import Enigma2About from "@/components/enigma2/Enigma2About";
import Enigma2Events from "@/components/enigma2/Enigma2Events";
import Enigma2Schedule from "@/components/enigma2/Enigma2Schedule";
import Enigma2Contact from "@/components/enigma2/Enigma2Contact";
import Enigma2Partners from "@/components/enigma2/Enigma2Partners";
import Enigma2AfterEvent from "@/components/enigma2/Enigma2AfterEvent";
import Enigma2Team from "@/components/enigma2/Enigma2Team";
import Enigma2LegacyGallery from "@/components/enigma2/Enigma2LegacyGallery";
import Enigma2FAQ from "@/components/enigma2/Enigma2FAQ";
import Enigma2Footer from "@/components/enigma2/Enigma2Footer";
import Enigma2SideNav from "@/components/enigma2/Enigma2SideNav";
import Enigma2SocialSidebar from "@/components/enigma2/Enigma2SocialSidebar";
import Enigma2ScrollIndicator from "@/components/enigma2/Enigma2ScrollIndicator";
import { COMPETITIONS, eventPath } from "@/lib/registration";
import { cyberAudio } from "@/lib/audio";

const Enigma2RegistrationModal = dynamic(
  () => import("@/components/enigma2/Enigma2RegistrationModal"),
  { ssr: false }
);
const Enigma2AuthModal = dynamic(
  () => import("@/components/enigma2/Enigma2AuthModal"),
  { ssr: false }
);
const Enigma2MyPassesModal = dynamic(
  () => import("@/components/enigma2/Enigma2MyPassesModal"),
  { ssr: false }
);

function Enigma2Content() {
  const router = useRouter();
  const { showAuthModal, setShowAuthModal, openProfile, user, onboardingStep } = useAuth();
  const [registrationPrompt, setRegistrationPrompt] = useState("");
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [preselectedEventId, setPreselectedEventId] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPassesOpen, setIsPassesOpen] = useState(false);

  const scrollToEventsSection = useCallback((replace = false) => {
    const eventsSection = document.getElementById("events");
    if (eventsSection) {
      eventsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof window !== "undefined") {
        window.history[replace ? "replaceState" : "pushState"](null, "", "/#events");
      }
      return;
    }
    router[replace ? "replace" : "push"]("/#events");
  }, [router]);

  useEffect(() => {
    if (!user?.isRegistrationReady) return;
    if (showAuthModal && (onboardingStep === "edit" || onboardingStep === "profile")) return;
    const eventId = sessionStorage.getItem("enigma-registration-event");
    if (!eventId) return;
    if (eventId === "choose") {
      sessionStorage.removeItem("enigma-registration-event");
      scrollToEventsSection(true);
      return;
    }
    if (COMPETITIONS.some((event) => event.id === eventId)) {
      router.replace(eventPath(eventId));
      return;
    }
    const frame = requestAnimationFrame(() => {
      sessionStorage.removeItem("enigma-registration-event");
      setRegistrationPrompt("");
      setPreselectedEventId(eventId === "choose" ? null : eventId);
      setShowAuthModal(false);
      setIsAuthOpen(false);
      setIsRegisterOpen(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [user, showAuthModal, onboardingStep, setShowAuthModal, router, scrollToEventsSection]);

  const authModalOpen = isAuthOpen || showAuthModal;
  const handleCloseAuth = () => {
    sessionStorage.removeItem("enigma-registration-event");
    setRegistrationPrompt("");
    setIsAuthOpen(false);
    setShowAuthModal(false);
  };

  const handleOpenRegister = (eventId?: string) => {
    const event = COMPETITIONS.find((item) => item.id === eventId);
    if (event) {
      router.push(eventPath(event.id));
      return;
    }
    scrollToEventsSection(false);
  };

  const handleOpenAuth = () => {
    openProfile(user ? "portfolio" : "choice");
    cyberAudio.playClick();
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-gray-100 selection:bg-amber-500/30 selection:text-white relative">
      {/* Scroll Progress Bar + Scroll Indicator */}
      <Enigma2ScrollIndicator />

      {/* Side Navigation Panel (Left - Techfest style) */}
      <Enigma2SideNav />

      {/* Social Media Sidebar (Right - Techfest style) */}
      <Enigma2SocialSidebar />

      {/* Top Navigation */}
      <Enigma2Navbar
        onOpenRegister={() => handleOpenRegister()}
      />

      <main className="relative">
        <Enigma2Hero
          onOpenRegister={() => handleOpenRegister()}
        />
        <Enigma2About />
        <Enigma2Events onSelectEventForRegister={(eventId) => handleOpenRegister(eventId)} />
        <Enigma2Schedule />
        {/* Official Partners & Sponsors */}
        <Enigma2Partners />
        {/* Enigma 2.0 Location Slide */}
        <Enigma2Contact />
        {/* Post-event feedback and photo sharing */}
        <Enigma2AfterEvent />
        {/* Organizing Team */}
        <Enigma2Team />
        {/* Enigma 1.0 Archival Vault */}
        <Enigma2LegacyGallery />
        {/* Frequently Asked Questions */}
        <Enigma2FAQ />
      </main>

      {/* Footer - Final/Last Section of Website */}
      <Enigma2Footer />

      {/* Direct In-Website Registration Modal */}
      <Enigma2RegistrationModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        preselectedEventId={preselectedEventId}
        onOpenAuth={handleOpenAuth}
      />

      {/* Operative Sign In Modal */}
      <Enigma2AuthModal
        isOpen={authModalOpen}
        initialMessage={registrationPrompt}
        onClose={handleCloseAuth}
      />

      {/* My Passes Modal */}
      <Enigma2MyPassesModal
        isOpen={isPassesOpen}
        onClose={() => setIsPassesOpen(false)}
        onExploreEvents={() => {
          const el = document.getElementById("events");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />
    </div>
  );
}

export default function Enigma2Landing() {
  return (
    <AuthProvider>
      <Enigma2Content />
    </AuthProvider>
  );
}
