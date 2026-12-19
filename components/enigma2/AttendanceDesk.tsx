"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Flashlight,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { COMPETITIONS } from "@/lib/registration";
import { parsePassCode } from "@/lib/festival-pass";
import { cyberAudio } from "@/lib/audio";
import {
  download60dbCheckedInCsv,
  downloadZenvikCertificatesCsv,
  formatIst,
  type EnrichedAttendee,
} from "@/lib/terminal-exports";
import { flowField } from "./FlowDialog";

type Preview = {
  name: string;
  email: string;
  phone: string;
  checkedInAt: string | null;
  events: Array<{ id: string; title: string; team: string }>;
};

type DuplicateAudit = {
  uniqueApprovedEmails: number;
  totalPasses: number;
  missingPasses: number;
  duplicateEmails: string[];
};

type ScanHud = {
  tone: "success" | "warn" | "error";
  title: string;
  detail?: string;
};

type Detector = { detect(source: HTMLVideoElement): Promise<Array<{ rawValue: string }>> };

function toPreview(attendee: EnrichedAttendee): Preview {
  return {
    name: attendee.name,
    email: attendee.email,
    phone: attendee.phone,
    checkedInAt: attendee.checkedInAt,
    events: attendee.events.map((ev) => ({ id: ev.id, title: ev.title, team: ev.team })),
  };
}

export default function AttendanceDesk({
  onAttendanceUpdated,
}: {
  onAttendanceUpdated?: () => void;
}) {
  const [attendees, setAttendees] = useState<EnrichedAttendee[]>([]);
  const [audit, setAudit] = useState<DuplicateAudit | null>(null);
  const [filter, setFilter] = useState("");
  const [attendanceFilter, setAttendanceFilter] = useState("all");
  const [eventFilter, setEventFilter] = useState("");
  const [code, setCode] = useState("");
  const [person, setPerson] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [duplicateAlert, setDuplicateAlert] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [camera, setCamera] = useState(false);
  const [startingCamera, setStartingCamera] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [expressMode, setExpressMode] = useState(true);
  const [scanHud, setScanHud] = useState<ScanHud | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const passResultRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const lastFrame = useRef(0);
  const frameTickRef = useRef(0);
  const lastAnyScanRef = useRef(0);
  const recentScansRef = useRef<Map<string, number>>(new Map());
  const inFlightTokensRef = useRef<Set<string>>(new Set());
  const hudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expressRef = useRef(true);

  const passByToken = useMemo(() => {
    const map = new Map<string, EnrichedAttendee>();
    for (const attendee of attendees) {
      const token = parsePassCode(attendee.passCode);
      if (token) map.set(token, attendee);
    }
    return map;
  }, [attendees]);

  const passByTokenRef = useRef(passByToken);
  useEffect(() => {
    passByTokenRef.current = passByToken;
  }, [passByToken]);

  useEffect(() => {
    expressRef.current = expressMode;
  }, [expressMode]);

  const showHud = useCallback((hud: ScanHud) => {
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    setScanHud(hud);
    hudTimerRef.current = setTimeout(() => {
      setScanHud(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    };
  }, []);

  const refresh = useCallback(async (manual = false) => {
    if (manual) setSyncing(true);
    try {
      const response = await fetch("/api/organiser/check-in", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAttendees(data.attendees || []);
      setAudit(data.duplicateAudit || null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Attendance couldn't be loaded.");
    } finally {
      if (manual) setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => refresh(false));
  }, [refresh]);

  const stopCamera = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setTorchSupported(false);
    setTorchOn(false);
    setCamera(false);
    setStartingCamera(false);
    setScanHud(null);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const patchAttendeeCheckIn = useCallback(
    (email: string, checkedInAt: string | null) => {
      const normalizedEmail = email.trim().toLowerCase();
      setAttendees((prev) =>
        prev.map((a) =>
          a.email.trim().toLowerCase() === normalizedEmail ? { ...a, checkedInAt } : a
        )
      );
      setPerson((prev) =>
        prev && prev.email.trim().toLowerCase() === normalizedEmail
          ? { ...prev, checkedInAt }
          : prev
      );
    },
    []
  );

  const request = useCallback(
    async (
      action: "preview" | "checkin" | "reverse",
      value = code,
      options?: { fromCamera?: boolean }
    ) => {
      const trimmedCode = value.trim();
      if (!trimmedCode) return;
      const token = parsePassCode(trimmedCode);
      const localMatch = token ? passByTokenRef.current.get(token) : undefined;

      // Instant 0ms local preview when student is already loaded in the attendance roster
      if (action === "preview" && localMatch) {
        setError("");
        setNotice("");
        setCode(localMatch.passCode || trimmedCode);
        setPerson(toPreview(localMatch));
        if (localMatch.checkedInAt) {
          setDuplicateAlert(`Already checked in at ${formatIst(localMatch.checkedInAt)}.`);
          if (options?.fromCamera) {
            showHud({
              tone: "warn",
              title: "Already checked in",
              detail: `${localMatch.name} · ${formatIst(localMatch.checkedInAt)}`,
            });
          }
        } else {
          setDuplicateAlert("");
          if (options?.fromCamera) {
            showHud({
              tone: "success",
              title: "Pass ready to confirm",
              detail: localMatch.name,
            });
          }
        }
        if (!options?.fromCamera) {
          requestAnimationFrame(() => {
            passResultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        }
        return;
      }

      // Luma-instant optimistic check-in (<10ms UI response) backed by fast server commit
      if (action === "checkin" && localMatch && token) {
        if (localMatch.checkedInAt) {
          const msg = `Duplicate scan blocked — already checked in at ${formatIst(localMatch.checkedInAt)}.`;
          setCode(trimmedCode);
          setPerson(toPreview(localMatch));
          setError("");
          setNotice("");
          setDuplicateAlert(msg);
          showHud({
            tone: "warn",
            title: "Already checked in",
            detail: `${localMatch.name} · ${formatIst(localMatch.checkedInAt)}`,
          });
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate([120, 60, 120]);
          }
          return;
        }

        if (inFlightTokensRef.current.has(token)) return;
        inFlightTokensRef.current.add(token);

        const optimisticAt = new Date().toISOString();
        const optimisticPerson: Preview = { ...toPreview(localMatch), checkedInAt: optimisticAt };
        setCode(trimmedCode);
        setPerson(optimisticPerson);
        setError("");
        setDuplicateAlert("");
        setNotice(`Arrival confirmed for ${localMatch.name}.`);
        patchAttendeeCheckIn(localMatch.email, optimisticAt);
        showHud({
          tone: "success",
          title: `Checked in · ${localMatch.name}`,
          detail: "Ready for next pass",
        });
        cyberAudio.playClick();
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(50);
        }

        try {
          const response = await fetch("/api/organiser/check-in", {
            method: "POST",
            keepalive: true,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "checkin", code: trimmedCode, fast: true }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Check-in failed.");

          const confirmedAt: string | null = data.person?.checkedInAt ?? optimisticAt;
          patchAttendeeCheckIn(localMatch.email, confirmedAt);
          if (data.result === "already_checked_in") {
            setNotice("");
            setDuplicateAlert(
              `Duplicate scan blocked — already checked in at ${formatIst(confirmedAt)}.`
            );
            showHud({
              tone: "warn",
              title: "Already checked in",
              detail: `${localMatch.name} · ${formatIst(confirmedAt)}`,
            });
            if (typeof navigator !== "undefined" && navigator.vibrate) {
              navigator.vibrate([120, 60, 120]);
            }
          } else {
            onAttendanceUpdated?.();
          }
        } catch (cause) {
          patchAttendeeCheckIn(localMatch.email, null);
          setNotice("");
          const errMsg = cause instanceof Error ? cause.message : "The pass couldn't be checked.";
          setError(errMsg);
          showHud({ tone: "error", title: "Check-in failed", detail: errMsg });
        } finally {
          inFlightTokensRef.current.delete(token);
        }
        return;
      }

      // Fallback path (uncached newly-approved student, manual unknown code lookup, or reverse check-in)
      if (busy) return;
      if (token && inFlightTokensRef.current.has(token)) return;
      if (token) inFlightTokensRef.current.add(token);
      setBusy(true);
      setError("");
      setNotice("");
      setDuplicateAlert("");
      try {
        const response = await fetch("/api/organiser/check-in", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            code: trimmedCode,
            ...(action === "reverse" ? { reason, fast: Boolean(localMatch) } : {}),
            ...(action === "checkin" && localMatch ? { fast: true } : {}),
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);

        const resolvedPerson: Preview = {
          name: data.person.name,
          email: data.person.email,
          phone: data.person.phone || "",
          checkedInAt: data.person.checkedInAt,
          events: data.person.events || (localMatch ? toPreview(localMatch).events : []),
        };
        setCode(trimmedCode);
        setPerson(resolvedPerson);
        if (!options?.fromCamera) {
          requestAnimationFrame(() => {
            passResultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        }

        if (action === "checkin") {
          patchAttendeeCheckIn(resolvedPerson.email, resolvedPerson.checkedInAt);
          if (data.result === "already_checked_in") {
            setDuplicateAlert(
              `Duplicate scan blocked — already checked in at ${formatIst(resolvedPerson.checkedInAt)}.`
            );
            showHud({
              tone: "warn",
              title: "Already checked in",
              detail: `${resolvedPerson.name} · ${formatIst(resolvedPerson.checkedInAt)}`,
            });
            if (typeof navigator !== "undefined" && navigator.vibrate) {
              navigator.vibrate([120, 60, 120]);
            }
          } else {
            setNotice(`Arrival confirmed for ${resolvedPerson.name}.`);
            showHud({
              tone: "success",
              title: `Checked in · ${resolvedPerson.name}`,
              detail: "Ready for next pass",
            });
            cyberAudio.playClick();
            if (typeof navigator !== "undefined" && navigator.vibrate) {
              navigator.vibrate(50);
            }
            if (!localMatch) void refresh(false);
          }
          onAttendanceUpdated?.();
        } else if (action === "preview" && resolvedPerson.checkedInAt) {
          setDuplicateAlert(`Already checked in at ${formatIst(resolvedPerson.checkedInAt)}.`);
          showHud({
            tone: "warn",
            title: "Already checked in",
            detail: resolvedPerson.name,
          });
        } else if (action === "reverse") {
          patchAttendeeCheckIn(resolvedPerson.email, null);
          setNotice("Check-in reversed and logged.");
          setReason("");
          onAttendanceUpdated?.();
        }
      } catch (cause) {
        const errMsg = cause instanceof Error ? cause.message : "The pass couldn't be checked.";
        setError(errMsg);
        showHud({ tone: "error", title: "Scan error", detail: errMsg });
      } finally {
        if (token) inFlightTokensRef.current.delete(token);
        setBusy(false);
      }
    },
    [busy, code, onAttendanceUpdated, patchAttendeeCheckIn, reason, refresh, showHud]
  );

  const requestRef = useRef(request);
  useEffect(() => {
    requestRef.current = request;
  }, [request]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()?.[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const startCamera = async () => {
    if (startingCamera) return;
    stopCamera();
    setPerson(null);
    setNotice("");
    setError("");
    setDuplicateAlert("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is unavailable here. Tap any student below or enter their pass code.");
      return;
    }

    setStartingCamera(true);
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      const caps = track?.getCapabilities ? (track.getCapabilities() as { torch?: boolean }) : {};
      setTorchSupported(Boolean(caps?.torch));

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((t) => t.stop());
        setStartingCamera(false);
        return;
      }

      video.srcObject = stream;
      setCamera(true);
      setStartingCamera(false);
      await video.play();

      const NativeDetector = (
        window as Window & { BarcodeDetector?: new (options: { formats: string[] }) => Detector }
      ).BarcodeDetector;
      const detector = NativeDetector ? new NativeDetector({ formats: ["qr_code"] }) : null;

      if (!canvasRef.current) {
        canvasRef.current = document.createElement("canvas");
      }

      const loop = async (time: number) => {
        if (!streamRef.current) return;
        const intervalMs = detector ? 55 : 75;
        if (time - lastFrame.current > intervalMs && video.readyState >= 2) {
          lastFrame.current = time;
          frameTickRef.current += 1;
          try {
            let detectedValue: string | null = null;
            if (detector) {
              const matches = await detector.detect(video);
              if (matches.length && matches[0].rawValue) {
                detectedValue = matches[0].rawValue;
              }
            }
            if (!detectedValue && video.videoWidth > 0 && video.videoHeight > 0) {
              const canvas = canvasRef.current!;
              const vw = video.videoWidth;
              const vh = video.videoHeight;
              const useFullFrame = frameTickRef.current % 3 === 0;
              let sx = 0;
              let sy = 0;
              let sw = vw;
              let sh = vh;
              if (!useFullFrame) {
                const side = Math.floor(Math.min(vw, vh) * 0.72);
                sx = Math.floor((vw - side) / 2);
                sy = Math.floor((vh - side) / 2);
                sw = side;
                sh = side;
              }
              const targetMax = useFullFrame ? 520 : 400;
              const scale = Math.min(1, targetMax / Math.max(sw, sh));
              const w = Math.max(1, Math.floor(sw * scale));
              const h = Math.max(1, Math.floor(sh * scale));
              if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
              }
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
                const imgData = ctx.getImageData(0, 0, w, h);
                const decoded = jsQR(imgData.data, w, h, { inversionAttempts: "dontInvert" });
                if (decoded?.data) detectedValue = decoded.data;
              }
            }

            if (detectedValue) {
              const normalizedKey = parsePassCode(detectedValue) || detectedValue.trim().toLowerCase();
              const now = Date.now();
              const lastForCode = recentScansRef.current.get(normalizedKey) ?? 0;
              if (now - lastForCode > 2500 && now - lastAnyScanRef.current > 650) {
                recentScansRef.current.set(normalizedKey, now);
                lastAnyScanRef.current = now;
                void requestRef.current(
                  expressRef.current ? "checkin" : "preview",
                  detectedValue,
                  { fromCamera: true }
                );
              }
            }
          } catch {
            // Continue next frame silently; manual lookup always stays available.
          }
        }
        frameRef.current = requestAnimationFrame(loop);
      };
      frameRef.current = requestAnimationFrame(loop);
    } catch {
      setError("Camera permission was not granted. Tap any student below or enter the code manually.");
      stopCamera();
    }
  };

  const checkedInCount = attendees.filter((a) => Boolean(a.checkedInAt)).length;
  const arrivalRate = attendees.length ? Math.round((checkedInCount / attendees.length) * 100) : 0;

  const toTs = (val: string | null | undefined) => {
    if (!val) return 0;
    const ms = Date.parse(val);
    return Number.isFinite(ms) ? ms : 0;
  };

  const shown = attendees
    .filter((a) => {
      const matchesStatus =
        attendanceFilter === "all" ||
        (attendanceFilter === "arrived" ? Boolean(a.checkedInAt) : !a.checkedInAt);
      const matchesEvent =
        !eventFilter || a.events.some((ev) => ev.id === eventFilter);
      const needle = filter.toLowerCase();
      const matchesSearch =
        !needle ||
        `${a.name} ${a.email} ${a.phone} ${a.college} ${a.passCode}`
          .toLowerCase()
          .includes(needle);
      return matchesStatus && matchesEvent && matchesSearch;
    })
    .sort((a, b) => {
      const aTime =
        attendanceFilter === "arrived"
          ? toTs(a.checkedInAt)
          : Math.max(toTs(a.checkedInAt), toTs(a.approvedAt));
      const bTime =
        attendanceFilter === "arrived"
          ? toTs(b.checkedInAt)
          : Math.max(toTs(b.checkedInAt), toTs(b.approvedAt));
      return bTime - aTime || a.name.localeCompare(b.name);
    });

  return (
    <section className="min-w-0 w-full flex flex-col gap-5 sm:gap-6">
      <div className="order-2 lg:order-1 min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.22em] text-cyan-300">
            Gate Operations · 16 January 2027
          </p>
          <h2 className="mt-1.5 text-xl sm:text-2xl font-semibold text-white">Arrival Check-In &amp; Scanner</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Universal QR scanner (iPhone, Android &amp; laptops). One unique pass per verified email.
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <button
            type="button"
            disabled={syncing}
            onClick={() => void refresh(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={14} className={`shrink-0 ${syncing ? "animate-spin" : ""}`} />
            <span className="truncate">{syncing ? "Syncing…" : "Sync"}</span>
          </button>
          <button
            type="button"
            disabled={!checkedInCount}
            onClick={() => download60dbCheckedInCsv(attendees)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-cyan-300/10 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/20 disabled:opacity-40 cursor-pointer"
          >
            <Download size={14} className="shrink-0" />
            <span className="truncate">60db.ai ({checkedInCount})</span>
          </button>
          <button
            type="button"
            disabled={!checkedInCount}
            onClick={() => downloadZenvikCertificatesCsv(attendees, true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-violet-300/35 bg-violet-400/10 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-400/20 disabled:opacity-40 cursor-pointer"
          >
            <FileSpreadsheet size={14} className="shrink-0" />
            <span className="truncate">Zenvik ({checkedInCount})</span>
          </button>
        </div>
      </div>

      {/* Live Gate Stats & Pass Deduplication Audit */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5">
          <Users className="text-cyan-300" size={18} />
          <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums">{attendees.length}</p>
          <p className="text-xs text-slate-400">Unique approved passes</p>
        </div>
        <div className="rounded-2xl border border-emerald-300/25 bg-[#0b1322] p-4 sm:p-5">
          <CheckCircle2 className="text-emerald-300" size={18} />
          <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-emerald-200">
            {checkedInCount}{" "}
            <span className="text-sm font-normal text-slate-400">({arrivalRate}%)</span>
          </p>
          <p className="text-xs text-slate-400">Checked in at gate</p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5">
          <ShieldCheck className="text-cyan-300" size={18} />
          <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold tabular-nums">
            {audit ? audit.duplicateEmails.length : 0}
          </p>
          <p className="text-xs text-slate-400">
            Duplicate passes ({audit?.missingPasses ? `${audit.missingPasses} missing` : "100% synced"})
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <Zap size={18} className={expressMode ? "text-amber-300" : "text-slate-400"} />
            <input
              id="express-checkin-toggle"
              type="checkbox"
              checked={expressMode}
              onChange={(e) => setExpressMode(e.target.checked)}
              className="h-5 w-5 accent-amber-400 cursor-pointer"
            />
          </div>
          <label htmlFor="express-checkin-toggle" className="mt-2 cursor-pointer">
            <p className="text-sm font-semibold text-white">1-Tap Express Scan</p>
            <p className="text-[11px] text-slate-400">
              {expressMode ? "Auto-confirms on QR match" : "Previews pass before confirm"}
            </p>
          </label>
        </div>
      </div>
      </div>

      {/* Scanner + Verified Pass Panel (First on Mobile!) */}
      <div className="order-1 lg:order-2 grid grid-cols-1 gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <div className="min-w-0 space-y-4 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">Scan a pass</h3>
            {camera && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live scanner
              </span>
            )}
          </div>

          <div className={`relative overflow-hidden rounded-xl bg-black ${camera ? "block" : "hidden"}`}>
            <video
              ref={videoRef}
              muted
              playsInline
              className="aspect-[4/3] sm:aspect-video w-full object-cover"
            />
            {/* Crisp Aim Reticle */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-44 w-44">
                <span className="absolute top-0 left-0 h-5 w-5 rounded-tl-md border-t-2 border-l-2 border-cyan-300" />
                <span className="absolute top-0 right-0 h-5 w-5 rounded-tr-md border-t-2 border-r-2 border-cyan-300" />
                <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-cyan-300" />
                <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-cyan-300" />
              </div>
            </div>
            {/* Instant Viewfinder Scan HUD */}
            {scanHud && (
              <div
                className={`pointer-events-none absolute inset-x-3 bottom-3 rounded-xl border px-3.5 py-2.5 backdrop-blur-md shadow-lg ${
                  scanHud.tone === "success"
                    ? "border-emerald-300/60 bg-emerald-950/85 text-emerald-100"
                    : scanHud.tone === "warn"
                      ? "border-amber-300/60 bg-amber-950/85 text-amber-100"
                      : "border-rose-300/60 bg-rose-950/85 text-rose-100"
                }`}
              >
                <p className="text-xs font-bold truncate">{scanHud.title}</p>
                {scanHud.detail && <p className="text-[11px] opacity-90 truncate">{scanHud.detail}</p>}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {camera ? (
              <>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="flex flex-1 min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm cursor-pointer"
                >
                  <X size={16} />
                  Stop camera
                </button>
                {torchSupported && (
                  <button
                    type="button"
                    onClick={() => void toggleTorch()}
                    className={`flex min-h-[46px] items-center gap-2 rounded-xl border px-4 py-2.5 text-sm cursor-pointer ${
                      torchOn
                        ? "border-amber-300 bg-amber-300/20 text-amber-200"
                        : "border-white/20 text-slate-200"
                    }`}
                  >
                    <Flashlight size={16} />
                    <span>{torchOn ? "Light On" : "Torch"}</span>
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                disabled={startingCamera}
                onClick={() => void startCamera()}
                className="flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-60 cursor-pointer"
              >
                <Camera size={17} />
                {startingCamera ? "Opening camera…" : "Open camera scanner"}
              </button>
            )}
          </div>

          <div className="border-t border-white/10 pt-4">
            <label className="block text-sm text-slate-300">
              Code printed under the QR
              <input
                className={flowField + " mt-2 font-mono"}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setPerson(null);
                  setDuplicateAlert("");
                }}
                placeholder="ENG27:xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              />
            </label>
            <button
              type="button"
              disabled={busy || !code.trim()}
              onClick={() => void request("preview")}
              className="mt-3 w-full sm:w-auto min-h-[44px] rounded-xl border border-cyan-300/35 bg-cyan-300/10 px-4 py-2.5 text-sm font-medium text-cyan-200 hover:bg-cyan-300/20 disabled:opacity-40 cursor-pointer"
            >
              Look up pass
            </button>
          </div>
        </div>

        {/* Pass Result Card */}
        <div
          ref={passResultRef}
          className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5 scroll-mt-24"
        >
          {!person ? (
            <p className="py-16 text-center text-sm text-slate-400">
              Scan a QR pass, enter the code, or tap any student in the attendance list below.
            </p>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-widest text-cyan-200">Pass verified</p>
                {person.checkedInAt && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/35 px-3 py-1 text-xs font-medium text-emerald-200">
                    <CheckCircle2 size={13} />
                    Checked In
                  </span>
                )}
              </div>

              <h3 className="mt-2 text-2xl font-semibold text-white">{person.name}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400">
                <span>{person.email}</span>
                {person.phone && (
                  <a
                    href={`tel:${person.phone}`}
                    className="inline-flex items-center gap-1 text-cyan-200 hover:underline"
                  >
                    <Phone size={12} />
                    {person.phone}
                  </a>
                )}
              </p>

              <div className="mt-5 space-y-2">
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Approved events ({person.events.length})
                </p>
                {person.events.map((e, i) => (
                  <p
                    key={`${e.id}-${i}`}
                    className="rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-2.5 text-sm"
                  >
                    <strong className="text-white">{e.title}</strong>
                    {e.team && <span className="text-cyan-200"> · {e.team}</span>}
                  </p>
                ))}
              </div>

              {person.checkedInAt ? (
                <div className="mt-5 space-y-2.5">
                  <div className="rounded-xl border border-emerald-300/25 bg-emerald-300/10 p-4 text-sm text-emerald-200">
                    Checked in at {formatIst(person.checkedInAt)}
                  </div>
                  {!camera && (
                    <button
                      type="button"
                      onClick={() => void startCamera()}
                      className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-200 cursor-pointer lg:hidden"
                    >
                      <Camera size={17} />
                      Scan Next Pass
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void request("checkin")}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-300 px-4 py-3 font-semibold text-slate-950 hover:bg-emerald-200 disabled:opacity-50 cursor-pointer"
                  >
                    Confirm arrival
                  </button>
                </div>
              )}

              {person.checkedInAt && (
                <details className="mt-5 rounded-xl border border-white/10 p-4">
                  <summary className="cursor-pointer text-sm text-slate-300">
                    Correct an accidental check-in
                  </summary>
                  <label className="mt-4 block text-xs text-slate-400">
                    Reason for correction
                    <input
                      className={flowField + " mt-2"}
                      maxLength={500}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy || reason.trim().length < 5}
                    onClick={() => void request("reverse")}
                    className="mt-3 flex items-center gap-2 text-sm text-amber-200 disabled:opacity-40 cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    Reverse check-in
                  </button>
                </details>
              )}
            </div>
          )}
        </div>
      </div>

      {duplicateAlert && (
        <div
          role="alert"
          className="order-first lg:order-2 flex items-center gap-3 rounded-xl border border-amber-400/40 bg-amber-400/15 p-4 text-sm font-medium text-amber-100"
        >
          <AlertTriangle size={18} className="shrink-0 text-amber-300" />
          <span>{duplicateAlert}</span>
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="order-first lg:order-2 rounded-xl border border-rose-300/25 bg-rose-300/10 p-4 text-sm text-rose-200"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="order-first lg:order-2 rounded-xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm text-emerald-200"
        >
          {notice}
        </p>
      )}

      {/* Searchable, Tap-to-Preview Attendance Roster */}
      <div className="order-3 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold">Attendance list ({shown.length})</h3>
            <p className="text-xs text-slate-400">Tap any student to open their pass instantly.</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              aria-label="Filter attendance"
              className={flowField + " sm:w-40"}
              value={attendanceFilter}
              onChange={(e) => setAttendanceFilter(e.target.value)}
            >
              <option value="all">All students</option>
              <option value="arrived">Checked in</option>
              <option value="expected">Expected</option>
            </select>
            <select
              aria-label="Filter attendance by event"
              className={flowField + " sm:w-48"}
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
            >
              <option value="">All events</option>
              {COMPETITIONS.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
            <label className="relative">
              <Search size={15} className="absolute left-3 top-3.5 text-slate-500" />
              <input
                aria-label="Search attendees"
                className={flowField + " pl-9 sm:w-56"}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Name, email, phone..."
              />
            </label>
          </div>
        </div>

        <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
          {shown.map((a) => (
            <button
              type="button"
              key={a.email}
              onClick={() => {
                if (a.passCode) {
                  void request("preview", a.passCode);
                }
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-left text-sm hover:border-cyan-300/40 hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <strong className="block truncate text-white">{a.name}</strong>
                <span className="block truncate text-xs text-slate-400">
                  {a.email}
                  {a.college ? ` · ${a.college}` : ""}
                </span>
                {a.events.length > 0 && (
                  <span className="mt-1 block truncate text-[11px] text-cyan-200/80">
                    {a.events.map((e) => e.title).join(" · ")}
                  </span>
                )}
              </div>
              <div className="shrink-0 text-right">
                <span
                  className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                    a.checkedInAt
                      ? "bg-emerald-400/15 text-emerald-200 border border-emerald-400/30"
                      : "bg-amber-400/10 text-amber-200 border border-amber-400/25"
                  }`}
                >
                  {a.checkedInAt ? "Arrived" : "Expected"}
                </span>
                {a.checkedInAt && (
                  <span className="mt-1 block text-[10px] text-slate-400">
                    {formatIst(a.checkedInAt)}
                  </span>
                )}
              </div>
            </button>
          ))}
          {!shown.length && (
            <p className="py-6 text-center text-sm text-slate-400">No matching pass holders.</p>
          )}
        </div>
      </div>
    </section>
  );
}
