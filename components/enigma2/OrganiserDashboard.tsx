"use client";
import EnigmaBrand from "./EnigmaBrand";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  Download,
  FileSpreadsheet,
  Phone,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import {
  COMPETITIONS,
  statusLabel,
  type EventRegistration,
  type PaymentSettings,
} from "@/lib/registration";
import {
  download60dbCheckedInCsv,
  downloadEventSheetCsv,
  downloadRegistrationsCsv,
  downloadZenvikCertificatesCsv,
  formatIst,
  type EnrichedAttendee,
} from "@/lib/terminal-exports";
import { cyberAudio } from "@/lib/audio";
import { flowButton, flowField } from "./FlowDialog";
import DocumentUpload from "./DocumentUpload";
import AttendanceDesk from "./AttendanceDesk";

interface ActivityItem {
  actor_name: string;
  id: number;
  action: string;
  note: string;
  created_at: string;
  registration_id: string | null;
}

interface Student {
  id: string;
  email: string;
  emailVerified: boolean;
  lastSignIn: string | null;
  createdAt: string;
  profile: {
    first_name: string;
    last_name: string;
    phone: string;
    college: string;
    course: string;
    year?: string;
    created_at: string;
  } | null;
}

type DuplicateAudit = {
  uniqueApprovedEmails: number;
  totalPasses: number;
  missingPasses: number;
  duplicateEmails: string[];
};

const VALID_TABS = [
  "overview",
  "students",
  "events",
  "queue",
  "attendance",
  "exports",
  "settings",
  "activity",
];

async function action(body: unknown) {
  const response = await fetch("/api/organiser", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

export default function OrganiserDashboard() {
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [attendees, setAttendees] = useState<EnrichedAttendee[]>([]);
  const [passAudit, setPassAudit] = useState<DuplicateAudit | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("pending");
  const [eventFilter, setEventFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState(false);
  const [editTeam, setEditTeam] = useState("");
  const [image, setImage] = useState<{ url: string; label: string } | null>(null);
  const [tab, setTabState] = useState("overview");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [includePendingInSheets, setIncludePendingInSheets] = useState(false);

  const setTab = (value: string) => {
    setTabState(value);
    window.history.pushState(null, "", "#" + value);
    setNotice("");
  };

  useEffect(() => {
    const sync = () => {
      const value = window.location.hash.slice(1);
      setTabState(VALID_TABS.includes(value) ? value : "overview");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const selected = registrations.find((r) => r.id === selectedId);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const r = await fetch("/api/organiser", { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) {
        if (r.status === 401 || r.status === 403) setAllowed(false);
        throw new Error(d.error);
      }
      setAllowed(true);
      setRegistrations(d.registrations);
      setActivity(d.activity);
      setStudents(d.students || []);
      if (!silent) {
        setSettings(d.settings);
        setSettingsDirty(false);
      }
      setError("");

      try {
        const arrivalResponse = await fetch("/api/organiser/check-in", { cache: "no-store" });
        const arrivals = await arrivalResponse.json();
        if (arrivalResponse.ok) {
          setAttendees(arrivals.attendees || []);
          setPassAudit(arrivals.duplicateAudit || null);
        } else {
          setAttendees([]);
          setPassAudit(null);
        }
      } catch {
        setAttendees([]);
        setPassAudit(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load the dashboard.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => refresh());
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh(true);
    }, 30000);
    return () => clearInterval(timer);
  }, [refresh]);

  const work = async (task: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const choose = (id: string) => {
    setSelectedId(id);
    setNote("");
    setEditTeam(registrations.find((r) => r.id === id)?.team_name || "");
    setChecked(false);
    setImage(null);
    setNotice("");
  };

  const copyValue = async (key: string, val: string) => {
    cyberAudio.playClick();
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => {
      setChecked(false);
      setNote("");
      setImage(null);
    });
  }, [selected?.id, selected?.version]);

  // Flag duplicate UTRs / transaction references across active (non-archived, non-rejected) registrations
  const duplicateUtrSet = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of registrations) {
      if (r.status === "archived" || r.status === "rejected") continue;
      const ref = r.transaction_reference.trim().toUpperCase();
      if (ref) counts.set(ref, (counts.get(ref) || 0) + 1);
    }
    return new Set(
      Array.from(counts.entries())
        .filter(([, count]) => count > 1)
        .map(([ref]) => ref)
    );
  }, [registrations]);

  const filtered = registrations.filter(
    (r) =>
      (!filter || r.status === filter) &&
      (!eventFilter || r.event_id === eventFilter) &&
      `${r.participant.name} ${r.participant.email} ${r.team_name} ${r.transaction_reference}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const pendingCount = registrations.filter((r) => r.status === "pending").length;
  const approvedRegistrations = registrations.filter((r) => r.status === "approved");
  const checkedInCount = attendees.filter((a) => Boolean(a.checkedInAt)).length;
  const selectedIsDuplicateUtr = selected
    ? duplicateUtrSet.has(selected.transaction_reference.trim().toUpperCase())
    : false;

  const navTabs = [
    ["overview", "Dashboard", Activity, null],
    ["attendance", "Attendance", Users, checkedInCount ? `${checkedInCount}` : null],
    ["queue", "Payment reviews", CreditCard, pendingCount ? `${pendingCount}` : null],
    ["exports", "Exports & Sheets", FileSpreadsheet, null],
    ["events", "Events", CalendarDays, null],
    ["students", "Students", Users, `${students.length}`],
    ["settings", "Controls", Settings2, null],
    ["activity", "Activity log", Clock3, null],
  ] as const;

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_85%_0%,rgba(16,185,200,.12),transparent_40%),#080e18] px-3 py-6 text-slate-100 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <EnigmaBrand compact />
            <p className="mt-2.5 text-[11px] tracking-[0.2em] text-cyan-200">
              ORGANISER TERMINAL
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold">Techfest operations</h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Students, payments, fast gate check-in, and partner/event exports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-cyan-200 hover:bg-white/5 cursor-pointer"
              disabled={busy || settingsDirty}
              onClick={() => void refresh()}
            >
              <RefreshCw size={14} className={busy ? "animate-spin" : ""} />
              Refresh
            </button>
            <Link
              href="/"
              className="rounded-xl border border-white/15 px-4 py-2.5 text-xs sm:text-sm hover:bg-white/5"
            >
              Back to Enigma 2.0
            </Link>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="my-5 rounded-xl border border-rose-300/20 bg-rose-300/10 p-4 text-sm text-rose-200"
          >
            {error}
          </div>
        )}
        {notice && (
          <p role="status" className="my-5 rounded-xl bg-emerald-300/10 p-4 text-sm text-emerald-200">
            {notice}
          </p>
        )}

        {loading ? (
          <p className="py-12 text-slate-400">Loading organiser desk…</p>
        ) : !allowed ? (
          <section className="my-8 max-w-xl rounded-2xl border border-white/10 p-6">
            <ShieldCheck className="text-cyan-200" />
            <h2 className="mt-4 text-xl">Organiser access required</h2>
            <p className="mt-3 text-sm text-slate-400">
              Sign in with your organiser email to open the workspace.
            </p>
            <Link href="/" className={flowButton + " mt-5 mr-3"}>
              Sign in
            </Link>
            <button className={flowButton + " mt-5"} onClick={() => void refresh()}>
              Check access again
            </button>
          </section>
        ) : (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
            {/* Mobile Horizontal Scroll Tabs + Sticky Desktop Sidebar */}
            <nav
              aria-label="Organiser sections"
              className="flex gap-2 overflow-x-auto rounded-2xl border border-cyan-300/15 bg-[#0d1a29]/90 p-2.5 lg:sticky lg:top-6 lg:flex-col lg:overflow-visible"
            >
              {navTabs.map(([key, label, Icon, badge]) => (
                <button
                  key={key}
                  type="button"
                  aria-current={tab === key ? "page" : undefined}
                  onClick={() => setTab(key)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm transition cursor-pointer ${
                    tab === key
                      ? "bg-cyan-300 text-slate-950 font-semibold"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <Icon size={15} />
                    {label}
                  </span>
                  {badge !== null && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                        tab === key
                          ? "bg-slate-950/15 text-slate-950"
                          : key === "queue" && pendingCount > 0
                            ? "bg-amber-400/20 text-amber-200"
                            : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <div className="min-w-0 space-y-6">
              {tab === "overview" && (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[.25em] text-cyan-300">
                        Operations overview
                      </p>
                      <h2 className="mt-2 text-2xl sm:text-3xl font-semibold">
                        Your Techfest at a glance
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-400">
                        Live registrations, payment reviews, check-ins, and sponsor exports.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setTab("exports")}
                        className="rounded-xl border border-white/20 px-4 py-2.5 text-xs sm:text-sm text-slate-200 hover:bg-white/5 cursor-pointer"
                      >
                        Exports &amp; Sheets
                      </button>
                      <button type="button" onClick={() => setTab("attendance")} className={flowButton}>
                        Open attendance →
                      </button>
                    </div>
                  </div>

                  <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                    {[
                      {
                        label: "Accounts signed in",
                        value: students.filter((s) => !!s.lastSignIn).length,
                        icon: Users,
                      },
                      {
                        label: "Awaiting review",
                        value: pendingCount,
                        icon: Clock3,
                      },
                      {
                        label: "Confirmed entries",
                        value: approvedRegistrations.length,
                        icon: CheckCircle2,
                      },
                      {
                        label: "Corrections needed",
                        value: registrations.filter((r) => r.status === "rejected").length,
                        icon: XCircle,
                      },
                      {
                        label: "Verified payments",
                        value:
                          "₹" +
                          approvedRegistrations
                            .reduce((sum, r) => sum + r.amount, 0)
                            .toLocaleString("en-IN"),
                        icon: ShieldCheck,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-white/10 bg-white/[.035] p-4 sm:p-5"
                      >
                        <stat.icon size={19} className="text-cyan-200" />
                        <p className="mt-3 text-2xl sm:text-3xl font-semibold">{stat.value}</p>
                        <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
                      </div>
                    ))}
                  </section>

                  <section className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/[.035] p-5 sm:p-6">
                      <h2 className="text-xl font-semibold">What needs attention</h2>
                      <p className="mt-2 text-sm text-slate-400">
                        {pendingCount} payment screenshot{pendingCount === 1 ? "" : "s"} waiting for
                        review{duplicateUtrSet.size > 0 ? ` · ${duplicateUtrSet.size} duplicate UTR flag(s)` : ""}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFilter("pending");
                          setTab("queue");
                        }}
                        className="mt-5 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 cursor-pointer"
                      >
                        Open review queue
                      </button>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[.035] p-5 sm:p-6">
                      <h2 className="text-xl font-semibold">Registration status</h2>
                      <p className="mt-2 text-sm text-slate-400">
                        {settings?.enabled ? "Registrations are open" : "Registrations are closed"} ·{" "}
                        {settings?.events.length || 0} events active.
                      </p>
                      <button
                        type="button"
                        onClick={() => setTab("settings")}
                        className="mt-5 rounded-xl border border-white/20 px-5 py-3 text-sm cursor-pointer"
                      >
                        Review controls
                      </button>
                    </div>
                  </section>

                  <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/[.04] p-5 sm:p-6">
                    <div>
                      <h2 className="text-lg font-semibold">Gate arrivals &amp; pass integrity</h2>
                      <p className="mt-1.5 text-sm text-slate-300">
                        {checkedInCount} checked in · {Math.max(0, attendees.length - checkedInCount)}{" "}
                        expected · {attendees.length} unique passes (
                        {passAudit ? `${passAudit.duplicateEmails.length} duplicates` : "0 duplicates"})
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={!checkedInCount}
                        onClick={() => download60dbCheckedInCsv(attendees)}
                        className="rounded-xl border border-cyan-300/35 px-4 py-2.5 text-xs sm:text-sm text-cyan-200 disabled:opacity-40 cursor-pointer"
                      >
                        60db.ai CSV ({checkedInCount})
                      </button>
                      <button
                        type="button"
                        className="rounded-xl border border-emerald-300/30 px-4 py-2.5 text-xs sm:text-sm text-emerald-200 cursor-pointer"
                        onClick={() => setTab("attendance")}
                      >
                        Scan a pass →
                      </button>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-cyan-300/[.06] to-transparent p-5 sm:p-6">
                    <h2 className="text-lg font-semibold">Entries by event</h2>
                    <p className="mt-1 text-xs text-slate-400">Confirmed vs awaiting review</p>
                    <div className="mt-5 space-y-5">
                      {COMPETITIONS.map((event) => {
                        const approved = registrations.filter(
                          (r) => r.event_id === event.id && r.status === "approved"
                        ).length;
                        const pending = registrations.filter(
                          (r) => r.event_id === event.id && r.status === "pending"
                        ).length;
                        const max = Math.max(
                          1,
                          ...COMPETITIONS.map(
                            (e) =>
                              registrations.filter(
                                (r) =>
                                  r.event_id === e.id && ["approved", "pending"].includes(r.status)
                              ).length
                          )
                        );
                        return (
                          <div key={event.id}>
                            <div className="mb-2 flex justify-between text-sm">
                              <span>{event.title}</span>
                              <span className="text-slate-400">
                                {approved} confirmed · {pending} pending
                              </span>
                            </div>
                            <div
                              aria-hidden="true"
                              className="flex h-2.5 overflow-hidden rounded-full bg-white/5"
                            >
                              <div
                                className="bg-cyan-300"
                                style={{ width: `${(approved / max) * 100}%` }}
                              />
                              <div
                                className="bg-amber-300"
                                style={{ width: `${(pending / max) * 100}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}

              {tab === "exports" && (
                <section className="space-y-6">
                  <div>
                    <p className="text-xs uppercase tracking-[.25em] text-cyan-200">
                      Partner &amp; Event-Head Reports
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">Exports &amp; Day Sheets</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Excel-ready CSV exports with deduplicated participants, UTF-8 support, and instant sheets for Event Heads, 60db.ai, and Zenvik.
                    </p>
                  </div>

                  {/* Partner & Certification Exports */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <article className="rounded-2xl border border-cyan-300/25 bg-cyan-300/[.05] p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                            Partner Activation · 60db.ai
                          </span>
                          <h3 className="mt-1 text-lg font-semibold text-white">
                            Checked-In Students CSV
                          </h3>
                        </div>
                        <span className="rounded-full border border-cyan-300/35 bg-cyan-300/15 px-3 py-1 font-mono text-xs text-cyan-200">
                          {checkedInCount} unique
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-300">
                        Exports 1 unique row per checked-in student (First Name, Last Name, Email, Phone, College, Events Attended, Check-In IST) ready to send to{" "}
                        <strong>60db.ai</strong> for $22 Creator Plan credits.
                      </p>
                      <button
                        type="button"
                        disabled={!checkedInCount}
                        onClick={() => download60dbCheckedInCsv(attendees)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-40 cursor-pointer"
                      >
                        <Download size={16} />
                        <span>Download 60db.ai Checked-In CSV ({checkedInCount})</span>
                      </button>
                    </article>

                    <article className="rounded-2xl border border-violet-300/25 bg-violet-400/[.05] p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-mono uppercase tracking-wider text-violet-300">
                            Certification Sponsor · Zenvik
                          </span>
                          <h3 className="mt-1 text-lg font-semibold text-white">
                            Verified Certificate Roster
                          </h3>
                        </div>
                        <span className="rounded-full border border-violet-300/35 bg-violet-400/15 px-3 py-1 font-mono text-xs text-violet-200">
                          {checkedInCount} attended
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-300">
                        Formatted for <strong>Zenvik</strong> digital certificate generation (Recipient Name, Email, Competition Titles, Teams, College, Pass Code).
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={!checkedInCount}
                          onClick={() => downloadZenvikCertificatesCsv(attendees, true)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-violet-200 disabled:opacity-40 cursor-pointer"
                        >
                          <Download size={15} />
                          <span>Checked-In ({checkedInCount})</span>
                        </button>
                        <button
                          type="button"
                          disabled={!attendees.length}
                          onClick={() => downloadZenvikCertificatesCsv(attendees, false)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-violet-300/35 px-4 py-2.5 text-xs sm:text-sm font-semibold text-violet-200 hover:bg-violet-400/10 disabled:opacity-40 cursor-pointer"
                        >
                          <Download size={15} />
                          <span>All Approved ({attendees.length})</span>
                        </button>
                      </div>
                    </article>
                  </div>

                  {/* Event-Wise Excel Sheets for Event Heads */}
                  <div className="rounded-2xl border border-white/15 bg-white/[.03] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          Event-Wise Excel Sheets (For Event Heads)
                        </h3>
                        <p className="text-xs text-slate-400">
                          Each sheet expands teams into Leader + Teammates with Pass Code, Phone, UTR, Gate Arrival status, and a blank On-Day Remarks column.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={includePendingInSheets}
                            onChange={(e) => setIncludePendingInSheets(e.target.checked)}
                            className="h-4 w-4 accent-cyan-300"
                          />
                          <span>Include pending review</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            COMPETITIONS.forEach((ev) =>
                              downloadEventSheetCsv(
                                ev.id,
                                registrations,
                                attendees,
                                includePendingInSheets
                              )
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-300/10 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-300/20 cursor-pointer"
                        >
                          <FileSpreadsheet size={14} />
                          <span>Download All 4 Event Sheets</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {COMPETITIONS.map((ev) => {
                        const relevant = registrations.filter(
                          (r) =>
                            r.event_id === ev.id &&
                            (includePendingInSheets
                              ? ["approved", "pending"].includes(r.status)
                              : r.status === "approved")
                        );
                        const playerCount = relevant.reduce(
                          (sum, r) => sum + 1 + (r.members?.length || 0),
                          0
                        );
                        return (
                          <div
                            key={ev.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b1526]/80 p-4"
                          >
                            <div>
                              <h4 className="font-semibold text-white">{ev.title}</h4>
                              <p className="mt-0.5 text-xs text-slate-400">
                                {relevant.length} {relevant.length === 1 ? "entry" : "entries"} ·{" "}
                                {playerCount} participant{playerCount === 1 ? "" : "s"}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={!relevant.length}
                              onClick={() =>
                                downloadEventSheetCsv(
                                  ev.id,
                                  registrations,
                                  attendees,
                                  includePendingInSheets
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300/35 bg-cyan-300/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/20 disabled:opacity-40 cursor-pointer"
                            >
                              <Download size={14} />
                              <span>Excel CSV</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Master Exports & Integrity Checks */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/[.02] p-5 space-y-3">
                      <h3 className="font-semibold text-white">Master Registration Exports</h3>
                      <p className="text-xs text-slate-400">
                        Export full festival registration logs with optional expanded teammate rows.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => downloadRegistrationsCsv(registrations, true)}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/5 cursor-pointer"
                        >
                          <Download size={14} />
                          <span>Full Roster ({registrations.length} entries)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadRegistrationsCsv(registrations, false)}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 cursor-pointer"
                        >
                          <Download size={14} />
                          <span>Summary Only</span>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[.02] p-5 space-y-2.5">
                      <h3 className="flex items-center gap-2 font-semibold text-white">
                        <ShieldCheck size={17} className="text-emerald-300" />
                        Duplicate &amp; Integrity Status
                      </h3>
                      <p className="text-xs text-slate-300">
                        Unique approved emails: <strong>{passAudit?.uniqueApprovedEmails ?? attendees.length}</strong> · Issued passes: <strong>{passAudit?.totalPasses ?? attendees.length}</strong>
                      </p>
                      <p className="text-xs text-emerald-200">
                        {passAudit?.duplicateEmails.length
                          ? `⚠ ${passAudit.duplicateEmails.length} duplicate pass email(s) detected`
                          : "✓ Zero duplicate passes verified"}
                      </p>
                      <p
                        className={`text-xs ${
                          duplicateUtrSet.size ? "text-amber-300" : "text-emerald-200"
                        }`}
                      >
                        {duplicateUtrSet.size
                          ? `⚠ ${duplicateUtrSet.size} repeated UTR / reference code(s) flagged in payment queue`
                          : "✓ All active payment UTR references are unique"}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {tab === "students" && (
                <section>
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-semibold">Student directory ({students.length})</h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Verified sign-ins and saved student profiles.
                      </p>
                    </div>
                    <input
                      aria-label="Search students"
                      className={flowField + " max-w-sm"}
                      placeholder="Search name, email or college"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                    />
                  </div>
                  <div className="overflow-x-auto rounded-2xl border border-white/10">
                    <table className="w-full min-w-[760px] text-left text-sm">
                      <thead className="bg-white/5 text-xs uppercase tracking-wider text-cyan-200">
                        <tr>
                          {[
                            "Student",
                            "College & course",
                            "Phone",
                            "Account",
                            "Last sign-in",
                            "Entries",
                          ].map((h) => (
                            <th key={h} className="p-4">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {students
                          .filter((s) =>
                            `${s.profile?.first_name} ${s.profile?.last_name} ${s.email} ${s.profile?.college}`
                              .toLowerCase()
                              .includes(studentSearch.toLowerCase())
                          )
                          .map((s) => (
                            <tr
                              key={s.id}
                              className="border-t border-white/10 hover:bg-white/[.025]"
                            >
                              <td className="p-4">
                                <strong>
                                  {`${s.profile?.first_name || ""} ${s.profile?.last_name || ""}`.trim() ||
                                    "Profile incomplete"}
                                </strong>
                                <span className="block text-xs text-slate-400">{s.email}</span>
                              </td>
                              <td className="p-4">
                                {s.profile?.college || "—"}
                                <span className="block text-xs text-slate-400">
                                  {s.profile?.course || "Course not added"}
                                  {s.profile?.year ? ` · ${s.profile.year}` : ""}
                                </span>
                              </td>
                              <td className="p-4">
                                {s.profile?.phone ? (
                                  <a
                                    href={`tel:${s.profile.phone}`}
                                    className="text-cyan-200 hover:underline"
                                  >
                                    {s.profile.phone}
                                  </a>
                                ) : (
                                  "—"
                                )}
                              </td>
                              <td className="p-4">
                                {s.emailVerified ? "Email verified" : "Unverified"}
                              </td>
                              <td className="p-4">{s.lastSignIn ? formatIst(s.lastSignIn) : "Never"}</td>
                              <td className="p-4">
                                {
                                  registrations.filter(
                                    (r) =>
                                      r.participant.email.toLowerCase() === s.email.toLowerCase()
                                  ).length
                                }
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                    {students.length === 0 && (
                      <p className="p-6 text-slate-400">No student accounts yet.</p>
                    )}
                  </div>
                </section>
              )}

              {tab === "events" && (
                <section>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-semibold">Event performance</h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Live registration counts, headcounts, and instant Excel day sheets.
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {COMPETITIONS.map((event) => {
                      const entries = registrations.filter((r) => r.event_id === event.id);
                      const confirmedEntries = entries.filter((r) => r.status === "approved");
                      const pending = entries.filter((r) => r.status === "pending").length;
                      const confirmedPlayers = confirmedEntries.reduce(
                        (sum, r) => sum + 1 + (r.members?.length || 0),
                        0
                      );
                      const revenue = confirmedEntries.reduce((sum, r) => sum + r.amount, 0);

                      return (
                        <article
                          key={event.id}
                          className="rounded-2xl border border-white/10 bg-white/[.035] p-5 sm:p-6"
                        >
                          <p className="text-xs uppercase tracking-widest text-cyan-200">
                            {event.min === 1 && event.max === 1
                              ? "Solo"
                              : event.min > 1
                                ? `Team (${event.min}–${event.max})`
                                : `Solo / Team (1–${event.max})`}
                          </p>
                          <h3 className="mt-2 text-xl font-semibold">{event.title}</h3>
                          <div className="mt-4 grid grid-cols-4 gap-3 text-center sm:text-left">
                            <div>
                              <strong className="text-2xl sm:text-3xl">{entries.length}</strong>
                              <p className="text-[11px] text-slate-400">Entries</p>
                            </div>
                            <div>
                              <strong className="text-2xl sm:text-3xl text-emerald-300">
                                {confirmedEntries.length}
                              </strong>
                              <p className="text-[11px] text-slate-400">Confirmed</p>
                            </div>
                            <div>
                              <strong className="text-2xl sm:text-3xl text-cyan-200">
                                {confirmedPlayers}
                              </strong>
                              <p className="text-[11px] text-slate-400">Players</p>
                            </div>
                            <div>
                              <strong className="text-2xl sm:text-3xl text-amber-200">
                                {pending}
                              </strong>
                              <p className="text-[11px] text-slate-400">Pending</p>
                            </div>
                          </div>
                          <p className="mt-3 text-xs text-slate-400">
                            Confirmed revenue: <strong className="text-white">₹{revenue.toLocaleString("en-IN")}</strong>
                          </p>
                          <div className="mt-4 h-2 rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-cyan-300"
                              style={{
                                width: `${
                                  entries.length
                                    ? (confirmedEntries.length / entries.length) * 100
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEventFilter(event.id);
                                setFilter("");
                                setTab("queue");
                              }}
                              className="text-sm text-cyan-200 hover:underline cursor-pointer"
                            >
                              View registrations →
                            </button>
                            <button
                              type="button"
                              disabled={!confirmedEntries.length}
                              onClick={() =>
                                downloadEventSheetCsv(event.id, registrations, attendees, false)
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                            >
                              <Download size={13} />
                              <span>Event Sheet (.csv)</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {tab === "queue" && (
                <>
                  <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_180px_210px_auto]">
                    <label className="relative">
                      <span className="sr-only">Search entries</span>
                      <Search size={16} className="absolute left-3 top-4 text-slate-500" />
                      <input
                        className={flowField + " pl-10"}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Name, email, team or UTR"
                      />
                    </label>
                    <select
                      aria-label="Filter by status"
                      className={flowField}
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="">All statuses</option>
                      <option value="pending">Awaiting review</option>
                      <option value="approved">Confirmed</option>
                      <option value="rejected">Action needed</option>
                      <option value="archived">Cancelled</option>
                    </select>
                    <select
                      aria-label="Filter by event"
                      className={flowField}
                      value={eventFilter}
                      onChange={(e) => setEventFilter(e.target.value)}
                    >
                      <option value="">All events</option>
                      {COMPETITIONS.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => downloadRegistrationsCsv(filtered, true)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm hover:bg-white/5 cursor-pointer"
                    >
                      <Download size={16} />
                      Export ({filtered.length})
                    </button>
                  </div>

                  <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                    <section
                      aria-label="Registration queue"
                      className="max-h-[760px] space-y-2 overflow-y-auto pr-1"
                    >
                      {filtered.length === 0 && (
                        <p className="rounded-xl border border-white/10 p-6 text-sm text-slate-400">
                          No entries match these filters.
                        </p>
                      )}
                      {filtered.map((r) => {
                        const isDupUtr = duplicateUtrSet.has(
                          r.transaction_reference.trim().toUpperCase()
                        );
                        return (
                          <button
                            type="button"
                            key={r.id}
                            onClick={() => choose(r.id)}
                            className={`w-full rounded-xl border p-4 text-left cursor-pointer ${
                              selectedId === r.id
                                ? "border-cyan-300/60 bg-cyan-300/10"
                                : "border-white/10 bg-white/[0.02] hover:bg-white/5"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <strong>{r.participant.name}</strong>
                              <span className="text-sm text-cyan-200">₹{r.amount}</span>
                            </div>
                            <p className="mt-1 text-sm text-slate-300">
                              {r.event_title}
                              {r.team_name && " · " + r.team_name}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                              <span>
                                {statusLabel[r.status]} · {formatIst(r.created_at)}
                              </span>
                              {isDupUtr && (
                                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                                  Duplicate UTR
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </section>

                    <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-7">
                      {!selected ? (
                        <p className="py-16 text-center text-slate-400">
                          Choose an entry to review its payment and details.
                        </p>
                      ) : (
                        <div className="space-y-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-xs uppercase tracking-wider text-cyan-200">
                                {statusLabel[selected.status]}
                              </p>
                              <h2 className="mt-2 text-2xl font-semibold">
                                {selected.participant.name}
                              </h2>
                              <p className="mt-1 text-slate-400">
                                {selected.event_title} · ₹{selected.amount}
                              </p>
                            </div>
                            {selected.participant.phone && (
                              <a
                                href={`tel:${selected.participant.phone}`}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs text-cyan-200 hover:bg-white/5"
                              >
                                <Phone size={13} />
                                Call leader
                              </a>
                            )}
                          </div>

                          {selectedIsDuplicateUtr && (
                            <div
                              role="alert"
                              className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-400/15 p-3.5 text-xs text-amber-100"
                            >
                              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-300" />
                              <span>
                                Warning: UTR <strong>{selected.transaction_reference}</strong> appears
                                on multiple active registrations. Verify the bank receipt carefully
                                before approving.
                              </span>
                            </div>
                          )}

                          <dl className="grid gap-3 text-sm sm:grid-cols-2">
                            {Object.entries({
                              Email: selected.participant.email,
                              Phone: selected.participant.phone,
                              College: selected.participant.college,
                              Course: selected.participant.course,
                              "Team name": selected.team_name || "Solo",
                              Reference: selected.transaction_reference,
                            }).map(([label, value]) => (
                              <div key={label}>
                                <dt className="text-xs text-slate-500">{label}</dt>
                                <dd className="mt-1 flex items-center gap-2 break-all">
                                  <span>{value}</span>
                                  {(label === "Email" || label === "Reference") && value && (
                                    <button
                                      type="button"
                                      onClick={() => void copyValue(label, String(value))}
                                      className="rounded border border-white/15 p-1 text-slate-400 hover:text-white cursor-pointer"
                                      title={`Copy ${label}`}
                                    >
                                      {copiedKey === label ? (
                                        <Check size={11} className="text-emerald-300" />
                                      ) : (
                                        <Copy size={11} />
                                      )}
                                    </button>
                                  )}
                                </dd>
                              </div>
                            ))}
                          </dl>

                          {selected.members.length > 0 && (
                            <div className="rounded-xl border border-white/10 p-4">
                              <h3 className="text-sm text-cyan-200">
                                Teammates ({selected.members.length})
                              </h3>
                              {selected.members.map((m) => (
                                <p key={m.email} className="mt-3 text-sm">
                                  {m.name}
                                  <span className="block text-xs text-slate-400">
                                    {m.email}
                                    {m.phone ? ` · ${m.phone}` : ""} · {m.college}
                                  </span>
                                </p>
                              ))}
                            </div>
                          )}

                          <div className="flex flex-wrap gap-3">
                            {(["receipt", "id"] as const).map((kind) => (
                              <button
                                type="button"
                                key={kind}
                                className="rounded-xl border border-cyan-300/30 px-4 py-3 text-sm text-cyan-200 cursor-pointer"
                                disabled={busy}
                                onClick={() =>
                                  void work(async () => {
                                    const d = await action({
                                      action: "document",
                                      id: selected.id,
                                      kind,
                                    });
                                    setImage({
                                      url: d.url,
                                      label:
                                        kind === "id" ? "College ID card" : "Payment screenshot",
                                    });
                                  })
                                }
                              >
                                View {kind === "id" ? "college ID" : "payment screenshot"}
                              </button>
                            ))}
                          </div>

                          {image && (
                            <figure className="rounded-xl bg-white p-3">
                              <img
                                alt={image.label}
                                src={image.url}
                                className="max-h-[480px] w-full object-contain"
                              />
                              <figcaption className="mt-2 text-xs text-slate-600">
                                {image.label} · Link expires after 2 minutes; reopen if needed.
                              </figcaption>
                            </figure>
                          )}

                          {selected.status !== "archived" && (
                            <details className="rounded-xl border border-white/10 p-4">
                              <summary className="cursor-pointer text-sm text-cyan-200">
                                Manage registration
                              </summary>
                              <div className="mt-4 space-y-3">
                                <p className="text-xs text-slate-400">
                                  Changes are recorded. Archiving cancels the entry and any confirmed
                                  pass; it does not issue a refund.
                                </p>
                                {selected.members.length > 0 && (
                                  <label className="block text-sm">
                                    Team name
                                    <input
                                      className={flowField + " mt-2"}
                                      value={editTeam}
                                      maxLength={80}
                                      onChange={(e) => setEditTeam(e.target.value)}
                                    />
                                  </label>
                                )}
                                <label className="block text-sm">
                                  Reason for change
                                  <input
                                    className={flowField + " mt-2"}
                                    value={note}
                                    maxLength={1000}
                                    onChange={(e) => setNote(e.target.value)}
                                  />
                                </label>
                                <div className="flex flex-wrap gap-3">
                                  {selected.members.length > 0 && (
                                    <button
                                      type="button"
                                      className="rounded-xl border border-cyan-300/30 px-4 py-3 text-sm text-cyan-200 disabled:opacity-40 cursor-pointer"
                                      disabled={
                                        busy ||
                                        note.trim().length < 5 ||
                                        editTeam.trim().length < 2
                                      }
                                      onClick={() =>
                                        void work(async () => {
                                          await action({
                                            action: "manage",
                                            id: selected.id,
                                            version: selected.version,
                                            operation: "edit",
                                            teamName: editTeam,
                                            note,
                                          });
                                          await refresh(true);
                                          setNotice("Team name updated and recorded.");
                                        })
                                      }
                                    >
                                      Save team name
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="rounded-xl border border-rose-300/30 px-4 py-3 text-sm text-rose-200 disabled:opacity-40 cursor-pointer"
                                    disabled={busy || note.trim().length < 5}
                                    onClick={() => {
                                      if (
                                        window.confirm(
                                          "Cancel this registration? Any confirmed pass will be invalidated. No refund is issued automatically."
                                        )
                                      )
                                        void work(async () => {
                                          await action({
                                            action: "manage",
                                            id: selected.id,
                                            version: selected.version,
                                            operation: "archive",
                                            teamName: selected.team_name,
                                            note,
                                          });
                                          await refresh(true);
                                          setNotice("Registration cancelled and recorded.");
                                        });
                                    }}
                                  >
                                    Cancel registration
                                  </button>
                                </div>
                              </div>
                            </details>
                          )}

                          {selected.status === "pending" ? (
                            <div className="space-y-4 border-t border-white/10 pt-5">
                              <p className="text-sm text-amber-100">
                                Check the actual incoming payment in your UPI or bank app. A screenshot
                                alone is not proof that funds arrived.
                              </p>
                              <label className="flex gap-3 text-sm text-slate-300">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => setChecked(e.target.checked)}
                                />
                                I checked the received amount, reference, payee and college ID.
                              </label>
                              <label className="block text-sm text-slate-300">
                                Message to the student (required for corrections)
                                <textarea
                                  className={flowField + " mt-2"}
                                  rows={3}
                                  maxLength={1000}
                                  value={note}
                                  onChange={(e) => setNote(e.target.value)}
                                  placeholder="Explain exactly what needs to be corrected."
                                />
                              </label>
                              <div className="flex flex-wrap gap-3">
                                <button
                                  type="button"
                                  className={flowButton + " bg-emerald-300 hover:bg-emerald-200"}
                                  disabled={busy || !checked}
                                  onClick={() =>
                                    void work(async () => {
                                      await action({
                                        action: "review",
                                        id: selected.id,
                                        version: selected.version,
                                        decision: "approved",
                                        note,
                                      });
                                      await refresh(true);
                                      setNotice(
                                        "Payment approved. The student's confirmed pass is now available in their account."
                                      );
                                      setChecked(false);
                                    })
                                  }
                                >
                                  <CheckCircle2 size={17} />
                                  Approve payment
                                </button>
                                <button
                                  type="button"
                                  disabled={busy || note.trim().length < 5}
                                  className="rounded-xl border border-rose-300/30 px-4 py-3 text-sm text-rose-200 disabled:opacity-40 cursor-pointer"
                                  onClick={() =>
                                    void work(async () => {
                                      await action({
                                        action: "review",
                                        id: selected.id,
                                        version: selected.version,
                                        decision: "rejected",
                                        note,
                                      });
                                      await refresh(true);
                                      setNotice(
                                        "Correction requested. The student can read your message and resubmit."
                                      );
                                      setChecked(false);
                                    })
                                  }
                                >
                                  Request correction
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-white/10 p-4 text-sm text-slate-300">
                              <p>{selected.review_note || "Review completed."}</p>
                              {selected.ticket_code && (
                                <p className="mt-2 break-all font-mono text-xs text-emerald-200">
                                  {selected.ticket_code}
                                </p>
                              )}
                              <p className="mt-2 text-xs text-slate-500">
                                Last updated {formatIst(selected.updated_at)}. Decisions cannot be
                                overwritten here.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  </div>
                </>
              )}

              {tab === "attendance" && (
                <AttendanceDesk onAttendanceUpdated={() => void refresh(true)} />
              )}

              {tab === "settings" && settings && (
                <section className="max-w-2xl space-y-5 rounded-2xl border border-white/10 p-6">
                  <h2 className="flex items-center gap-2 text-xl">
                    <Settings2 size={20} className="text-cyan-200" />
                    Payment &amp; event controls
                  </h2>
                  <p className="text-sm text-slate-400">
                    Fees are fixed at ₹149 per entry (solo or team). Save the official payment details,
                    then open registrations.
                  </p>
                  {(["payee", "upiId"] as const).map((key) => (
                    <label key={key} className="block text-sm text-slate-300">
                      {key === "payee" ? "Payee name (as shown in the bank app)" : "UPI ID"}
                      <input
                        className={flowField + " mt-2"}
                        maxLength={key === "payee" ? 120 : 150}
                        value={settings[key]}
                        onChange={(e) => {
                          setSettings({ ...settings, [key]: e.target.value });
                          setSettingsDirty(true);
                        }}
                      />
                    </label>
                  ))}
                  {settings.qrUrl && (
                    <img
                      src={settings.qrUrl}
                      alt="Current payment QR"
                      className="max-w-[200px] rounded-xl bg-white p-3"
                    />
                  )}
                  <DocumentUpload
                    kind="qr"
                    label="Upload official payment QR"
                    onUploaded={(path) => {
                      setSettings({ ...settings, qrPath: path });
                      setSettingsDirty(true);
                    }}
                  />
                  <fieldset className="space-y-3">
                    <legend className="mb-3 text-sm text-slate-300">Events accepting entries</legend>
                    {COMPETITIONS.map((e) => (
                      <label key={e.id} className="flex gap-3 text-sm">
                        <input
                          type="checkbox"
                          checked={settings.events.includes(e.id)}
                          onChange={(v) => {
                            setSettings({
                              ...settings,
                              events: v.target.checked
                                ? [...settings.events, e.id]
                                : settings.events.filter((id) => id !== e.id),
                            });
                            setSettingsDirty(true);
                          }}
                        />
                        {e.title}
                      </label>
                    ))}
                  </fieldset>
                  <label className="flex gap-3 rounded-xl border border-cyan-300/20 bg-cyan-300/5 p-4 text-sm">
                    <input
                      type="checkbox"
                      checked={settings.enabled}
                      onChange={(e) => {
                        setSettings({ ...settings, enabled: e.target.checked });
                        setSettingsDirty(true);
                      }}
                    />
                    Open registrations and show payment instructions
                  </label>
                  <button
                    type="button"
                    className={flowButton}
                    disabled={busy || !settingsDirty}
                    onClick={() =>
                      void work(async () => {
                        await action({
                          action: "settings",
                          enabled: settings.enabled,
                          payee: settings.payee,
                          upiId: settings.upiId,
                          qrPath: settings.qrPath || "",
                          events: settings.events,
                        });
                        setNotice("Payment and event settings saved.");
                        await refresh();
                      })
                    }
                  >
                    Save settings
                  </button>
                </section>
              )}

              {tab === "activity" && (
                <section className="space-y-3">
                  <h2 className="mb-4 text-xl">Recent activity</h2>
                  {activity.length === 0 && <p className="text-slate-400">No activity yet.</p>}
                  {activity.map((item) => (
                    <article key={item.id} className="rounded-xl border border-white/10 p-4">
                      <p className="text-sm capitalize">{item.action.replaceAll("_", " ")}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatIst(item.created_at)} · {item.actor_name}
                        {item.registration_id && " · Entry " + item.registration_id.slice(0, 8)}
                      </p>
                      {item.note && <p className="mt-2 text-sm text-slate-300">{item.note}</p>}
                    </article>
                  ))}
                </section>
              )}
            </div>
          </div>
        )}

        <footer className="mt-12 border-t border-white/10 pt-5 text-xs text-slate-500">
          Private organiser workspace · Times shown in India Standard Time · Keep student records
          on authorised devices only.
        </footer>
      </div>
    </main>
  );
}
