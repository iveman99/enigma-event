"use client";
import "./registration.css";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import {
  COMPETITIONS,
  entryFee,
  registrationConflict,
  registrationSchema,
  type PaymentSettings,
} from "@/lib/registration";
import {
  clearRegistrationDraft,
  readRegistrationDraft,
  writeRegistrationDraft,
  type RegistrationDraft,
} from "@/lib/form-draft-cache";
import FlowDialog, { flowButton, flowField } from "./FlowDialog";
import DocumentUpload from "./DocumentUpload";
import PhoneInput from "./PhoneInput";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  preselectedEventId?: string | null;
  onSuccess?: () => void;
  onOpenAuth?: () => void;
}

export default function Enigma2RegistrationModal(props: Props) {
  const { user } = useAuth();
  return props.isOpen ? (
    <RegistrationFlow
      key={`${props.preselectedEventId || "choose"}:${user?.id || "guest"}`}
      {...props}
    />
  ) : null;
}

function RegistrationFlow({
  onClose,
  preselectedEventId,
  onSuccess,
  onOpenAuth,
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const { user, openProfile, myRegistrations, refreshMyRegistrations } = useAuth();
  const initialEventId = preselectedEventId || (COMPETITIONS[0].id as string);
  const [initialDraft] = useState(() => readRegistrationDraft(user?.id, initialEventId));
  const [eventId, setEventId] = useState(initialEventId);
  const [step, setStep] = useState(() => initialDraft?.step ?? 1);
  const [teamName, setTeamName] = useState(() => initialDraft?.teamName ?? "");
  const [members, setMembers] = useState<
    Array<{ name: string; email: string; phone: string; college: string }>
  >(() => initialDraft?.members ?? []);
  const [iglNameInput, setIglNameInput] = useState<string | null>(
    () => initialDraft?.iglNameInput ?? null
  );
  const [iglContactInput, setIglContactInput] = useState<string | null>(
    () => initialDraft?.iglContactInput ?? null
  );
  const [iglEmailInput, setIglEmailInput] = useState<string | null>(
    () => initialDraft?.iglEmailInput ?? null
  );
  const [iglGameId, setIglGameId] = useState(() => initialDraft?.iglGameId ?? "");
  const [player2Name, setPlayer2Name] = useState(() => initialDraft?.player2Name ?? "");
  const [player2Email, setPlayer2Email] = useState(() => initialDraft?.player2Email ?? "");
  const [player3Name, setPlayer3Name] = useState(() => initialDraft?.player3Name ?? "");
  const [player3Email, setPlayer3Email] = useState(() => initialDraft?.player3Email ?? "");
  const [player4Name, setPlayer4Name] = useState(() => initialDraft?.player4Name ?? "");
  const [player4Email, setPlayer4Email] = useState(() => initialDraft?.player4Email ?? "");
  const [confirmed, setConfirmed] = useState(() => initialDraft?.confirmed ?? false);
  const [paid, setPaid] = useState(() => initialDraft?.paid ?? false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [receipt, setReceipt] = useState(() => initialDraft?.receipt ?? "");
  const [reference, setReference] = useState(() => initialDraft?.reference ?? "");
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [error, setError] = useState("");
  const [preflightBusy, setPreflightBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const event = COMPETITIONS.find((e) => e.id === eventId) || COMPETITIONS[0];
  const isBges = eventId === "fifa-addicts";
  const iglName = iglNameInput ?? user?.name ?? "";
  const iglContact = iglContactInput ?? user?.phone ?? "";
  const iglEmail = iglEmailInput ?? user?.email ?? "";
  const existing = myRegistrations.find((r) => r.event_id === eventId);
  const conflict = registrationConflict(eventId, myRegistrations);
  const prefilledIdRef = useRef<string | null>(initialDraft ? (initialDraft.entryId ?? "__draft__") : null);
  const ready = Boolean(user?.isRegistrationReady);
  const bgesPlayers = [
    { name: player2Name.trim(), email: player2Email.trim().toLowerCase() },
    { name: player3Name.trim(), email: player3Email.trim().toLowerCase() },
    { name: player4Name.trim(), email: player4Email.trim().toLowerCase() },
  ]
    .filter((p) => Boolean(p.name || p.email))
    .map((p) => ({ name: p.name, email: p.email, phone: "", college: "" }));
  const activeMembers = isBges ? bgesPlayers : members;
  const amount = entryFee(activeMembers.length + 1, eventId);

  const applyDraft = useCallback((draft: RegistrationDraft) => {
    setStep(draft.step);
    setTeamName(draft.teamName);
    setMembers(draft.members);
    setIglNameInput(draft.iglNameInput);
    setIglContactInput(draft.iglContactInput);
    setIglEmailInput(draft.iglEmailInput);
    setIglGameId(draft.iglGameId);
    setPlayer2Name(draft.player2Name);
    setPlayer2Email(draft.player2Email);
    setPlayer3Name(draft.player3Name);
    setPlayer3Email(draft.player3Email);
    setPlayer4Name(draft.player4Name);
    setPlayer4Email(draft.player4Email);
    setConfirmed(draft.confirmed);
    setPaid(draft.paid);
    setReceipt(draft.receipt);
    setReference(draft.reference);
  }, []);

  const applyPrefillFor = useCallback((entry: typeof existing) => {
    if (entry && (entry.status === "rejected" || entry.status === "archived")) {
      const details = (entry.details || {}) as {
        iglName?: string;
        iglContact?: string;
        iglEmail?: string;
        iglGameId?: string;
      };
      setStep(1);
      setTeamName(entry.team_name || "");
      setMembers(
        Array.isArray(entry.members)
          ? entry.members.map((m) => ({
              name: m.name || "",
              email: m.email || "",
              phone: m.phone || "",
              college: m.college || "",
            }))
          : []
      );
      setIglNameInput(details.iglName ? String(details.iglName) : null);
      setIglContactInput(details.iglContact ? String(details.iglContact) : null);
      setIglEmailInput(details.iglEmail ? String(details.iglEmail) : null);
      setIglGameId(details.iglGameId ? String(details.iglGameId) : "");
      setPlayer2Name(entry.members?.[0]?.name || "");
      setPlayer2Email(entry.members?.[0]?.email || "");
      setPlayer3Name(entry.members?.[1]?.name || "");
      setPlayer3Email(entry.members?.[1]?.email || "");
      setPlayer4Name(entry.members?.[2]?.name || "");
      setPlayer4Email(entry.members?.[2]?.email || "");
      setReceipt(entry.status === "rejected" ? entry.receipt_path || "" : "");
      setReference(entry.status === "rejected" ? entry.transaction_reference || "" : "");
      setPaid(false);
      setConfirmed(false);
    } else {
      setStep(1);
      setMembers([]);
      setTeamName("");
      setIglNameInput(null);
      setIglContactInput(null);
      setIglEmailInput(null);
      setIglGameId("");
      setPlayer2Name("");
      setPlayer2Email("");
      setPlayer3Name("");
      setPlayer3Email("");
      setPlayer4Name("");
      setPlayer4Email("");
      setPaid(false);
      setReceipt("");
      setReference("");
      setConfirmed(false);
    }
  }, []);

  useEffect(() => {
    const id = existing?.id ?? null;
    if (prefilledIdRef.current === id) return;
    if (
      prefilledIdRef.current === "__draft__" &&
      (!existing || existing.status === "rejected" || existing.status === "archived")
    ) {
      return;
    }
    prefilledIdRef.current = id;
    if (!existing || (existing.status !== "rejected" && existing.status !== "archived")) {
      return;
    }
    void Promise.resolve().then(() => {
      applyPrefillFor(existing);
    });
  }, [existing, applyPrefillFor]);

  useEffect(() => {
    if (!user?.id || done) return;
    if (existing && existing.status !== "rejected" && existing.status !== "archived") {
      clearRegistrationDraft(user.id, eventId);
      return;
    }
    writeRegistrationDraft(user.id, eventId, {
      step,
      teamName,
      members,
      iglNameInput,
      iglContactInput,
      iglEmailInput,
      iglGameId,
      player2Name,
      player2Email,
      player3Name,
      player3Email,
      player4Name,
      player4Email,
      confirmed,
      paid,
      receipt,
      reference,
      entryId: existing?.id ?? null,
    });
  }, [
    user?.id,
    done,
    existing,
    eventId,
    step,
    teamName,
    members,
    iglNameInput,
    iglContactInput,
    iglEmailInput,
    iglGameId,
    player2Name,
    player2Email,
    player3Name,
    player3Email,
    player4Name,
    player4Email,
    confirmed,
    paid,
    receipt,
    reference,
  ]);

  const loadSettings = async () => {
    setError("");
    try {
      const r = await fetch("/api/registration-settings", { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setSettings(d.settings);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Payment instructions couldn't be loaded."
      );
    }
  };

  useEffect(() => {
    void Promise.resolve().then(loadSettings);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    stage?.closest("[role=dialog]")?.scrollTo({ top: 0 });
    if (step > 1) stage?.focus({ preventScroll: true });
  }, [step]);

  const completeProfile = () => {
    sessionStorage.setItem("enigma-registration-event", eventId);
    onClose();
    openProfile("edit");
  };

  const selectCompetition = (nextId: string) => {
    setEventId(nextId);
    const nextExisting = myRegistrations.find((r) => r.event_id === nextId);
    const saved = readRegistrationDraft(user?.id, nextId);
    const canRestoreSaved =
      Boolean(saved) &&
      (!nextExisting || nextExisting.status === "rejected" || nextExisting.status === "archived") &&
      (!nextExisting || !saved?.entryId || saved.entryId === nextExisting.id);
    if (canRestoreSaved && saved) {
      prefilledIdRef.current = saved.entryId ?? "__draft__";
      applyDraft(saved);
    } else {
      prefilledIdRef.current = nextExisting?.id ?? null;
      applyPrefillFor(nextExisting);
    }
    setError("");
  };

  const copyUpi = async () => {
    if (!settings?.upiId) return;
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  const validateDetails = () => {
    if (conflict) {
      setError(conflict.message);
      return false;
    }
    if (!ready) {
      setError("Complete your profile before continuing.");
      return false;
    }
    if (isBges) {
      const slots = [
        { label: "Player 2", name: player2Name.trim(), email: player2Email.trim() },
        { label: "Player 3", name: player3Name.trim(), email: player3Email.trim() },
        { label: "Player 4", name: player4Name.trim(), email: player4Email.trim() },
      ];
      for (const slot of slots) {
        if ((slot.name || slot.email) && (!slot.name || !slot.email)) {
          setError(`${slot.label}: enter both Name and Email (or leave both blank).`);
          return false;
        }
      }
    }
    const parsed = registrationSchema.safeParse({
      eventId,
      teamName,
      members: activeMembers,
      ...(isBges
        ? {
            bgesDetails: {
              iglName,
              iglContact,
              iglEmail,
              iglGameId,
            },
          }
        : {}),
      receiptPath: "",
      transactionReference: "123456789012",
      profileConfirmed: confirmed,
    });
    if (!parsed.success) {
      setError(
        confirmed
          ? parsed.error.issues[0].message
          : "Please confirm that your profile details are correct."
      );
      return false;
    }
    if (activeMembers.some((m) => m.email.toLowerCase() === user?.email.toLowerCase())) {
      setError("You are already included as leader. Add only your teammates.");
      return false;
    }
    setError("");
    return true;
  };

  const handleContinueToPayment = async () => {
    if (preflightBusy || !validateDetails()) return;
    setPreflightBusy(true);
    try {
      const checkEmails = Array.from(
        new Set(
          [
            user?.email,
            isBges ? iglEmail : "",
            ...activeMembers.map((m) => m.email),
          ]
            .map((e) => (e || "").trim().toLowerCase())
            .filter(Boolean)
        )
      );
      const r = await fetch("/api/registrations/preflight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, emails: checkEmails }),
      });
      if (!r.ok) {
        const d = await r.json().catch(() => null);
        if (r.status === 409 && d?.error) {
          setError(d.error);
          return;
        }
      }
      setError("");
      setStep(2);
      setPaid(false);
    } catch {
      // Fall back cleanly if preflight is offline; server submit still enforces rules atomically.
      setStep(2);
      setPaid(false);
    } finally {
      setPreflightBusy(false);
    }
  };

  const submit = async () => {
    if (busy || uploading) return;
    const trimmedRef = reference.trim();
    if (!receipt || !/^[0-9]{12}$/.test(trimmedRef)) {
      setError("Upload your screenshot and enter the exact 12-digit UPI UTR.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          teamName,
          members: activeMembers,
          ...(isBges
            ? {
                bgesDetails: {
                  iglName,
                  iglContact,
                  iglEmail,
                  iglGameId,
                },
              }
            : {}),
          receiptPath: receipt,
          transactionReference: trimmedRef,
          profileConfirmed: confirmed,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      clearRegistrationDraft(user?.id, eventId);
      await refreshMyRegistrations();
      setDone(true);
      onSuccess?.();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Couldn't submit. Please try again without paying again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <FlowDialog
      immersive
      title={done ? "Registration Submitted" : event.title}
      onClose={() => {
        if (!busy && !uploading) onClose();
      }}
    >
      {done ? (
        <div className="rounded-3xl border border-amber-300/25 bg-amber-300/[0.05] p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/35 bg-amber-300/15 text-amber-300">
            <Clock3 size={30} />
          </div>
          <h3 className="font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
            We are verifying your payment.
          </h3>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-300">
            Your <strong className="text-white">{event.title}</strong> entry has been submitted.
            Your day pass and ticket code will unlock inside{" "}
            <strong className="text-cyan-200">My Account</strong> once the organising team verifies your payment and college ID.
          </p>
          <button type="button" className={flowButton} onClick={onClose}>
            Done
          </button>
        </div>
      ) : !user ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 text-center space-y-5">
          <p className="text-sm leading-relaxed text-slate-300">
            Sign in once to reuse your verified college profile across all ENIGMA 2.0 events.
          </p>
          <button
            type="button"
            className={flowButton}
            onClick={() => {
              sessionStorage.setItem("enigma-registration-event", eventId);
              onClose();
              onOpenAuth?.();
            }}
          >
            <span>Sign in to continue</span>
            <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 3-Step Segmented Stepper */}
          <ol aria-label="Registration steps" className="eg-registration-steps">
            {["Your entry", "Payment", "Confirm"].map((label, i) => (
              <li
                key={label}
                aria-current={step === i + 1 ? "step" : undefined}
                data-active={step === i + 1}
                data-complete={step > i + 1}
              >
                <span>{step > i + 1 ? <CheckCircle2 size={16} /> : `0${i + 1}`}</span>
                <div>
                  <small>STEP {i + 1}</small>
                  <strong>{label}</strong>
                </div>
              </li>
            ))}
          </ol>

          <div
            key={step}
            ref={stageRef}
            tabIndex={-1}
            aria-label={`Registration step ${step}`}
            className="eg-registration-stage outline-none"
          >
            {step === 1 && (
              <>
                {/* Sleek Interactive Event Selector */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                    Choose your event
                  </label>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {COMPETITIONS.map((item) => {
                      const active = item.id === eventId;
                      const itemConflict = registrationConflict(item.id, myRegistrations);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectCompetition(item.id)}
                          className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                            active
                              ? "border-cyan-300/60 bg-cyan-300/10 shadow-[0_0_24px_rgba(34,211,238,0.14)]"
                              : itemConflict
                                ? "border-amber-400/20 bg-amber-400/[0.03] opacity-75 hover:opacity-100"
                                : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]"
                          }`}
                        >
                          <div>
                            <p
                              className={`text-sm font-semibold ${
                                active ? "text-white" : "text-slate-200"
                              }`}
                            >
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] font-mono text-slate-400">
                              {item.min === 1 && item.max === 1
                                ? "Solo"
                                : item.min > 1
                                  ? `Team · ${item.min}–${item.max} members`
                                  : `Solo or Team · 1–${item.max}`}{" "}
                              · ₹{entryFee(item.id)}
                              {itemConflict ? ` · ${itemConflict.kind === "overlap" ? "Overlaps" : "3 max"}` : ""}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? "border-cyan-300 bg-cyan-300 text-slate-950"
                                : "border-white/20"
                            }`}
                          >
                            {active && <Check size={12} strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {existing && existing.status !== "rejected" && existing.status !== "archived" ? (
                  <p className="rounded-2xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
                    This event is already submitted. Check <strong>My Account</strong> for its latest status.
                  </p>
                ) : conflict ? (
                  <p role="alert" className="rounded-2xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
                    {conflict.message}
                  </p>
                ) : (
                  <>
                    {existing?.status === "rejected" && (
                      <p className="rounded-2xl border border-rose-300/30 bg-rose-300/10 p-4 text-sm text-rose-100">
                        <strong>Correction requested:</strong> {existing.review_note}. Your
                        previous details are pre-filled below — update what&apos;s needed and resubmit.
                      </p>
                    )}
                    {existing?.status === "archived" && (
                      <p className="rounded-2xl border border-cyan-300/30 bg-cyan-300/10 p-4 text-sm text-cyan-100">
                        Your previous entry was cancelled
                        {existing.review_note ? ` (${existing.review_note})` : ""}. Your team
                        details are pre-filled below so you can re-register cleanly.
                      </p>
                    )}

                    {/* Structured Verified Profile Card */}
                    <section className="rounded-2xl border border-white/10 bg-[#0b1526]/90 p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                          <ShieldCheck size={17} className="text-cyan-300" />
                          <span>Leader Profile</span>
                        </h3>
                        <button
                          type="button"
                          onClick={completeProfile}
                          className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-300/20 transition-colors cursor-pointer"
                        >
                          Edit profile
                        </button>
                      </div>

                      <dl className="grid grid-cols-1 gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="text-slate-500">Full Name</dt>
                          <dd className="mt-0.5 font-medium text-white">{user.name}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Verified Email</dt>
                          <dd className="mt-0.5 truncate font-medium text-slate-200">
                            {user.email}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Phone</dt>
                          <dd className="mt-0.5 font-mono text-slate-200">
                            {user.phone || "Missing"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">College &amp; Course</dt>
                          <dd className="mt-0.5 text-slate-200">
                            {user.college || "Missing"} · {user.course || "Missing"}
                          </dd>
                        </div>
                      </dl>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400">College ID Card</span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${
                            user.hasIdCard
                              ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                              : "border border-amber-400/30 bg-amber-400/10 text-amber-200"
                          }`}
                        >
                          {user.hasIdCard ? "Uploaded & Attached" : "Required before continuing"}
                        </span>
                      </div>

                      {!ready && (
                        <div
                          role="alert"
                          className="rounded-2xl border border-cyan-300/45 bg-cyan-300/10 p-4 space-y-3"
                        >
                          <div>
                            <h4 className="text-sm font-semibold text-white">
                              Complete your profile to register
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-slate-300">
                              Add your phone, college, course, and college ID once so all event forms auto-fill.
                            </p>
                          </div>
                          <button
                            type="button"
                            className={flowButton + " w-full"}
                            onClick={completeProfile}
                          >
                            <span>Complete my profile</span>
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      )}

                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs text-slate-200 hover:border-white/25 transition-colors">
                        <input
                          type="checkbox"
                          checked={confirmed}
                          onChange={(e) => setConfirmed(e.target.checked)}
                        />
                        <span>I checked my profile details and confirm they are accurate.</span>
                      </label>
                    </section>

                    {/* BGES Squad Form OR Standard Team & Teammates */}
                    {isBges ? (
                      <div className="rounded-2xl border border-white/10 bg-[#0b1526]/90 p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-sm font-semibold text-white">
                            <Users size={16} className="text-cyan-300" />
                            <span>Squad &amp; IGL Details</span>
                          </div>
                          <span className="text-xs font-mono text-slate-400">
                            {activeMembers.length + 1} / {event.max} players
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-slate-400">
                          Fields marked <span className="text-amber-300">*</span> are compulsory. Add Player 2, 3, and 4 with their email IDs so we can email everyone their confirmation and personal QR pass.
                        </p>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <label className="block text-xs text-slate-300">
                            <span>
                              Team Name <span className="text-amber-300">*</span>
                            </span>
                            <input
                              className={flowField + " mt-1.5"}
                              placeholder="e.g. Team Phantom"
                              value={teamName}
                              maxLength={80}
                              required
                              onChange={(e) => setTeamName(e.target.value)}
                            />
                          </label>

                          <label className="block text-xs text-slate-300">
                            <span>
                              IGL Name <span className="text-amber-300">*</span>
                            </span>
                            <input
                              className={flowField + " mt-1.5"}
                              placeholder="In-Game Leader full name"
                              value={iglName}
                              maxLength={160}
                              required
                              onChange={(e) => setIglNameInput(e.target.value)}
                            />
                          </label>

                          <label className="block text-xs text-slate-300">
                            <span>
                              IGL Contact <span className="text-amber-300">*</span>
                            </span>
                            <div className="mt-1.5">
                              <PhoneInput
                                value={iglContact}
                                onChange={(nextPhone) => setIglContactInput(nextPhone)}
                              />
                            </div>
                          </label>

                          <label className="block text-xs text-slate-300">
                            <span>
                              IGL Email <span className="text-amber-300">*</span>
                            </span>
                            <input
                              type="email"
                              className={flowField + " mt-1.5"}
                              placeholder="IGL email for gate pass"
                              value={iglEmail}
                              maxLength={254}
                              required
                              onChange={(e) => setIglEmailInput(e.target.value)}
                            />
                          </label>

                          <label className="block text-xs text-slate-300 sm:col-span-2">
                            <span>
                              IGL Game ID <span className="text-amber-300">*</span>
                            </span>
                            <input
                              className={flowField + " mt-1.5 font-mono"}
                              placeholder="e.g. 5123456789"
                              value={iglGameId}
                              maxLength={40}
                              required
                              onChange={(e) => setIglGameId(e.target.value)}
                            />
                          </label>
                        </div>

                        <div className="border-t border-white/10 pt-4 space-y-3">
                          <div>
                            <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                              Optional Squad Members (Solo / Duo / Trio / Squad)
                            </span>
                            <p className="mt-1 text-[11px] text-slate-500">
                              Fill both Name and Email for each added teammate to shoot their QR pass email.
                            </p>
                          </div>
                          <div className="space-y-3">
                            {[
                              { label: "Player 2", name: player2Name, setName: setPlayer2Name, email: player2Email, setEmail: setPlayer2Email },
                              { label: "Player 3", name: player3Name, setName: setPlayer3Name, email: player3Email, setEmail: setPlayer3Email },
                              { label: "Player 4", name: player4Name, setName: setPlayer4Name, email: player4Email, setEmail: setPlayer4Email },
                            ].map((slot) => (
                              <div key={slot.label} className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/10 bg-[#070f1d] p-3 sm:grid-cols-2">
                                <label className="block text-xs text-slate-300">
                                  <span>{slot.label} Name</span>
                                  <input
                                    className={flowField + " mt-1"}
                                    placeholder="Optional"
                                    value={slot.name}
                                    maxLength={160}
                                    onChange={(e) => slot.setName(e.target.value)}
                                  />
                                </label>
                                <label className="block text-xs text-slate-300">
                                  <span>
                                    {slot.label} Email {slot.name.trim() && <span className="text-amber-300">*</span>}
                                  </span>
                                  <input
                                    type="email"
                                    className={flowField + " mt-1"}
                                    placeholder="Optional (required if playing)"
                                    value={slot.email}
                                    maxLength={254}
                                    onChange={(e) => slot.setEmail(e.target.value)}
                                  />
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      event.max > 1 && (
                        <div className="rounded-2xl border border-white/10 bg-[#0b1526]/90 p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-sm font-semibold text-white">
                              <Users size={16} className="text-cyan-300" />
                              <span>Team &amp; Teammates</span>
                            </div>
                            <span className="text-xs font-mono text-slate-400">
                              {members.length + 1} / {event.max} members
                            </span>
                          </div>

                          <p className="text-xs leading-relaxed text-slate-400">
                            {event.min > 1
                              ? `Team of ${event.min}–${event.max} members required (you are included as team leader).`
                              : `Enter solo or as a team of up to ${event.max} members (you are included as leader).`}
                          </p>

                          <label className="block text-xs text-slate-300">
                            <span>
                              Team Name {members.length === 0 && event.min === 1 && "(only if adding teammates)"}
                            </span>
                            <input
                              className={flowField + " mt-1.5"}
                              placeholder="e.g. Cipher Crew"
                              value={teamName}
                              maxLength={80}
                              onChange={(e) => setTeamName(e.target.value)}
                            />
                          </label>

                          {members.map((m, i) => (
                            <fieldset
                              key={i}
                              className="space-y-3 rounded-2xl border border-white/10 bg-[#070f1d] p-4"
                            >
                              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                                <span className="font-mono text-xs font-semibold text-cyan-200">
                                  Teammate {i + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setMembers(members.filter((_, j) => j !== i))}
                                  className="inline-flex items-center gap-1 rounded-full border border-rose-400/25 bg-rose-400/10 px-2.5 py-1 text-[11px] text-rose-200 hover:bg-rose-400/20 cursor-pointer"
                                >
                                  <Trash2 size={12} />
                                  <span>Remove</span>
                                </button>
                              </div>

                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {(["name", "email", "phone", "college"] as const).map((field) => (
                                  <label key={field} className="block text-xs capitalize text-slate-300">
                                    <span>{field}</span>
                                    {field === "phone" ? (
                                      <div className="mt-1">
                                        <PhoneInput
                                          value={m.phone}
                                          onChange={(nextPhone) =>
                                            setMembers(
                                              members.map((v, j) =>
                                                j === i ? { ...v, phone: nextPhone } : v
                                              )
                                            )
                                          }
                                        />
                                      </div>
                                    ) : (
                                      <input
                                        type={field === "email" ? "email" : "text"}
                                        className={flowField + " mt-1"}
                                        maxLength={
                                          field === "name"
                                            ? 160
                                            : field === "email"
                                              ? 254
                                              : 200
                                        }
                                        value={m[field]}
                                        onChange={(e) =>
                                          setMembers(
                                            members.map((v, j) =>
                                              j === i ? { ...v, [field]: e.target.value } : v
                                            )
                                          )
                                        }
                                      />
                                    )}
                                  </label>
                                ))}
                              </div>
                              <p className="text-[11px] text-slate-500">
                                Each teammate unlocks their own verified day pass upon payment approval.
                              </p>
                            </fieldset>
                          ))}

                          {members.length < event.max - 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setMembers([
                                  ...members,
                                  { name: "", email: "", phone: "", college: user.college },
                                ])
                              }
                              className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-300/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/20 transition-colors cursor-pointer"
                            >
                              <Plus size={14} />
                              <span>Add teammate</span>
                            </button>
                          )}
                        </div>
                      )
                    )}

                    {/* Checkout Summary Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0b1526] p-4 sm:p-5">
                      <div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Total Entry Fee
                        </span>
                        <div className="mt-0.5 flex items-baseline gap-2">
                          <strong className="font-[family-name:var(--font-orbitron)] text-2xl font-black text-white">
                            ₹{amount}
                          </strong>
                          {!isBges && (
                            <span className="text-xs text-slate-400">
                              {members.length
                                ? `for ${members.length + 1} members`
                                : "single registration"}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        className={flowButton}
                        disabled={
                          preflightBusy ||
                          !ready ||
                          !settings?.enabled ||
                          !settings.events.includes(eventId)
                        }
                        onClick={() => void handleContinueToPayment()}
                      >
                        <span>{preflightBusy ? "Checking eligibility…" : "Continue to payment"}</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>

                    {settings && (!settings.enabled || !settings.events.includes(eventId)) && (
                      <p className="text-xs font-medium text-amber-200">
                        Registration for this event is currently closed.
                      </p>
                    )}
                  </>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <h3 className="font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                    Complete Your UPI Payment
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400">
                    {isBges
                      ? `₹${amount} entry`
                      : members.length
                        ? `${members.length + 1} participants · ₹${amount} for your whole team`
                        : `Solo entry · ₹${amount}`}{" "}
                    · Save your payment screenshot and UTR number.
                  </p>
                </div>

                <div className="eg-payment-grid">
                  {(settings?.eventQrUrls?.[eventId] || settings?.qrUrl) && (
                    <div className="space-y-2 text-center">
                      <div className="eg-payment-qr">
                        <img
                          src={(settings?.eventQrUrls?.[eventId] || settings?.qrUrl) as string}
                          alt={`Official Enigma payment QR for ${event.title}`}
                          className="w-full"
                        />
                      </div>
                      <span className="block text-[11px] font-mono text-slate-400">
                        Scan with any UPI app
                      </span>
                    </div>
                  )}

                  <div className="eg-payment-details">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        Payee Name
                      </span>
                      <strong className="mt-1 block text-sm font-semibold text-white">
                        {settings?.payee}
                      </strong>
                    </div>

                    <div className="rounded-xl border border-cyan-300/20 bg-cyan-950/25 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Official UPI ID
                        </span>
                        {settings?.upiId && (
                          <button
                            type="button"
                            onClick={copyUpi}
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] text-white hover:bg-white/20 cursor-pointer"
                          >
                            {copiedUpi ? (
                              <>
                                <Check size={11} className="text-emerald-300" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <strong className="mt-1 block break-all font-mono text-sm text-cyan-200">
                        {settings?.upiId}
                      </strong>
                    </div>

                    {settings?.upiId && (
                      <a
                        className={flowButton}
                        href={`upi://pay?pa=${encodeURIComponent(
                          settings.upiId
                        )}&pn=${encodeURIComponent(settings.payee)}&am=${amount}&cu=INR&tn=${encodeURIComponent(
                          event.title
                        )}`}
                      >
                        <span>Pay ₹{amount} in UPI app</span>
                        <ArrowRight size={15} />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <span>Verify payee name before confirming transfer.</span>
                  <button
                    type="button"
                    className="text-cyan-200 underline underline-offset-4 hover:text-white cursor-pointer"
                    onClick={() => void loadSettings()}
                  >
                    Refresh QR
                  </button>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/15 bg-white/[0.03] p-4 text-sm text-slate-200 hover:border-cyan-300/40 transition-colors">
                  <input
                    type="checkbox"
                    checked={paid}
                    onChange={(e) => setPaid(e.target.checked)}
                  />
                  <span>I have completed the ₹{amount} payment and saved the screenshot.</span>
                </label>

                <button
                  type="button"
                  className={flowButton + " w-full"}
                  disabled={!paid}
                  onClick={() => setStep(3)}
                >
                  <span>Continue to upload receipt</span>
                  <ArrowRight size={15} />
                </button>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <h3 className="font-[family-name:var(--font-orbitron)] text-xl font-bold text-white">
                    Upload Payment Receipt &amp; UTR
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400">
                    {event.title} · ₹{amount}. Ensure the amount and UTR / reference number are clearly visible.
                  </p>
                </div>

                <DocumentUpload
                  kind="receipt"
                  label="Payment screenshot"
                  uploaded={Boolean(receipt)}
                  uploadedPath={receipt}
                  onBusyChange={setUploading}
                  onUploaded={setReceipt}
                />

                <label className="block text-xs text-slate-300">
                  <div className="flex items-center justify-between gap-2">
                    <span>UPI UTR / Transaction Reference (12 digits)</span>
                    <span className={`font-mono text-[11px] ${reference.length === 12 ? "text-emerald-300" : "text-slate-400"}`}>
                      {reference.length}/12 digits
                    </span>
                  </div>
                  <input
                    className={flowField + " mt-1.5 font-mono tracking-wider"}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{12}"
                    autoComplete="off"
                    minLength={12}
                    maxLength={12}
                    value={reference}
                    onChange={(e) => setReference(e.target.value.replace(/\D/g, "").slice(0, 12))}
                    placeholder="e.g. 432198765432"
                  />
                </label>

                <p className="text-xs text-slate-400">
                  By submitting, you confirm these payment details are accurate and agree to the{" "}
                  <a
                    className="text-cyan-200 underline underline-offset-4"
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    event terms
                  </a>{" "}
                  and{" "}
                  <a
                    className="text-cyan-200 underline underline-offset-4"
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    privacy policy
                  </a>
                  .
                </p>

                <button
                  type="button"
                  className={flowButton + " w-full"}
                  disabled={busy || uploading || !receipt || !/^[0-9]{12}$/.test(reference.trim())}
                  onClick={() => void submit()}
                >
                  <span>
                    {busy
                      ? "Submitting…"
                      : uploading
                        ? "Uploading screenshot…"
                        : "Submit registration"}
                  </span>
                  <CheckCircle2 size={16} />
                </button>
              </>
            )}
          </div>

          {!settings && (
            <button
              type="button"
              className="rounded-xl border border-cyan-300/30 px-4 py-3 text-xs font-medium text-cyan-200 cursor-pointer"
              onClick={() => void loadSettings()}
            >
              Reload payment instructions
            </button>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-3.5 text-sm text-rose-200"
            >
              {error}
            </p>
          )}

          {step > 1 && (
            <button
              type="button"
              className="text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
              disabled={busy || uploading}
              onClick={() => {
                setStep(step - 1);
                setError("");
              }}
            >
              ← Back to previous step
            </button>
          )}
        </div>
      )}
    </FlowDialog>
  );
}
