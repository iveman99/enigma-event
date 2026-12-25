"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Github, LoaderCircle, LockKeyhole, LogOut, Mail, Phone, ShieldCheck, X } from "lucide-react";
import { useAuth, type AuthResult, type OtpRequest } from "@/lib/authContext";
import { basicProfileSchema, requestOtpSchema } from "@/lib/auth/validation";
import EnigmaBrand from "./EnigmaBrand";
import DocumentUpload from "./DocumentUpload";
import PhoneInput from "./PhoneInput";
import Link from "next/link";
import { ACADEMIC_YEARS } from "@/lib/colleges";
import { clearAuthDraft, readAuthDraft, writeAuthDraft } from "@/lib/form-draft-cache";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialMessage?: string;
}

const fieldClass = "w-full min-h-[44px] rounded-xl border border-white/15 bg-[#0c1628]/90 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15 disabled:opacity-50";
const buttonClass = "inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-200 px-5 py-3 font-[family-name:var(--font-orbitron)] text-xs font-black uppercase tracking-wider text-[#050811] shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 cursor-pointer";

export default function Enigma2AuthModal({ isOpen, onClose, onSuccess, initialMessage }: AuthModalProps) {
  const { user } = useAuth();
  return isOpen ? <AuthDialog key={user?.id || "guest"} isOpen={isOpen} onClose={onClose} onSuccess={onSuccess} initialMessage={initialMessage} /> : null;
}

function AuthDialog({ isOpen, onClose, onSuccess, initialMessage }: AuthModalProps) {
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  const { user, configured, isLoading, authError, onboardingStep, setOnboardingStep,
    requestEmailOtp, verifyEmailOtp, signInWithGoogle, signInWithGithub, completeOnboarding, updateProfile, signOut, refreshProfile } = useAuth();
  const draftScope = user?.id || "guest";
  const [initialDraft] = useState(() => readAuthDraft(draftScope));
  const [mode, setMode] = useState<"signup" | "signin">(() => initialDraft?.mode || "signup");
  const [stage, setStage] = useState<"details" | "otp">("details");
  const [firstName, setFirstName] = useState(() => initialDraft?.firstName || user?.firstName || "");
  const [lastName, setLastName] = useState(() => initialDraft?.lastName || user?.lastName || "");
  const [email, setEmail] = useState(() => initialDraft?.email || user?.email || "");
  const [phone, setPhone] = useState(() => initialDraft?.phone || user?.phone || "");
  const [college, setCollege] = useState(() => initialDraft?.college || user?.college || "");
  const [course, setCourse] = useState(() => initialDraft?.course || user?.course || "");
  const [year, setYear] = useState(() => initialDraft?.year || user?.year || "");
  const [otp, setOtp] = useState("");
  const [profileStep, setProfileStep] = useState(() => initialDraft?.profileStep || 1);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [sentTo, setSentTo] = useState("");
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
      if (event.key !== "Tab") return;
      const nodes = dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]');
      if (!nodes?.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) {
        event.preventDefault(); first.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      previousFocus?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    const profileEditing = Boolean(user) && (onboardingStep === "profile" || onboardingStep === "edit");
    const guestDetails = !user && stage === "details";
    if (!profileEditing && !guestDetails) return;
    writeAuthDraft(draftScope, {
      mode,
      firstName,
      lastName,
      email,
      phone,
      college,
      course,
      year,
      profileStep,
    });
  }, [
    draftScope,
    user,
    onboardingStep,
    stage,
    mode,
    firstName,
    lastName,
    email,
    phone,
    college,
    course,
    year,
    profileStep,
  ]);

  const run = async (action: () => Promise<AuthResult>) => {
    setPending(true); setError(null);
    try {
      const result = await action();
      if (!result.success) setError(result.error || "Please try again.");
      return result;
    } finally { setPending(false); }
  };

  const sendCode = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (pending || cooldown > 0) return;
    const input: OtpRequest = mode === "signup"
      ? { mode, email: email.trim(), firstName, lastName, phone }
      : { mode, email: email.trim() };
    const parsed = requestOtpSchema.safeParse(input);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    const result = await run(() => requestEmailOtp(parsed.data));
    if (result?.success) {
      setSentTo(parsed.data.email); setStage("otp"); setOtp("");
      setCooldown(result.retryAfter || 60);
    }
  };

  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = await run(() => verifyEmailOtp(sentTo, otp));
    if (result?.success) { clearAuthDraft("guest"); setStage("details"); setOtp(""); onSuccess?.(); }
  };

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = basicProfileSchema.safeParse({ firstName, lastName, phone });
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    if (profileStep === 1) { setError(null); setProfileStep(2); return; }
    if (!college.trim() || !course.trim()) { setError("Enter your college name and course."); return; }
    const payload = { ...parsed.data, college, course, year };
    const result = await run(() => onboardingStep === "edit" ? updateProfile(payload) : completeOnboarding(payload));
    if (result?.success) { clearAuthDraft(draftScope); onSuccess?.(); }
  };

  if (!isOpen || typeof document === "undefined") return null;
  const profileView = Boolean(user) && (onboardingStep === "profile" || onboardingStep === "edit");
  const portfolio = Boolean(user) && !profileView;
  const ready = configured === true && !isLoading;
  const title = profileView ? "Complete your profile" : portfolio ? "Your Enigma account." : stage === "otp" ? "Check your inbox." : mode === "signup" ? "Your next challenge starts here." : "Good to see you again.";

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#02050b]/88 p-3 backdrop-blur-xl sm:p-6">
      <div aria-hidden="true" className="absolute inset-0" onClick={onClose} />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="enigma-auth-title" tabIndex={-1}
        style={{ boxShadow: "inset 1px 1px 0 rgba(224,242,254,0.16), 0 32px 110px rgba(0,0,0,0.82)" }}
        className="relative my-auto grid grid-cols-1 w-full max-w-[920px] overflow-hidden rounded-[28px] border border-cyan-300/25 bg-[#070d19] outline-none md:grid-cols-[0.82fr_1.18fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-b from-[#0b172c] to-[#060c18] p-8 md:flex">
          <div aria-hidden="true" className="absolute -left-20 top-12 h-72 w-72 rounded-full border border-cyan-300/25 shadow-[0_0_90px_rgba(34,211,238,0.12)]" />
          <div aria-hidden="true" className="absolute -left-8 top-24 h-48 w-48 rounded-full border border-cyan-300/15" />
          <div className="relative">
            <EnigmaBrand />
            <p className="mt-2 text-xs leading-relaxed text-slate-400">Department of Computer Science<br />University of Mumbai</p>
          </div>
          <div className="relative my-16 space-y-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200"><ShieldCheck size={25} /></div>
            <h2 className="text-3xl font-semibold leading-tight text-white">Your events.<br />One account.</h2>
            <p className="text-sm leading-relaxed text-slate-300">Your profile, registrations and passes.</p>
          </div>
          <div className="relative flex items-center gap-2 text-xs text-slate-400"><LockKeyhole size={14} /> Verified email access</div>
        </aside>
        <section className="min-w-0 max-h-[90dvh] overflow-y-auto p-4 sm:p-9">
          <div className="mb-6 flex items-center justify-between gap-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-cyan-200">{user ? "Student account" : "Welcome to Enigma"}</span>
            <button type="button" onClick={onClose} aria-label="Close sign-in" className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-white/10 p-2 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"><X size={18} /></button>
          </div>
          <h2 id="enigma-auth-title" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h2>
          {!user && <p className="mt-3 text-sm leading-relaxed text-slate-400">{stage === "otp" ? "Enter the six-digit code sent to " + sentTo + ". Never share your code." : "Sign in with Google, GitHub or a verification code sent to your email."}</p>}
          {initialMessage && <p role="status" className="mt-4 rounded-xl border border-cyan-300/25 bg-cyan-300/10 p-4 text-sm leading-relaxed text-cyan-100">{initialMessage}</p>}
          {(error || authError) && <p role="alert" className="mt-5 rounded-xl border border-rose-400/25 bg-rose-400/10 p-3 text-sm text-rose-200">{error || authError}</p>}
          {!user && configured === false && <p role="status" className="mt-5 rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-100">Sign-in is being connected. Please check back shortly.</p>}

          {!user && stage === "details" && <>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button disabled={pending || !ready} type="button" onClick={() => void run(signInWithGoogle)} className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-3 text-sm text-white hover:bg-white/5 disabled:opacity-50"><span aria-hidden="true" className="font-bold text-cyan-200">G</span> Google</button>
              <button disabled={pending || !ready} type="button" onClick={() => void run(signInWithGithub)} className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-3 text-sm text-white hover:bg-white/5 disabled:opacity-50"><Github size={17} /> GitHub</button>
            </div>
            <div className="my-5 flex items-center gap-3 text-xs text-slate-500"><div className="h-px flex-1 bg-white/10" />or continue with email<div className="h-px flex-1 bg-white/10" /></div>
            <div className="mb-5 flex gap-5 border-b border-white/10" role="group" aria-label="Account action">
              {(["signup", "signin"] as const).map((value) => <button key={value} type="button" disabled={pending} aria-pressed={mode === value} onClick={() => { setMode(value); setError(null); }} className={"border-b-2 pb-2 text-sm " + (mode === value ? "border-cyan-300 text-white" : "border-transparent text-slate-400")}>{value === "signup" ? "Create account" : "Sign in"}</button>)}
            </div>
            <form onSubmit={sendCode} className="space-y-4">
              {mode === "signup" && <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs text-slate-300"><span>First name</span><input className={fieldClass} autoComplete="given-name" required maxLength={80} value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={pending} /></label>
                <label className="space-y-1.5 text-xs text-slate-300"><span>Last name</span><input className={fieldClass} autoComplete="family-name" required maxLength={80} value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={pending} /></label>
              </div>}
              <label className="block space-y-1.5 text-xs text-slate-300"><span>Email address</span><input className={fieldClass} type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} disabled={pending} /></label>
              {mode === "signup" && <div className="block space-y-1.5 text-xs text-slate-300"><label className="block space-y-1.5"><span>Phone number</span><PhoneInput required value={phone} onChange={setPhone} disabled={pending} /></label><span className="block text-[11px] text-slate-500">For event updates. We will verify your email.</span></div>}
              <button className={buttonClass} disabled={pending || !ready || cooldown > 0} type="submit">{pending ? <LoaderCircle size={17} className="animate-spin" /> : <Mail size={17} />}{pending ? "Connecting…" : cooldown > 0 ? "Request another code in " + cooldown + "s" : "Send verification code"}</button>
            </form>
          </>}

          {!user && stage === "otp" && <form onSubmit={verifyCode} className="mt-6 space-y-5">
            <label className="block space-y-2 text-xs text-slate-300"><span>Verification code</span><input className={fieldClass + " text-center text-2xl tracking-[0.35em]"} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} disabled={pending} /></label>
            <button type="submit" disabled={pending || otp.length !== 6} className={buttonClass}>{pending ? <LoaderCircle className="animate-spin" size={17} /> : <ShieldCheck size={17} />}Verify & continue</button>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <button type="button" disabled={pending} className="flex items-center gap-1 text-slate-300 hover:text-white" onClick={() => { setStage("details"); setOtp(""); setError(null); }}><ArrowLeft size={13} />Change details</button>
              <button type="button" disabled={pending || cooldown > 0} className="text-cyan-200 disabled:text-slate-500" onClick={() => void sendCode()}>{cooldown ? "Resend in " + cooldown + "s" : "Resend code"}</button>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">Check spam or junk too. If you haven’t created an account yet, go back and choose Create account.</p>
          </form>}

          {profileView && <form onSubmit={saveProfile} className="mt-6 space-y-4">
            <ol className="mb-5 grid grid-cols-2 gap-2 text-xs" aria-label="Profile steps">{["Personal details","College & ID"].map((label,index) => <li key={label} aria-current={profileStep === index+1 ? "step" : undefined} className={`rounded-xl border px-3 py-3 ${profileStep === index+1 ? "border-cyan-300/50 bg-cyan-300/10 text-cyan-100" : "border-white/10 text-slate-500"}`}>{index+1}. {label}</li>)}</ol>
            <p className="text-sm text-slate-400">{profileStep === 1 ? "Confirm your name and contact number." : "Enter your college and course, then upload your college ID."}</p>
            {profileStep === 1 && <><div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs text-slate-300"><span>First name</span><input className={fieldClass} required maxLength={80} autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} /></label>
              <label className="space-y-1.5 text-xs text-slate-300"><span>Last name</span><input className={fieldClass} required maxLength={80} autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} /></label>
            </div>
            <p className="flex items-center gap-2 text-sm text-emerald-200"><CheckCircle2 size={15} />Email verified: {user?.email}</p>
            <label className="block space-y-1.5 text-xs text-slate-300"><span>Phone number</span><PhoneInput required value={phone} onChange={setPhone} /></label>
            </>}
            {profileStep === 2 && <><details open className="rounded-xl border border-white/10 p-3 text-sm text-slate-300">
              <summary className="cursor-pointer">College & course</summary>
              <div className="mt-4 space-y-3">
                <label className="block space-y-1.5 text-xs"><span>College</span><input className={fieldClass} required placeholder="Enter the full name of your college" autoComplete="organization" maxLength={200} value={college} onChange={(e) => setCollege(e.target.value)} /></label>
                <label className="block space-y-1.5 text-xs"><span>Course</span><input className={fieldClass} required placeholder="Enter your course, e.g. B.Sc. Computer Science" maxLength={120} value={course} onChange={(e) => setCourse(e.target.value)} /></label>
                <label className="block space-y-1.5 text-xs"><span>Study year</span><select className={fieldClass} value={year} onChange={(e) => setYear(e.target.value)}><option value="" className="bg-slate-900">Choose your year</option>{ACADEMIC_YEARS.map((item) => <option key={item} value={item} className="bg-slate-900">{item}</option>)}</select></label>
              </div>
            </details>
            <p className="text-xs text-slate-400">Enter your college and course as shown on your college ID. Upload the ID before registering for an event.</p>
            <DocumentUpload kind="id" uploaded={Boolean(user?.hasIdCard)} label={user?.hasIdCard ? "Replace college ID card (optional)" : "Upload college ID card"} onUploaded={async () => { await refreshProfile(); }} /></>}
            {profileStep === 2 && <button type="button" className="text-sm text-slate-300" onClick={() => setProfileStep(1)}>← Personal details</button>}
            <button type="submit" disabled={pending} className={buttonClass}>{pending ? <LoaderCircle className="animate-spin" size={17} /> : <ArrowRight size={17} />}{profileStep === 1 ? "Continue" : "Save profile"}</button>
            {onboardingStep === "edit" && <button type="button" disabled={pending} className="w-full text-sm text-slate-400" onClick={() => { clearAuthDraft(draftScope); setOnboardingStep("portfolio"); }}>Cancel</button>}
          </form>}

          {portfolio && user && <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-xl font-semibold text-white">{user.name || "Welcome to Enigma"}</p>
              <p className="mt-2 flex items-center gap-2 break-all text-sm text-emerald-200"><CheckCircle2 size={15} className="shrink-0" />{user.email}</p>
              <p className="mt-2 text-sm text-slate-400">{user.phone || "Add your phone number"}</p>
              {user.college && <p className="mt-3 text-sm text-slate-300">{user.college}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 rounded-2xl border border-white/10 p-4 sm:p-5 text-sm"><div><p className="text-xs text-slate-500">Course</p><p className="mt-1 break-words">{user.course || "Not added"}</p></div><div><p className="text-xs text-slate-500">College ID</p><p className="mt-1">{user.hasIdCard ? "Uploaded" : "Not uploaded"}</p></div></div>
            <Link href="/passes" onClick={onClose} className="flex items-center justify-between rounded-xl border border-cyan-300/30 bg-cyan-300/5 p-4 text-sm text-cyan-200">Passes & registration status<ArrowRight size={16}/></Link>
            <button type="button" className={buttonClass} onClick={() => { setError(null); setProfileStep(1); setOnboardingStep("edit"); }}>Edit profile<ArrowRight size={16} /></button>
            <button type="button" disabled={pending} onClick={() => void run(async () => { const result = await signOut(); if (result.success) { setStage("details"); setEmail(""); setPhone(""); setFirstName(""); setLastName(""); } return result; })} className="flex w-full items-center justify-center gap-2 text-sm text-slate-400 hover:text-white"><LogOut size={15} />Sign out</button>
          </div>}
          <div className="mt-7 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
            <p className="font-medium text-slate-300">Need help? Contact the organising team:</p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a
                href="mailto:veman@enigmaudcs.in"
                className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                <Mail size={13} className="shrink-0 text-cyan-300" />
                <span className="truncate">veman@enigmaudcs.in</span>
              </a>
              <a
                href="mailto:mayur@enigmaudcs.in"
                className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                <Mail size={13} className="shrink-0 text-cyan-300" />
                <span className="truncate">mayur@enigmaudcs.in</span>
              </a>
              <a
                href="tel:+918828069553"
                className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                <Phone size={13} className="shrink-0 text-emerald-300" />
                <span className="truncate">Mayur · +91 88280 69553</span>
              </a>
              <a
                href="tel:+918010233295"
                className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                <Phone size={13} className="shrink-0 text-emerald-300" />
                <span className="truncate">Sairaj · +91 80102 33295</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>, document.body
  );
}
