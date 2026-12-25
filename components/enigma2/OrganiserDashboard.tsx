"use client";
import EnigmaBrand from "./EnigmaBrand";
import PhoneInput from "./PhoneInput";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  CreditCard,
  Download,
  Eye,
  FileSpreadsheet,
  Filter,
  Images,
  LayoutGrid,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  COMPETITIONS,
  entryFee,
  statusLabel,
  type EventRegistration,
  type PaymentSettings,
} from "@/lib/registration";
import {
  download60dbCheckedInCsv,
  downloadAllEventSheetsCombinedCsv,
  downloadDropoffLeadsCsv,
  downloadEventSheetCsv,
  downloadFinanceLedgerCsv,
  downloadRegistrationsCsv,
  downloadZenvikCertificatesCsv,
  formatIst,
  type EnrichedAttendee,
  type RoomCheckinRecord,
} from "@/lib/terminal-exports";
import {
  computeCollegeBreakdown,
  computeDailySeries,
  computeDuplicateUtrSet,
  computeEventAnalytics,
  computeTeammateClashMap,
  normalizeCollegeName,
} from "@/lib/terminal-analytics";
import { cyberAudio } from "@/lib/audio";
import { flowButton, flowField } from "./FlowDialog";
import DocumentUpload from "./DocumentUpload";
import AttendanceDesk from "./AttendanceDesk";
import {
  CollegeReachBars,
  EventComparisonBars,
  RadialProgressRing,
  RegistrationVelocityChart,
} from "./TerminalCharts";

interface ActivityItem {
  actor_name: string;
  id: number;
  action: string;
  note: string;
  details?: Record<string, unknown> | null;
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

interface OrganiserRegistration extends EventRegistration {
  reviewer_name?: string | null;
}

interface OrganiserRosterItem {
  email: string;
  accountCreated: boolean;
  emailVerified: boolean;
  inOrganisersTable: boolean;
  lastSignIn: string | null;
  displayName: string | null;
}

interface CurrentOrganiser {
  id: string;
  email: string;
  name: string;
}

interface MemberDraft {
  name: string;
  email: string;
  phone: string;
  college: string;
}

const QUICK_REJECTION_REASONS = [
  "UTR / transaction reference does not match the payment screenshot.",
  "Payment screenshot is blurry, cropped, or missing amount/UTR.",
  "College ID card photo is unclear, unreadable, or incomplete.",
  "Received UPI amount does not match the team size fee.",
] as const;

type DuplicateAudit = {
  uniqueApprovedEmails: number;
  totalPasses: number;
  missingPasses: number;
  duplicateEmails: string[];
};

const VALID_TABS = [
  "overview",
  "attendance",
  "queue",
  "exports",
  "events",
  "students",
  "settings",
  "activity",
];

const selectClass =
  "w-full min-h-[44px] rounded-xl border border-white/10 bg-[#0b1322] px-3.5 py-2.5 text-base sm:text-sm text-slate-100 outline-none transition focus:border-cyan-400/70";
const inputClass =
  "w-full min-h-[44px] rounded-xl border border-white/10 bg-[#0b1322] px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400/70";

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
  const router = useRouter();
  const [registrations, setRegistrations] = useState<OrganiserRegistration[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [attendees, setAttendees] = useState<EnrichedAttendee[]>([]);
  const [passAudit, setPassAudit] = useState<DuplicateAudit | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const settingsDirtyRef = useRef(false);
  const [currentOrganiser, setCurrentOrganiser] = useState<CurrentOrganiser | null>(null);
  const [organiserRoster, setOrganiserRoster] = useState<OrganiserRosterItem[]>([]);
  const [eventCheckins, setEventCheckins] = useState<RoomCheckinRecord[]>([]);
  const [roomCheckinPending, setRoomCheckinPending] = useState<Set<string>>(() => new Set());
  const roomCheckinPendingRef = useRef<Set<string>>(new Set());

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [authDenied, setAuthDenied] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // Navigation & Global Search
  const [tab, setTabState] = useState("overview");
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Queue Filters & Sorting
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("pending");
  const [eventFilter, setEventFilter] = useState("");
  const [collegeFilter, setCollegeFilter] = useState("");
  const [teamTypeFilter, setTeamTypeFilter] = useState("all");
  const [onlyFlaggedUtr, setOnlyFlaggedUtr] = useState(false);
  const [queueSort, setQueueSort] = useState<"newest" | "oldest" | "amount" | "name">("newest");

  // Selected Review State + Fast Review + Dual Document Viewer
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const prevSelectedIdRef = useRef<string | null>(null);
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState(false);
  const [editTeam, setEditTeam] = useState("");
  const [editMembers, setEditMembers] = useState<MemberDraft[]>([]);
  const [editIglName, setEditIglName] = useState("");
  const [editIglContact, setEditIglContact] = useState("");
  const [editIglEmail, setEditIglEmail] = useState("");
  const [editIglGameId, setEditIglGameId] = useState("");
  const [autoLoadDocs, setAutoLoadDocs] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docs, setDocs] = useState<{ receipt?: string; id?: string }>({});
  const [zoomDoc, setZoomDoc] = useState<{ url: string; label: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // CRM 360 & Room Roster Drawers
  const [inspectedStudentEmail, setInspectedStudentEmail] = useState<string | null>(null);
  const [roomEventId, setRoomEventId] = useState<string | null>(null);

  // Students Filters
  const [studentSearch, setStudentSearch] = useState("");
  const [studentStatusFilter, setStudentStatusFilter] = useState("all");
  const [studentCollegeFilter, setStudentCollegeFilter] = useState("");
  const [studentSort, setStudentSort] = useState<"signin" | "entries" | "name">("signin");

  // Activity Log Filters
  const [activitySearch, setActivitySearch] = useState("");
  const [activityActionFilter, setActivityActionFilter] = useState("");

  // Export options
  const [includePendingInSheets, setIncludePendingInSheets] = useState(false);

  const setTab = useCallback((value: string) => {
    setTabState(value);
    setMobileMoreOpen(false);
    setMobileInspectorOpen(false);
    window.history.pushState(null, "", "#" + value);
    setNotice("");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      const value = window.location.hash.slice(1);
      setTabState(VALID_TABS.includes(value) ? value : "overview");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // Keyboard shortcut Ctrl+K / / focuses global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const markSettingsDirty = useCallback((dirty: boolean) => {
    settingsDirtyRef.current = dirty;
    setSettingsDirty(dirty);
  }, []);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [r, arrivalResponse] = await Promise.all([
        fetch("/api/organiser", { cache: "no-store" }),
        fetch("/api/organiser/check-in", { cache: "no-store" }).catch(() => null),
      ]);
      const d = await r.json();
      if (!r.ok) {
        if (r.status === 401 || r.status === 403) {
          setAllowed(false);
          setAuthDenied(true);
        }
        throw new Error(d.error);
      }
      setAllowed(true);
      setAuthDenied(false);
      setRegistrations(d.registrations || []);
      setActivity(d.activity || []);
      setStudents(d.students || []);
      if (d.currentOrganiser) setCurrentOrganiser(d.currentOrganiser);
      if (Array.isArray(d.organiserRoster)) setOrganiserRoster(d.organiserRoster);
      if (Array.isArray(d.eventCheckins)) setEventCheckins(d.eventCheckins);
      if (!silent || !settingsDirtyRef.current) {
        setSettings(d.settings);
        markSettingsDirty(false);
      }
      setError("");
      setLastSyncedAt(new Date().toISOString());

      if (arrivalResponse) {
        try {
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
      } else {
        setAttendees([]);
        setPassAudit(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load the dashboard.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [markSettingsDirty]);

  useEffect(() => {
    void Promise.resolve().then(() => refresh());
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh(true);
    }, 90000);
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

  const selected = registrations.find((r) => r.id === selectedId);

  const loadDocsSilent = useCallback(async (regId: string) => {
    setDocsLoading(true);
    try {
      const [receiptRes, idRes] = await Promise.all([
        action({ action: "document", id: regId, kind: "receipt" }),
        action({ action: "document", id: regId, kind: "id" }),
      ]);
      if (selectedIdRef.current === regId) {
        setDocs({ receipt: receiptRes.url, id: idRes.url });
      }
    } catch {
      // Keep manual document buttons available on transient error
    } finally {
      if (selectedIdRef.current === regId) {
        setDocsLoading(false);
      }
    }
  }, []);

  const choose = useCallback(
    (id: string) => {
      const target = registrations.find((r) => r.id === id);
      selectedIdRef.current = id;
      prevSelectedIdRef.current = id;
      setSelectedId(id);
      const targetDetails = (target?.details || {}) as {
        iglName?: string;
        iglContact?: string;
        iglEmail?: string;
        iglGameId?: string;
      };
      setNote("");
      setEditTeam(target?.team_name || "");
      setEditIglName(targetDetails.iglName || target?.participant.name || "");
      setEditIglContact(targetDetails.iglContact || target?.participant.phone || "");
      setEditIglEmail(targetDetails.iglEmail || target?.participant.email || "");
      setEditIglGameId(targetDetails.iglGameId || "");
      setEditMembers(
        (target?.members || []).map((m) => ({
          name: m.name || "",
          email: m.email || "",
          phone: m.phone || "",
          college: m.college || "",
        }))
      );
      setChecked(false);
      setDocs({});
      setNotice("");
      setMobileInspectorOpen(true);
      if (autoLoadDocs) {
        void loadDocsSilent(id);
      }
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [registrations, autoLoadDocs, loadDocsSilent]
  );

  useEffect(() => {
    const nextId = selected?.id ?? null;
    if (prevSelectedIdRef.current === nextId) return;
    prevSelectedIdRef.current = nextId;
    selectedIdRef.current = nextId;
    void Promise.resolve().then(() => {
      const nextDetails = (selected?.details || {}) as {
        iglName?: string;
        iglContact?: string;
        iglEmail?: string;
        iglGameId?: string;
      };
      setChecked(false);
      setNote("");
      setDocs({});
      setEditTeam(selected?.team_name || "");
      setEditIglName(nextDetails.iglName || selected?.participant.name || "");
      setEditIglContact(nextDetails.iglContact || selected?.participant.phone || "");
      setEditIglEmail(nextDetails.iglEmail || selected?.participant.email || "");
      setEditIglGameId(nextDetails.iglGameId || "");
      setEditMembers(
        (selected?.members || []).map((m) => ({
          name: m.name || "",
          email: m.email || "",
          phone: m.phone || "",
          college: m.college || "",
        }))
      );
    });
  }, [selected]);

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

  // Analytics & Aggregations
  const duplicateUtrSet = useMemo(() => computeDuplicateUtrSet(registrations), [registrations]);
  const teammateClashMap = useMemo(() => computeTeammateClashMap(registrations), [registrations]);
  const courseByEmail = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of students) {
      if (s.profile?.course) {
        map.set(
          s.email.toLowerCase(),
          s.profile.year ? `${s.profile.course} (${s.profile.year})` : s.profile.course
        );
      }
    }
    return map;
  }, [students]);
  const roomCheckinSet = useMemo(() => {
    const set = new Set<string>();
    for (const row of eventCheckins) {
      set.add(`${row.event_id}::${row.email.trim().toLowerCase()}`);
    }
    return set;
  }, [eventCheckins]);
  const dailySeries = useMemo(() => computeDailySeries(registrations, 14), [registrations]);
  const collegeMetrics = useMemo(() => computeCollegeBreakdown(registrations, 7), [registrations]);
  const eventAnalytics = useMemo(
    () => computeEventAnalytics(registrations, attendees),
    [registrations, attendees]
  );

  const uniqueColleges = useMemo(() => {
    const set = new Set<string>();
    for (const r of registrations) {
      const c = normalizeCollegeName(r.participant?.college);
      if (c !== "Unspecified") set.add(c);
    }
    for (const s of students) {
      const c = normalizeCollegeName(s.profile?.college);
      if (c !== "Unspecified") set.add(c);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [registrations, students]);

  const statusCounts = useMemo(() => {
    const counts = { all: registrations.length, pending: 0, approved: 0, rejected: 0, archived: 0 };
    for (const r of registrations) {
      if (r.status in counts) counts[r.status as keyof typeof counts] += 1;
    }
    return counts;
  }, [registrations]);

  const approvedRevenue = useMemo(
    () => registrations.filter((r) => r.status === "approved").reduce((sum, r) => sum + r.amount, 0),
    [registrations]
  );
  const pendingRevenue = useMemo(
    () => registrations.filter((r) => r.status === "pending").reduce((sum, r) => sum + r.amount, 0),
    [registrations]
  );
  const totalConfirmedPlayers = useMemo(
    () =>
      registrations
        .filter((r) => r.status === "approved")
        .reduce((sum, r) => sum + 1 + (r.members?.length || 0), 0),
    [registrations]
  );
  const checkedInCount = attendees.filter((a) => Boolean(a.checkedInAt)).length;

  // Filtered & Sorted Payment Queue
  const filteredQueue = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const list = registrations.filter((r) => {
      if (filter && r.status !== filter) return false;
      if (eventFilter && r.event_id !== eventFilter) return false;
      if (collegeFilter && normalizeCollegeName(r.participant.college) !== collegeFilter)
        return false;
      if (teamTypeFilter === "solo" && r.members.length > 0) return false;
      if (teamTypeFilter === "team" && r.members.length === 0) return false;
      if (
        onlyFlaggedUtr &&
        !duplicateUtrSet.has(r.transaction_reference.trim().toUpperCase())
      )
        return false;
      if (needle) {
        const d = (r.details || {}) as { iglName?: string; iglContact?: string; iglEmail?: string; iglGameId?: string };
        const hay = `${r.participant.name} ${r.participant.email} ${r.participant.college} ${r.team_name} ${r.transaction_reference} ${d.iglName || ""} ${d.iglContact || ""} ${d.iglEmail || ""} ${d.iglGameId || ""} ${r.members.map((m) => `${m.name} ${m.email || ""}`).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (queueSort === "oldest") return a.created_at.localeCompare(b.created_at);
      if (queueSort === "amount") return b.amount - a.amount;
      if (queueSort === "name") return a.participant.name.localeCompare(b.participant.name);
      if (filter === "approved") {
        return (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at);
      }
      return b.created_at.localeCompare(a.created_at);
    });
  }, [
    registrations,
    filter,
    eventFilter,
    collegeFilter,
    teamTypeFilter,
    onlyFlaggedUtr,
    duplicateUtrSet,
    search,
    queueSort,
  ]);

  // Registered Emails Map for Student CRM
  const entryCountByEmail = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of registrations) {
      if (r.status === "archived") continue;
      const leaderEmail = r.participant.email?.toLowerCase();
      if (leaderEmail) map.set(leaderEmail, (map.get(leaderEmail) || 0) + 1);
      for (const m of r.members || []) {
        const mEmail = m.email?.toLowerCase();
        if (mEmail) map.set(mEmail, (map.get(mEmail) || 0) + 1);
      }
    }
    return map;
  }, [registrations]);

  const filteredStudents = useMemo(() => {
    const needle = studentSearch.trim().toLowerCase();
    const list = students.filter((s) => {
      const emailKey = s.email.toLowerCase();
      const entries = entryCountByEmail.get(emailKey) || 0;
      const hasProfile = Boolean(s.profile?.college && s.profile?.phone);

      if (studentStatusFilter === "registered" && entries === 0) return false;
      if (studentStatusFilter === "dropoff" && entries > 0) return false;
      if (studentStatusFilter === "incomplete" && hasProfile) return false;
      if (studentStatusFilter === "unverified" && s.emailVerified) return false;
      if (
        studentCollegeFilter &&
        normalizeCollegeName(s.profile?.college) !== studentCollegeFilter
      )
        return false;
      if (needle) {
        const hay = `${s.profile?.first_name || ""} ${s.profile?.last_name || ""} ${s.email} ${s.profile?.phone || ""} ${s.profile?.college || ""} ${s.profile?.course || ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (studentSort === "entries") {
        return (entryCountByEmail.get(b.email.toLowerCase()) || 0) -
          (entryCountByEmail.get(a.email.toLowerCase()) || 0);
      }
      if (studentSort === "name") {
        const nameA = `${a.profile?.first_name || ""} ${a.profile?.last_name || ""}`.trim() || a.email;
        const nameB = `${b.profile?.first_name || ""} ${b.profile?.last_name || ""}`.trim() || b.email;
        return nameA.localeCompare(nameB);
      }
      return (b.lastSignIn || b.createdAt).localeCompare(a.lastSignIn || a.createdAt);
    });
  }, [
    students,
    studentSearch,
    studentStatusFilter,
    studentCollegeFilter,
    studentSort,
    entryCountByEmail,
  ]);

  const dropoffCount = useMemo(
    () => students.filter((s) => (entryCountByEmail.get(s.email.toLowerCase()) || 0) === 0).length,
    [students, entryCountByEmail]
  );

  // Activity Log Filter
  const uniqueActions = useMemo(
    () => Array.from(new Set(activity.map((a) => a.action))).sort(),
    [activity]
  );
  const filteredActivity = useMemo(() => {
    const needle = activitySearch.trim().toLowerCase();
    return activity.filter((item) => {
      if (activityActionFilter && item.action !== activityActionFilter) return false;
      if (needle) {
        const hay = `${item.action} ${item.actor_name} ${item.note} ${item.registration_id || ""} ${JSON.stringify(item.details || {})}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [activity, activityActionFilter, activitySearch]);

  // Global Instant Command Results
  const globalMatches = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    const regMatches = registrations
      .filter((r) => {
        const d = (r.details || {}) as { iglName?: string; iglContact?: string; iglEmail?: string; iglGameId?: string };
        return `${r.participant.name} ${r.participant.email} ${r.participant.college} ${r.team_name} ${r.transaction_reference} ${r.ticket_code || ""} ${d.iglName || ""} ${d.iglContact || ""} ${d.iglEmail || ""} ${d.iglGameId || ""} ${r.members
          .map((m) => `${m.name} ${m.email || ""} ${m.college || ""}`)
          .join(" ")}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 6);
    const stuMatches = students
      .filter((s) =>
        `${s.profile?.first_name || ""} ${s.profile?.last_name || ""} ${s.email} ${s.profile?.phone || ""} ${s.profile?.college || ""} ${s.profile?.course || ""}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5);
    return { regMatches, stuMatches };
  }, [globalQuery, registrations, students]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const toggleRoomCheckin = async (eventId: string, email: string, currentlyPresent: boolean) => {
    const emailLower = email.trim().toLowerCase();
    const key = `${eventId}::${emailLower}`;
    if (roomCheckinPendingRef.current.has(key)) return;

    const nextPending = new Set(roomCheckinPendingRef.current);
    nextPending.add(key);
    roomCheckinPendingRef.current = nextPending;
    setRoomCheckinPending(nextPending);
    setError("");

    let previousRow: RoomCheckinRecord | undefined;
    const optimisticAt = new Date().toISOString();
    setEventCheckins((prev) => {
      previousRow = prev.find(
        (c) => c.event_id === eventId && c.email.toLowerCase() === emailLower
      );
      if (!currentlyPresent) {
        if (previousRow) return prev;
        return [
          ...prev,
          {
            event_id: eventId,
            email: emailLower,
            checked_in_at: optimisticAt,
            checked_in_by: currentOrganiser?.id || null,
          },
        ];
      }
      return prev.filter(
        (c) => !(c.event_id === eventId && c.email.toLowerCase() === emailLower)
      );
    });

    cyberAudio.playClick();
    setNotice(!currentlyPresent ? `Marked ${emailLower} present in room.` : `Removed ${emailLower} room check-in.`);

    try {
      await action({
        action: "eventCheckin",
        eventId,
        email: emailLower,
        present: !currentlyPresent,
      });
    } catch (e) {
      // Roll back only this row if server failed
      setEventCheckins((prev) => {
        const cleaned = prev.filter(
          (c) => !(c.event_id === eventId && c.email.toLowerCase() === emailLower)
        );
        return currentlyPresent && previousRow ? [...cleaned, previousRow] : cleaned;
      });
      setNotice("");
      setError(e instanceof Error ? e.message : "Room attendance couldn't be updated.");
    } finally {
      const done = new Set(roomCheckinPendingRef.current);
      done.delete(key);
      roomCheckinPendingRef.current = done;
      setRoomCheckinPending(done);
    }
  };

  const loadBothDocuments = async (regId: string) => {
    await work(async () => {
      const [receiptRes, idRes] = await Promise.all([
        action({ action: "document", id: regId, kind: "receipt" }),
        action({ action: "document", id: regId, kind: "id" }),
      ]);
      setDocs({ receipt: receiptRes.url, id: idRes.url });
    });
  };

  const navGroups = [
    {
      title: "Operations",
      items: [
        { key: "overview", label: "Overview", icon: BarChart3, badge: null },
        {
          key: "queue",
          label: "Payment Reviews",
          icon: CreditCard,
          badge: statusCounts.pending > 0 ? String(statusCounts.pending) : null,
          alertBadge: statusCounts.pending > 0,
        },
        {
          key: "attendance",
          label: "Gate Check-In",
          icon: QrCode,
          badge: checkedInCount > 0 ? String(checkedInCount) : null,
          alertBadge: false,
        },
      ],
    },
    {
      title: "Intelligence",
      items: [
        { key: "events", label: "Competitions", icon: CalendarDays, badge: "4", alertBadge: false },
        { key: "students", label: "Student CRM", icon: Users, badge: String(students.length), alertBadge: false },
        { key: "exports", label: "Exports & Sheets", icon: FileSpreadsheet, badge: null, alertBadge: false },
      ],
    },
    {
      title: "Governance",
      items: [
        { key: "settings", label: "UPI & Controls", icon: Settings2, badge: null, alertBadge: false },
        { key: "activity", label: "Audit Log", icon: Activity, badge: null, alertBadge: false },
      ],
    },
  ];

  const flatTabs = navGroups.flatMap((g) => g.items);
  const selectedQueueIdx = selected
    ? filteredQueue.findIndex((r) => r.id === selected.id)
    : -1;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#060a12] text-slate-100 selection:bg-cyan-400/25">
      {/* Sticky Enterprise Top Command Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#070b14]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 sm:gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-3 min-w-0">
            <EnigmaBrand compact />
            <div className="hidden sm:flex items-center gap-2 border-l border-white/10 pl-3.5">
              <span className="rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                Ops Console
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {lastSyncedAt ? `Synced ${formatIst(lastSyncedAt)}` : "Connecting…"}
              </span>
            </div>
          </div>

          {allowed && currentOrganiser && (
            <div className="order-4 flex w-full items-center justify-between gap-2 text-[11px] text-slate-400 sm:hidden border-t border-white/[0.06] pt-2">
              <span className="inline-flex items-center gap-1.5 text-emerald-200 truncate">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate">{currentOrganiser.name}</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] text-slate-400">
                {lastSyncedAt ? formatIst(lastSyncedAt) : "Syncing…"}
              </span>
            </div>
          )}

          {/* Global Command Search */}
          {allowed && (
            <div className="relative order-3 w-full sm:order-2 sm:w-72 md:w-96">
              <Search size={15} className="pointer-events-none absolute left-3 top-3 text-slate-500" />
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Quick find student, team or UTR"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search student, UTR, team or college…"
                className="w-full min-h-[42px] rounded-xl border border-white/10 bg-[#0b1322] py-2 pl-9 pr-9 text-base sm:text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
              />
              {globalQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setGlobalQuery("")}
                  className="absolute right-2.5 top-2.5 rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
              {globalMatches && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-80 overflow-y-auto rounded-2xl border border-cyan-300/25 bg-[#0a1220] p-2 shadow-2xl">
                  {!globalMatches.regMatches.length && !globalMatches.stuMatches.length && (
                    <p className="p-3 text-xs text-slate-400">No matching students or entries.</p>
                  )}
                  {globalMatches.regMatches.length > 0 && (
                    <div className="mb-1">
                      <p className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Registrations
                      </p>
                      {globalMatches.regMatches.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setFilter("");
                            setTab("queue");
                            choose(r.id);
                            setGlobalQuery("");
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs hover:bg-white/[0.06] cursor-pointer"
                        >
                          <span className="truncate">
                            <strong className="text-white">{r.participant.name}</strong> ·{" "}
                            <span className="text-slate-400">{r.event_title}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-cyan-300">
                            {statusLabel[r.status]}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {globalMatches.stuMatches.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Student Directory
                      </p>
                      {globalMatches.stuMatches.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setInspectedStudentEmail(s.email.toLowerCase());
                            setTab("students");
                            setGlobalQuery("");
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs hover:bg-white/[0.06] cursor-pointer"
                        >
                          <span className="truncate">
                            <strong className="text-white">
                              {`${s.profile?.first_name || ""} ${s.profile?.last_name || ""}`.trim() ||
                                s.email}
                            </strong>{" "}
                            · <span className="text-slate-400">{s.profile?.college || "No college"}</span>
                          </span>
                          <ChevronRight size={13} className="text-slate-500" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="order-2 flex items-center gap-2 sm:order-3">
            {allowed && currentOrganiser && (
              <span
                title={currentOrganiser.email}
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-200"
              >
                <UserCheck size={12} className="text-emerald-300" />
                <span className="max-w-[140px] truncate">{currentOrganiser.name}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={busy || settingsDirty}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b1322] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40 disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw size={13} className={busy ? "animate-spin text-cyan-300" : "text-cyan-300"} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="rounded-xl border border-white/10 bg-[#0b1322] px-3 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white"
            >
              ← Site
            </Link>
            {allowed && (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                title="Sign out of Organiser Terminal"
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/25 bg-rose-400/10 px-2.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-400/20 disabled:opacity-40 cursor-pointer"
              >
                <LogOut size={13} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-3.5 py-5 pb-28 sm:px-6 sm:py-6 lg:pb-8">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-400/25 bg-rose-400/10 p-3.5 text-xs sm:text-sm text-rose-200"
          >
            <AlertTriangle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3.5 text-xs sm:text-sm text-emerald-200"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice("")}
              className="text-emerald-200/70 hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 py-10 sm:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-[#0c1322]"
              />
            ))}
          </div>
        ) : !allowed ? (
          authDenied || !error ? (
            <section className="mx-auto my-12 max-w-lg rounded-3xl border border-white/10 bg-[#0c1322] p-7">
              <ShieldCheck size={28} className="text-cyan-300" />
              <h1 className="mt-4 text-2xl font-semibold">Organiser access required</h1>
              <p className="mt-2 text-sm text-slate-400">
                Sign in with an authorised ENIGMA 2.0 organiser account to access payment verification,
                student CRM, and gate check-in.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/" className={flowButton}>
                  Sign in
                </Link>
                <button
                  type="button"
                  className="rounded-full border border-white/15 px-5 py-3 text-xs font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
                  onClick={() => void refresh()}
                >
                  Check access again
                </button>
              </div>
            </section>
          ) : (
            <section className="mx-auto my-12 max-w-lg rounded-3xl border border-amber-400/25 bg-[#0c1322] p-7">
              <AlertTriangle size={28} className="text-amber-300" />
              <h1 className="mt-4 text-2xl font-semibold">Terminal temporarily unavailable</h1>
              <p className="mt-2 text-sm text-slate-400">
                Your organiser session is verified, but the data request failed ({error}). Try
                refreshing below.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  className={flowButton}
                  onClick={() => void refresh()}
                >
                  Retry loading
                </button>
                <Link
                  href="/"
                  className="rounded-full border border-white/15 px-5 py-3 text-xs font-semibold text-slate-200 hover:bg-white/5"
                >
                  ← Site
                </Link>
              </div>
            </section>
          )
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[232px_minmax(0,1fr)]">
            {/* Desktop Sticky Grouped Sidebar + Mobile Horizontal Strip */}
            <nav aria-label="Organiser sections" className="min-w-0 w-full lg:sticky lg:top-[76px]">
              {/* Mobile Tab Strip */}
              <div className="flex gap-1.5 overflow-x-auto snap-x pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden">
                {flatTabs.map((item) => {
                  const active = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        active
                          ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                          : "border-white/[0.08] bg-[#0c1322] text-slate-400"
                      }`}
                    >
                      <item.icon size={13} />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Desktop Rail */}
              <div className="hidden lg:block space-y-5 rounded-2xl border border-white/[0.08] bg-[#0a111f] p-3">
                {navGroups.map((group) => (
                  <div key={group.title} className="space-y-1">
                    <p className="px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      {group.title}
                    </p>
                    {group.items.map((item) => {
                      const active = tab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          aria-current={active ? "page" : undefined}
                          onClick={() => setTab(item.key)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition cursor-pointer ${
                            active
                              ? "border-l-2 border-cyan-400 bg-cyan-400/[0.1] text-white"
                              : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <item.icon
                              size={15}
                              className={active ? "text-cyan-300" : "text-slate-500"}
                            />
                            <span>{item.label}</span>
                          </span>
                          {item.badge && (
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                                item.alertBadge
                                  ? "bg-amber-400/20 text-amber-200"
                                  : active
                                    ? "bg-cyan-400/20 text-cyan-200"
                                    : "bg-white/[0.06] text-slate-400"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </nav>

            {/* MAIN WORKSPACE CANVAS */}
            <div className="min-w-0 space-y-6">
              {tab === "overview" && (
                <>
                  {/* Executive Hero Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                        Command Overview · ENIGMA 2.0
                      </p>
                      <h1 className="mt-1 text-xl font-semibold text-white sm:text-2xl">
                        Operations &amp; Telemetry
                      </h1>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setTab("exports")}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.08] cursor-pointer"
                      >
                        <FileSpreadsheet size={14} className="text-cyan-300" />
                        Exports &amp; Day Sheets
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab("attendance")}
                        className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
                      >
                        <QrCode size={14} />
                        Open Gate Scanner
                      </button>
                    </div>
                  </div>

                  {/* Top 5 KPI Metric Cards */}
                  <section className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-5">
                    {[
                      {
                        label: "Verified Revenue",
                        value: `₹${approvedRevenue.toLocaleString("en-IN")}`,
                        sub: pendingRevenue ? `+₹${pendingRevenue.toLocaleString("en-IN")} pending` : "All settled",
                        accent: "text-emerald-300",
                        icon: ShieldCheck,
                      },
                      {
                        label: "Confirmed Entries",
                        value: statusCounts.approved,
                        sub: `${totalConfirmedPlayers} total players`,
                        accent: "text-cyan-300",
                        icon: CheckCircle2,
                      },
                      {
                        label: "Pending Review",
                        value: statusCounts.pending,
                        sub: duplicateUtrSet.size ? `${duplicateUtrSet.size} dup UTR flag` : "Queue healthy",
                        accent: statusCounts.pending > 0 ? "text-amber-300" : "text-slate-400",
                        icon: Clock3,
                      },
                      {
                        label: "Gate Arrivals",
                        value: checkedInCount,
                        sub: `of ${attendees.length} unique passes`,
                        accent: "text-cyan-300",
                        icon: QrCode,
                      },
                      {
                        label: "Student Accounts",
                        value: students.length,
                        sub: `${dropoffCount} signed up · no entry`,
                        accent: "text-violet-300",
                        icon: Users,
                      },
                    ].map((stat, idx) => (
                      <div
                        key={stat.label}
                        className={`min-w-0 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-3.5 sm:p-5 ${
                          idx === 4 ? "col-span-2 lg:col-span-1" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[11px] font-medium text-slate-400">{stat.label}</span>
                          <stat.icon size={15} className={`${stat.accent} shrink-0`} />
                        </div>
                        <p className="mt-2 font-mono text-xl font-bold tabular-nums text-white sm:mt-2.5 sm:text-3xl break-words">
                          {stat.value}
                        </p>
                        <p className="mt-1 truncate text-[11px] text-slate-400">{stat.sub}</p>
                      </div>
                    ))}
                  </section>

                  {/* 3 Radial Efficiency Gauges */}
                  <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <RadialProgressRing
                      value={statusCounts.approved}
                      max={Math.max(1, statusCounts.approved + statusCounts.pending + statusCounts.rejected)}
                      label="Approval Rate"
                      sublabel={`${statusCounts.approved} approved · ${statusCounts.rejected} rejected`}
                      color="#22d3ee"
                    />
                    <RadialProgressRing
                      value={approvedRevenue}
                      max={Math.max(1, approvedRevenue + pendingRevenue)}
                      label="Fee Realization"
                      sublabel={`₹${approvedRevenue.toLocaleString("en-IN")} of ₹${(approvedRevenue + pendingRevenue).toLocaleString("en-IN")}`}
                      color="#34d399"
                    />
                    <RadialProgressRing
                      value={checkedInCount}
                      max={Math.max(1, attendees.length)}
                      label="Gate Turnout"
                      sublabel={`${checkedInCount} arrived · ${Math.max(0, attendees.length - checkedInCount)} expected`}
                      color="#a78bfa"
                    />
                  </section>

                  {/* Charts Grid: Daily Velocity + Top Colleges */}
                  <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5 lg:col-span-7">
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div>
                          <h2 className="text-sm font-semibold text-white">
                            Daily Registration &amp; Revenue Velocity
                          </h2>
                          <p className="text-xs text-slate-400">
                            Tap or hover bars to inspect daily confirmed submissions &amp; IST revenue
                          </p>
                        </div>
                      </div>
                      <RegistrationVelocityChart series={dailySeries} />
                    </div>

                    <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5 lg:col-span-5">
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div>
                          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                            <Building2 size={15} className="text-cyan-300" />
                            Top Participating Colleges
                          </h2>
                          <p className="text-xs text-slate-400">
                            Unique students across Leaders &amp; Teammates
                          </p>
                        </div>
                      </div>
                      <CollegeReachBars colleges={collegeMetrics} />
                    </div>
                  </section>

                  {/* Event Breakdown + Quick Actions */}
                  <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-5 lg:col-span-7">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h2 className="text-sm font-semibold text-white">
                            Competition Performance &amp; Revenue Share
                          </h2>
                          <p className="text-xs text-slate-400">
                            Confirmed entries, active headcounts, and track revenue
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTab("events")}
                          className="text-xs font-medium text-cyan-300 hover:underline cursor-pointer"
                        >
                          Details →
                        </button>
                      </div>
                      <EventComparisonBars metrics={eventAnalytics} />
                    </div>

                    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-5 lg:col-span-5">
                      <div className="space-y-3">
                        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                          <Sparkles size={15} className="text-amber-300" />
                          Fast Operational Actions
                        </h2>
                        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-xs">
                          <p className="text-slate-300">
                            Registration Portal:{" "}
                            <strong
                              className={settings?.enabled ? "text-emerald-300" : "text-amber-300"}
                            >
                              {settings?.enabled ? "OPEN" : "CLOSED"}
                            </strong>{" "}
                            · {settings?.events.length || 0}/4 tracks enabled
                          </p>
                          <p className="mt-1 text-slate-400">
                            Pass integrity:{" "}
                            <strong className="text-emerald-300">
                              {passAudit ? `${passAudit.duplicateEmails.length} duplicate passes` : "Verified"}
                            </strong>
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFilter("pending");
                            setTab("queue");
                          }}
                          className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
                        >
                          Review Pending ({statusCounts.pending})
                        </button>
                        <button
                          type="button"
                          disabled={!checkedInCount}
                          onClick={() => download60dbCheckedInCsv(attendees)}
                          className="rounded-xl border border-cyan-300/35 bg-cyan-300/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/20 disabled:opacity-40 cursor-pointer"
                        >
                          60db.ai CSV ({checkedInCount})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadAllEventSheetsCombinedCsv(
                              registrations,
                              attendees,
                              false,
                              { courseByEmail, roomCheckins: eventCheckins }
                            )
                          }
                          className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/5 cursor-pointer"
                        >
                          Combined Master Sheet
                        </button>
                        <button
                          type="button"
                          disabled={!dropoffCount}
                          onClick={() => downloadDropoffLeadsCsv(students, registrations)}
                          className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                        >
                          Lead Follow-ups ({dropoffCount})
                        </button>
                      </div>
                    </div>
                  </section>
                </>
              )}

              {tab === "queue" && (
                <section className="space-y-4">
                  {/* Segmented Status Tabs */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between min-w-0">
                    <div className="flex w-full sm:w-auto gap-1.5 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-2xl border border-white/[0.08] bg-[#0b1322] p-1.5 sm:flex-wrap">
                      {(
                        [
                          ["pending", "Awaiting Review", statusCounts.pending],
                          ["approved", "Confirmed", statusCounts.approved],
                          ["rejected", "Corrections", statusCounts.rejected],
                          ["archived", "Cancelled", statusCounts.archived],
                          ["", "All", statusCounts.all],
                        ] as const
                      ).map(([val, label, count]) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => {
                            setFilter(val);
                            setMobileInspectorOpen(false);
                          }}
                          className={`inline-flex shrink-0 min-h-[38px] items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                            filter === val
                              ? "bg-cyan-300 text-slate-950 font-semibold"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          <span>{label}</span>
                          <span className="font-mono text-[10px] opacity-80">{count}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAutoLoadDocs((v) => !v)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                          autoLoadDocs
                            ? "border-cyan-300/40 bg-cyan-300/15 text-cyan-200"
                            : "border-white/10 bg-[#0b1322] text-slate-400 hover:text-white"
                        }`}
                      >
                        <Images size={13} />
                        <span>Auto-load Proof: {autoLoadDocs ? "ON" : "OFF"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAutoAdvance((v) => !v)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                          autoAdvance
                            ? "border-emerald-300/40 bg-emerald-300/15 text-emerald-200"
                            : "border-white/10 bg-[#0b1322] text-slate-400 hover:text-white"
                        }`}
                      >
                        <Sparkles size={13} />
                        <span>Auto-next: {autoAdvance ? "ON" : "OFF"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadRegistrationsCsv(filteredQueue, true, courseByEmail)
                        }
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0b1322] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40 cursor-pointer"
                      >
                        <Download size={14} />
                        <span>Export Filtered ({filteredQueue.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Multi-Dimensional Power Filter Bar */}
                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.85fr_0.85fr]">
                    <label className="relative">
                      <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                      <input
                        className={inputClass + " pl-9"}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search leader, member, email, team or UTR"
                      />
                    </label>
                    <select
                      aria-label="Filter by event"
                      className={selectClass}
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
                    <select
                      aria-label="Filter by college"
                      className={selectClass}
                      value={collegeFilter}
                      onChange={(e) => setCollegeFilter(e.target.value)}
                    >
                      <option value="">All colleges</option>
                      {uniqueColleges.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Filter by team size"
                      className={selectClass}
                      value={teamTypeFilter}
                      onChange={(e) => setTeamTypeFilter(e.target.value)}
                    >
                      <option value="all">Solo &amp; Teams</option>
                      <option value="solo">Solo only</option>
                      <option value="team">Teams only</option>
                    </select>
                    <select
                      aria-label="Sort registrations"
                      className={selectClass}
                      value={queueSort}
                      onChange={(e) =>
                        setQueueSort(e.target.value as "newest" | "oldest" | "amount" | "name")
                      }
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="amount">Highest ₹</option>
                      <option value="name">Leader A–Z</option>
                    </select>
                  </div>

                  {duplicateUtrSet.size > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs text-amber-100">
                      <span className="flex items-center gap-2">
                        <AlertTriangle size={14} className="text-amber-300 shrink-0" />
                        {duplicateUtrSet.size} duplicate UTR reference(s) detected across active submissions.
                      </span>
                      <button
                        type="button"
                        onClick={() => setOnlyFlaggedUtr((v) => !v)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                          onlyFlaggedUtr
                            ? "border-amber-300 bg-amber-300 text-slate-950"
                            : "border-amber-300/40 text-amber-200"
                        }`}
                      >
                        {onlyFlaggedUtr ? "Showing Flagged Only ✓" : "Filter Flagged UTRs"}
                      </button>
                    </div>
                  )}

                  {teammateClashMap.size > 0 && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-2.5 text-xs text-rose-100">
                      <AlertTriangle size={14} className="text-rose-300 shrink-0" />
                      <span>
                        {teammateClashMap.size} active registration(s) share a participant email within the same competition. Review flagged cards carefully.
                      </span>
                    </div>
                  )}

                  {/* Split Queue + Inspector (Mobile Master-Detail Switch) */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.88fr_1.12fr]">
                    <section
                      aria-label="Registration queue"
                      className={`${
                        mobileInspectorOpen && selected ? "hidden lg:block" : "block"
                      } min-w-0 space-y-2 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1`}
                    >
                      {filteredQueue.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-xs text-slate-400">
                          No registrations match your current filters.
                        </div>
                      )}
                      {filteredQueue.map((r) => {
                        const isDupUtr = duplicateUtrSet.has(
                          r.transaction_reference.trim().toUpperCase()
                        );
                        const hasClash = teammateClashMap.has(r.id);
                        const isSelected = selectedId === r.id;
                        return (
                          <button
                            type="button"
                            key={r.id}
                            onClick={() => choose(r.id)}
                            className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                              isSelected
                                ? "border-cyan-400/60 bg-cyan-400/[0.08]"
                                : "border-white/[0.07] bg-[#0b1322] hover:border-white/20"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <strong className="truncate text-sm text-white">
                                {r.participant.name}
                              </strong>
                              <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-cyan-300">
                                ₹{r.amount}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-xs text-slate-300">
                              {r.event_title}
                              {r.team_name ? ` · ${r.team_name}` : " · Solo"}
                              {r.members.length > 0 ? ` (${1 + r.members.length})` : ""}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                              <span>
                                {statusLabel[r.status]} · {formatIst(r.created_at)}
                                {r.reviewer_name ? ` · by ${r.reviewer_name}` : ""}
                              </span>
                              <span className="flex items-center gap-1">
                                {hasClash && (
                                  <span className="rounded bg-rose-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                                    TEAM CLASH
                                  </span>
                                )}
                                {isDupUtr && (
                                  <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                                    DUP UTR
                                  </span>
                                )}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </section>

                    <section
                      className={`${
                        mobileInspectorOpen && selected ? "block" : "hidden lg:block"
                      } min-w-0 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-6`}
                    >
                      {mobileInspectorOpen && selected && (
                        <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3 lg:hidden">
                          <button
                            type="button"
                            onClick={() => setMobileInspectorOpen(false)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-cyan-200 cursor-pointer"
                          >
                            <ArrowLeft size={14} />
                            <span>Back to Queue ({filteredQueue.length})</span>
                          </button>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Previous registration"
                              disabled={selectedQueueIdx <= 0}
                              onClick={() => {
                                if (selectedQueueIdx > 0) {
                                  choose(filteredQueue[selectedQueueIdx - 1].id);
                                }
                              }}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-slate-200 disabled:opacity-35 cursor-pointer"
                            >
                              <ChevronLeft size={16} />
                            </button>
                            <button
                              type="button"
                              aria-label="Next registration"
                              disabled={
                                selectedQueueIdx < 0 || selectedQueueIdx >= filteredQueue.length - 1
                              }
                              onClick={() => {
                                if (
                                  selectedQueueIdx >= 0 &&
                                  selectedQueueIdx < filteredQueue.length - 1
                                ) {
                                  choose(filteredQueue[selectedQueueIdx + 1].id);
                                }
                              }}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-slate-200 disabled:opacity-35 cursor-pointer"
                            >
                              <ChevronRight size={16} />
                            </button>
                          </div>
                        </div>
                      )}
                      {!selected ? (
                        <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center text-slate-500">
                          <Eye size={28} className="mb-3 opacity-50" />
                          <p className="text-sm text-slate-300">Select an entry to inspect</p>
                          <p className="mt-1 text-xs text-slate-500">
                            View payment receipt &amp; college ID side-by-side and approve cleanly.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-5">
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                            <div>
                              <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-200">
                                {statusLabel[selected.status]}
                              </span>
                              <h2 className="mt-2 text-2xl font-semibold text-white">
                                {selected.participant.name}
                              </h2>
                              <p className="mt-0.5 text-xs text-slate-400">
                                {selected.event_title} ·{" "}
                                <strong className="font-mono text-white">₹{selected.amount}</strong>{" "}
                                · Submitted {formatIst(selected.created_at)}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {selected.participant.phone && (
                                <>
                                  <a
                                    href={`tel:${selected.participant.phone}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-white/[0.08]"
                                  >
                                    <Phone size={13} />
                                    Call
                                  </a>
                                  <a
                                    href={`https://wa.me/${selected.participant.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                                      `Hi ${selected.participant.name}, regarding your ENIGMA 2.0 (${selected.event_title}) registration:`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-400/20"
                                  >
                                    <MessageCircle size={13} />
                                    WhatsApp
                                  </a>
                                </>
                              )}
                            </div>
                          </div>

                          {teammateClashMap.get(selected.id) && (
                            <div
                              role="alert"
                              className="flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-400/15 p-3.5 text-xs text-rose-100"
                            >
                              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-300" />
                              <span>
                                Same-event teammate clash detected:{" "}
                                <strong>{teammateClashMap.get(selected.id)!.join(", ")}</strong>{" "}
                                appears in another active entry for {selected.event_title}.
                              </span>
                            </div>
                          )}

                          {duplicateUtrSet.has(
                            selected.transaction_reference.trim().toUpperCase()
                          ) && (
                            <div
                              role="alert"
                              className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-400/15 p-3.5 text-xs text-amber-100"
                            >
                              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-300" />
                              <span>
                                Duplicate UTR flagged:{" "}
                                <strong>{selected.transaction_reference}</strong> appears on
                                another active entry. Verify funds directly in your UPI/bank statement.
                              </span>
                            </div>
                          )}

                          <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 sm:text-sm">
                            {(() => {
                              const bges = (selected.details || {}) as {
                                iglName?: string;
                                iglContact?: string;
                                iglEmail?: string;
                                iglGameId?: string;
                              };
                              const fields: Record<string, string> = {
                                Email: selected.participant.email,
                                Phone: selected.participant.phone,
                                College: selected.participant.college,
                                Course: selected.participant.course,
                                "Team Name": selected.team_name || "Solo Entry",
                                "UTR / Reference": selected.transaction_reference,
                                ...(selected.event_id === "fifa-addicts" && bges.iglGameId
                                  ? {
                                      "IGL Name": bges.iglName || "—",
                                      "IGL Contact": bges.iglContact || "—",
                                      "IGL Email": bges.iglEmail || selected.participant.email || "—",
                                      "IGL Game ID": bges.iglGameId || "—",
                                    }
                                  : {}),
                              };
                              return Object.entries(fields).map(([label, value]) => (
                                <div
                                  key={label}
                                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                                >
                                  <dt className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                                    {label}
                                  </dt>
                                  <dd className="mt-1 flex items-center justify-between gap-2 break-all text-slate-200">
                                    <span>{value || "—"}</span>
                                    {(label === "Email" || label === "UTR / Reference" || label === "IGL Game ID") && value && (
                                      <button
                                        type="button"
                                        onClick={() => void copyValue(label, String(value))}
                                        className="shrink-0 rounded border border-white/15 p-1 text-slate-400 hover:text-white cursor-pointer"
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
                              ));
                            })()}
                          </dl>

                          {selected.members.length > 0 && (
                            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                              <h3 className="font-mono text-[11px] uppercase tracking-wider text-cyan-200">
                                {selected.event_id === "fifa-addicts"
                                  ? `Squad Players (${selected.members.length})`
                                  : `Teammates (${selected.members.length})`}
                              </h3>
                              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {selected.members.map((m, mIdx) => (
                                  <div
                                    key={`${m.email || "player"}-${mIdx}`}
                                    className="rounded-lg border border-white/[0.06] bg-[#080f1d] p-2.5 text-xs"
                                  >
                                    <strong className="text-white">
                                      {selected.event_id === "fifa-addicts" && !m.email
                                        ? `Player ${mIdx + 2}: ${m.name}`
                                        : m.name}
                                    </strong>
                                    {m.email && (
                                      <p className="mt-0.5 truncate text-slate-400">{m.email}</p>
                                    )}
                                    {(m.phone || m.college) && (
                                      <p className="mt-0.5 truncate text-slate-500">
                                        {m.phone ? `${m.phone} · ` : ""}
                                        {m.college}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Side-by-Side Document Verification */}
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void loadBothDocuments(selected.id)}
                                className="inline-flex items-center gap-2 rounded-xl bg-cyan-300/15 border border-cyan-300/40 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/25 disabled:opacity-40 cursor-pointer"
                              >
                                <Images size={14} />
                                Load Receipt &amp; ID Side-by-Side
                              </button>
                              {(["receipt", "id"] as const).map((kind) => (
                                <button
                                  type="button"
                                  key={kind}
                                  className="rounded-xl border border-white/15 px-3 py-2.5 text-xs text-slate-300 hover:bg-white/5 cursor-pointer"
                                  disabled={busy}
                                  onClick={() =>
                                    void work(async () => {
                                      const d = await action({
                                        action: "document",
                                        id: selected.id,
                                        kind,
                                      });
                                      setDocs((prev) => ({ ...prev, [kind]: d.url }));
                                    })
                                  }
                                >
                                  {kind === "id" ? "College ID" : "Payment Screenshot"}
                                </button>
                              ))}
                            </div>

                            {(docsLoading || docs.receipt || docs.id) && (
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {docsLoading && !docs.receipt && !docs.id && (
                                  <div className="sm:col-span-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.05] p-4 text-xs text-cyan-200">
                                    Loading payment screenshot &amp; college ID…
                                  </div>
                                )}
                                {docs.receipt && (
                                  <figure className="overflow-hidden rounded-xl border border-white/15 bg-white p-2">
                                    <img
                                      alt="Payment screenshot"
                                      src={docs.receipt}
                                      onClick={() =>
                                        setZoomDoc({
                                          url: docs.receipt!,
                                          label: `${selected.participant.name} · Payment Receipt`,
                                        })
                                      }
                                      className="h-56 w-full cursor-zoom-in object-contain"
                                    />
                                    <figcaption className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
                                      <span>Payment screenshot (click to zoom)</span>
                                    </figcaption>
                                  </figure>
                                )}
                                {docs.id && (
                                  <figure className="overflow-hidden rounded-xl border border-white/15 bg-white p-2">
                                    <img
                                      alt="College ID card"
                                      src={docs.id}
                                      onClick={() =>
                                        setZoomDoc({
                                          url: docs.id!,
                                          label: `${selected.participant.name} · College ID`,
                                        })
                                      }
                                      className="h-56 w-full cursor-zoom-in object-contain"
                                    />
                                    <figcaption className="mt-1.5 text-[11px] text-slate-600">
                                      College ID card (click to zoom)
                                    </figcaption>
                                  </figure>
                                )}
                              </div>
                            )}
                          </div>

                          {selected.status !== "archived" && (
                            <details className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                              <summary className="cursor-pointer text-xs font-medium text-cyan-200">
                                Manage team, teammates / cancel registration
                              </summary>
                              <div className="mt-4 space-y-3">
                                <p className="text-xs text-slate-400">
                                  Edit team name or teammate records (automatically syncs gate passes on approved entries). Archiving invalidates passes.
                                </p>
                                {selected.event_id === "fifa-addicts" ? (
                                  <div className="space-y-3">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                      <label className="block text-xs text-slate-300">
                                        Team name *
                                        <input
                                          className={inputClass + " mt-1.5"}
                                          value={editTeam}
                                          maxLength={80}
                                          onChange={(e) => setEditTeam(e.target.value)}
                                        />
                                      </label>
                                      <label className="block text-xs text-slate-300">
                                        IGL Name *
                                        <input
                                          className={inputClass + " mt-1.5"}
                                          value={editIglName}
                                          maxLength={160}
                                          onChange={(e) => setEditIglName(e.target.value)}
                                        />
                                      </label>
                                      <label className="block text-xs text-slate-300">
                                        IGL Contact *
                                        <PhoneInput
                                          className="mt-1.5 flex w-full min-h-[44px] items-center rounded-xl border border-white/10 bg-[#0b1322] pr-3 text-base sm:text-sm text-white transition focus-within:border-cyan-400/70"
                                          value={editIglContact}
                                          onChange={(nextPhone) => setEditIglContact(nextPhone)}
                                        />
                                      </label>
                                      <label className="block text-xs text-slate-300">
                                        IGL Email *
                                        <input
                                          type="email"
                                          className={inputClass + " mt-1.5"}
                                          value={editIglEmail}
                                          maxLength={254}
                                          onChange={(e) => setEditIglEmail(e.target.value)}
                                        />
                                      </label>
                                      <label className="block text-xs text-slate-300 sm:col-span-2">
                                        IGL Game ID *
                                        <input
                                          className={inputClass + " mt-1.5 font-mono"}
                                          value={editIglGameId}
                                          maxLength={40}
                                          onChange={(e) => setEditIglGameId(e.target.value)}
                                        />
                                      </label>
                                    </div>
                                    <div className="space-y-2">
                                      {[0, 1, 2].map((idx) => (
                                        <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                          <label className="block text-xs text-slate-300">
                                            Player {idx + 2} Name
                                            <input
                                              className={inputClass + " mt-1"}
                                              placeholder="Optional"
                                              value={editMembers[idx]?.name || ""}
                                              maxLength={160}
                                              onChange={(e) => {
                                                const val = e.target.value;
                                                setEditMembers((prev) => {
                                                  const copy = [0, 1, 2].map((i) => ({
                                                    name: prev[i]?.name || "",
                                                    email: prev[i]?.email || "",
                                                    phone: "",
                                                    college: "",
                                                  }));
                                                  copy[idx].name = val;
                                                  return copy;
                                                });
                                              }}
                                            />
                                          </label>
                                          <label className="block text-xs text-slate-300">
                                            Player {idx + 2} Email
                                            <input
                                              type="email"
                                              className={inputClass + " mt-1"}
                                              placeholder="Optional"
                                              value={editMembers[idx]?.email || ""}
                                              maxLength={254}
                                              onChange={(e) => {
                                                const val = e.target.value;
                                                setEditMembers((prev) => {
                                                  const copy = [0, 1, 2].map((i) => ({
                                                    name: prev[i]?.name || "",
                                                    email: prev[i]?.email || "",
                                                    phone: "",
                                                    college: "",
                                                  }));
                                                  copy[idx].email = val;
                                                  return copy;
                                                });
                                              }}
                                            />
                                          </label>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ) : (() => {
                                  const maxMembers =
                                    (COMPETITIONS.find((c) => c.id === selected.event_id)?.max ?? 3) - 1;
                                  return (
                                    <div className="space-y-3">
                                      {(editMembers.length > 0 || selected.members.length > 0) && (
                                        <label className="block text-xs text-slate-300">
                                          Team name
                                          <input
                                            className={inputClass + " mt-1.5"}
                                            value={editTeam}
                                            maxLength={80}
                                            onChange={(e) => setEditTeam(e.target.value)}
                                          />
                                        </label>
                                      )}
                                      <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-medium text-slate-300">
                                            Teammates ({editMembers.length} / {maxMembers})
                                          </span>
                                          {editMembers.length < maxMembers && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setEditMembers((prev) => [
                                                  ...prev,
                                                  {
                                                    name: "",
                                                    email: "",
                                                    phone: "",
                                                    college: selected.participant.college || "",
                                                  },
                                                ])
                                              }
                                              className="inline-flex items-center gap-1 rounded-lg border border-cyan-300/35 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-300/10 cursor-pointer"
                                            >
                                              <Plus size={12} />
                                              Add Teammate
                                            </button>
                                          )}
                                        </div>
                                        {editMembers.map((member, mIdx) => (
                                          <div
                                            key={mIdx}
                                            className="grid grid-cols-1 gap-2 rounded-xl border border-white/[0.08] bg-[#080f1d] p-3 sm:grid-cols-2"
                                          >
                                            <input
                                              aria-label={`Teammate ${mIdx + 1} name`}
                                              placeholder="Full name"
                                              className={inputClass}
                                              value={member.name}
                                              onChange={(e) =>
                                                setEditMembers((prev) =>
                                                  prev.map((item, i) =>
                                                    i === mIdx ? { ...item, name: e.target.value } : item
                                                  )
                                                )
                                              }
                                            />
                                            <input
                                              aria-label={`Teammate ${mIdx + 1} email`}
                                              placeholder="Email address"
                                              type="email"
                                              className={inputClass}
                                              value={member.email}
                                              onChange={(e) =>
                                                setEditMembers((prev) =>
                                                  prev.map((item, i) =>
                                                    i === mIdx ? { ...item, email: e.target.value } : item
                                                  )
                                                )
                                              }
                                            />
                                            <PhoneInput
                                              aria-label={`Teammate ${mIdx + 1} phone`}
                                              className="flex w-full min-h-[44px] items-center rounded-xl border border-white/10 bg-[#0b1322] pr-3 text-base sm:text-sm text-white transition focus-within:border-cyan-400/70"
                                              value={member.phone}
                                              onChange={(nextPhone) =>
                                                setEditMembers((prev) =>
                                                  prev.map((item, i) =>
                                                    i === mIdx ? { ...item, phone: nextPhone } : item
                                                  )
                                                )
                                              }
                                            />
                                            <div className="flex gap-1.5">
                                              <input
                                                aria-label={`Teammate ${mIdx + 1} college`}
                                                placeholder="College"
                                                className={inputClass}
                                                value={member.college}
                                                onChange={(e) =>
                                                  setEditMembers((prev) =>
                                                    prev.map((item, i) =>
                                                      i === mIdx
                                                        ? { ...item, college: e.target.value }
                                                        : item
                                                    )
                                                  )
                                                }
                                              />
                                              <button
                                                type="button"
                                                aria-label={`Remove teammate ${mIdx + 1}`}
                                                onClick={() =>
                                                  setEditMembers((prev) =>
                                                    prev.filter((_, i) => i !== mIdx)
                                                  )
                                                }
                                                className="shrink-0 rounded-xl border border-rose-400/30 px-2.5 text-rose-300 hover:bg-rose-400/10 cursor-pointer"
                                              >
                                                <Trash2 size={14} />
                                              </button>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })()}
                                <label className="block text-xs text-slate-300">
                                  Audit reason (min 5 chars)
                                  <input
                                    className={inputClass + " mt-1.5"}
                                    value={note}
                                    maxLength={1000}
                                    onChange={(e) => setNote(e.target.value)}
                                  />
                                </label>
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    className="rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-medium text-cyan-200 disabled:opacity-40 cursor-pointer"
                                    disabled={
                                      busy ||
                                      note.trim().length < 5 ||
                                      (selected.event_id === "fifa-addicts"
                                        ? editTeam.trim().length < 2 ||
                                          editIglName.trim().length < 2 ||
                                          editIglContact.trim().length < 6 ||
                                          !editIglEmail.includes("@") ||
                                          editIglGameId.trim().length < 2
                                        : editMembers.length > 0 && editTeam.trim().length < 2)
                                    }
                                    onClick={() =>
                                      void work(async () => {
                                        if (selected.event_id === "fifa-addicts") {
                                          const cleanedSquad = editMembers
                                            .filter((m) => Boolean(m.name.trim() || m.email.trim()))
                                            .map((m) => ({
                                              name: m.name.trim(),
                                              email: m.email.trim().toLowerCase(),
                                              phone: "",
                                              college: "",
                                            }));
                                          await action({
                                            action: "updateMembers",
                                            id: selected.id,
                                            version: selected.version,
                                            teamName: editTeam.trim(),
                                            members: cleanedSquad,
                                            bgesDetails: {
                                              iglName: editIglName.trim(),
                                              iglContact: editIglContact.trim(),
                                              iglEmail: editIglEmail.trim().toLowerCase(),
                                              iglGameId: editIglGameId.trim(),
                                            },
                                            note,
                                          });
                                        } else {
                                          await action({
                                            action: "updateMembers",
                                            id: selected.id,
                                            version: selected.version,
                                            teamName: editMembers.length > 0 ? editTeam.trim() : "",
                                            members: editMembers,
                                            note,
                                          });
                                        }
                                        await refresh(true);
                                        setNote("");
                                        setNotice("Team & squad details updated.");
                                      })
                                    }
                                  >
                                    {selected.event_id === "fifa-addicts"
                                      ? "Save BGES Squad"
                                      : "Save Team & Teammates"}
                                  </button>
                                  <button
                                    type="button"
                                    className="rounded-xl border border-rose-300/30 px-4 py-2 text-xs text-rose-200 disabled:opacity-40 cursor-pointer"
                                    disabled={busy || note.trim().length < 5}
                                    onClick={() => {
                                      if (
                                        window.confirm(
                                          "Cancel this registration? Any confirmed pass will be invalidated."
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
                                          setNotice("Registration cancelled.");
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
                              <p className="text-xs text-amber-100">
                                Verify actual funds in your UPI / bank app before confirming.
                              </p>
                              <label className="flex items-start gap-3 text-xs sm:text-sm text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => setChecked(e.target.checked)}
                                  className="mt-0.5 h-4 w-4 accent-emerald-400"
                                />
                                <span>
                                  I confirmed received amount, UTR reference, payee &amp; college ID.
                                </span>
                              </label>
                              <div className="space-y-2">
                                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                                  1-Tap Rejection Reasons
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {QUICK_REJECTION_REASONS.map((reason) => (
                                    <button
                                      key={reason}
                                      type="button"
                                      onClick={() => setNote(reason)}
                                      className={`rounded-lg border px-2.5 py-1 text-[11px] transition cursor-pointer ${
                                        note === reason
                                          ? "border-rose-300 bg-rose-400/20 text-rose-100"
                                          : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-rose-300/40"
                                      }`}
                                    >
                                      {reason.split(",")[0]}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <label className="block text-xs text-slate-300">
                                Note / correction message (min 5 chars for rejection)
                                <textarea
                                  className={inputClass + " mt-1.5"}
                                  rows={2}
                                  maxLength={1000}
                                  value={note}
                                  onChange={(e) => setNote(e.target.value)}
                                  placeholder="Optional approval note, or tap a rejection reason above."
                                />
                              </label>
                              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 pt-1">
                                <button
                                  type="button"
                                  className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-emerald-300 disabled:opacity-40 cursor-pointer"
                                  disabled={busy || !checked}
                                  onClick={() =>
                                    void work(async () => {
                                      const currentId = selected.id;
                                      const nextPending = filteredQueue.find(
                                        (r) => r.id !== currentId && r.status === "pending"
                                      );
                                      const result = await action({
                                        action: "review",
                                        id: currentId,
                                        version: selected.version,
                                        decision: "approved",
                                        note,
                                      });
                                      const decidedAt = new Date().toISOString();
                                      setRegistrations((prev) =>
                                        prev.map((r) =>
                                          r.id === currentId
                                            ? {
                                                ...r,
                                                status: "approved",
                                                version: r.version + 1,
                                                review_note: note.trim(),
                                                reviewer_name: currentOrganiser?.name || r.reviewer_name,
                                                updated_at: decidedAt,
                                              }
                                            : r
                                        )
                                      );
                                      setChecked(false);
                                      setNote("");
                                      setNotice(
                                        result?.emailSent
                                          ? "Payment approved, pass issued & confirmation email sent."
                                          : "Payment approved & pass issued."
                                      );
                                      if (autoAdvance && nextPending) {
                                        choose(nextPending.id);
                                      }
                                      void refresh(true);
                                    })
                                  }
                                >
                                  <CheckCircle2 size={15} />
                                  {autoAdvance ? "Approve & Next" : "Approve payment"}
                                </button>
                                <button
                                  type="button"
                                  disabled={busy || note.trim().length < 5}
                                  className="min-h-[46px] w-full sm:w-auto rounded-full border border-rose-300/35 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-400/10 disabled:opacity-40 cursor-pointer"
                                  onClick={() =>
                                    void work(async () => {
                                      const currentId = selected.id;
                                      const nextPending = filteredQueue.find(
                                        (r) => r.id !== currentId && r.status === "pending"
                                      );
                                      await action({
                                        action: "review",
                                        id: currentId,
                                        version: selected.version,
                                        decision: "rejected",
                                        note,
                                      });
                                      const decidedAt = new Date().toISOString();
                                      setRegistrations((prev) =>
                                        prev.map((r) =>
                                          r.id === currentId
                                            ? {
                                                ...r,
                                                status: "rejected",
                                                version: r.version + 1,
                                                review_note: note.trim(),
                                                reviewer_name: currentOrganiser?.name || r.reviewer_name,
                                                updated_at: decidedAt,
                                              }
                                            : r
                                        )
                                      );
                                      setChecked(false);
                                      setNote("");
                                      setNotice("Correction requested.");
                                      if (autoAdvance && nextPending) {
                                        choose(nextPending.id);
                                      }
                                      void refresh(true);
                                    })
                                  }
                                >
                                  Request correction
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 text-xs text-slate-300">
                              <p>{selected.review_note || "Review completed."}</p>
                              {selected.ticket_code && (
                                <p className="mt-2 break-all font-mono text-xs text-emerald-300">
                                  {selected.ticket_code}
                                </p>
                              )}
                              <p className="mt-2 text-slate-500">
                                {selected.reviewer_name ? `Reviewed by ${selected.reviewer_name} · ` : ""}
                                Updated {formatIst(selected.updated_at)}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  </div>
                </section>
              )}

              {tab === "attendance" && (
                <AttendanceDesk />
              )}

              {tab === "exports" && (
                <section className="space-y-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                      Partner &amp; Event-Head Reports
                    </p>
                    <h2 className="mt-1.5 text-2xl font-semibold">Exports &amp; Day Sheets</h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Deduplicated UTF-8 Excel CSVs ready for 60db.ai, Zenvik, Event Heads, and lead follow-up.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <article className="min-w-0 rounded-2xl border border-cyan-300/25 bg-[#0b1322] p-4 sm:p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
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
                        1 unique row per checked-in student (First Name, Last Name, Email, Phone, College, Events Attended, Check-In IST). Ready to send to <strong>60db.ai</strong>.
                      </p>
                      <button
                        type="button"
                        disabled={!checkedInCount}
                        onClick={() => download60dbCheckedInCsv(attendees)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-40 cursor-pointer"
                      >
                        <Download size={16} />
                        <span>Download 60db.ai CSV ({checkedInCount})</span>
                      </button>
                    </article>

                    <article className="rounded-2xl border border-violet-300/25 bg-[#0b1322] p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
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
                        Formatted for <strong>Zenvik</strong> certificate generation (Recipient Name, Email, Competition Titles, Teams, College, Pass Code).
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

                  {/* Event-Wise Excel Sheets */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          Event-Wise Excel Sheets (For Event Heads)
                        </h3>
                        <p className="text-xs text-slate-400">
                          Expands every team into Leader + Teammates with Pass Code, Phone, UTR, Gate Arrival status, and Remarks column.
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
                            downloadAllEventSheetsCombinedCsv(
                              registrations,
                              attendees,
                              includePendingInSheets,
                              { courseByEmail, roomCheckins: eventCheckins }
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-amber-300/40 bg-amber-300/10 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-300/20 cursor-pointer"
                        >
                          <FileSpreadsheet size={14} />
                          <span>Combined Master Sheet (CSV)</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                            className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#080f1d] p-4 sm:flex-row sm:items-center"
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
                                  includePendingInSheets,
                                  { courseByEmail, roomCheckins: eventCheckins }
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

                  {/* Lead Drop-Off & Master Roster + Audit */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-5 space-y-3">
                      <h3 className="font-semibold text-white">Full Data &amp; Conversion Leads</h3>
                      <p className="text-xs text-slate-400">
                        Export full festival registration logs or students who signed in without submitting an entry.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => downloadRegistrationsCsv(registrations, true, courseByEmail)}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/5 cursor-pointer"
                        >
                          <Download size={13} />
                          Full Roster ({registrations.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadRegistrationsCsv(registrations, false)}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 cursor-pointer"
                        >
                          Summary CSV
                        </button>
                        <button
                          type="button"
                          disabled={!registrations.length}
                          onClick={() => downloadFinanceLedgerCsv(registrations)}
                          className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/35 bg-emerald-400/10 px-3.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-400/20 disabled:opacity-40 cursor-pointer"
                        >
                          <CreditCard size={13} />
                          Finance Reconciliation CSV
                        </button>
                        <button
                          type="button"
                          disabled={!dropoffCount}
                          onClick={() => downloadDropoffLeadsCsv(students, registrations)}
                          className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-amber-300/10 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-300/20 disabled:opacity-40 cursor-pointer"
                        >
                          Drop-off Leads ({dropoffCount})
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-5 space-y-2.5">
                      <h3 className="flex items-center gap-2 font-semibold text-white">
                        <ShieldCheck size={17} className="text-emerald-300" />
                        System Integrity &amp; Dedup Monitor
                      </h3>
                      <p className="text-xs text-slate-300">
                        Unique approved emails: <strong>{passAudit?.uniqueApprovedEmails ?? attendees.length}</strong> · Issued passes: <strong>{passAudit?.totalPasses ?? attendees.length}</strong>
                      </p>
                      <p className="text-xs text-emerald-300">
                        {passAudit?.duplicateEmails.length
                          ? `⚠ ${passAudit.duplicateEmails.length} duplicate pass email(s)`
                          : "✓ Zero duplicate passes verified"}
                      </p>
                      <p
                        className={`text-xs ${
                          duplicateUtrSet.size ? "text-amber-300" : "text-emerald-300"
                        }`}
                      >
                        {duplicateUtrSet.size
                          ? `⚠ ${duplicateUtrSet.size} duplicate UTR code(s) flagged in payment queue`
                          : "✓ All active payment UTR references are unique"}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {tab === "events" && (
                <section className="space-y-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                      Competition Telemetry
                    </p>
                    <h2 className="mt-1.5 text-2xl font-semibold">Events Performance</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {eventAnalytics.map((ev) => {
                      const comp = COMPETITIONS.find((c) => c.id === ev.id)!;
                      const gatePct = ev.players ? Math.round((ev.checkedIn / ev.players) * 100) : 0;
                      return (
                        <article
                          key={ev.id}
                          className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-5 space-y-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                                {comp.min === 1 && comp.max === 1
                                  ? "Solo"
                                  : `Solo / Team (1–${comp.max})`}
                              </span>
                              <h3 className="mt-1 text-xl font-semibold text-white">{ev.title}</h3>
                            </div>
                            <span className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
                              ₹{ev.revenue.toLocaleString("en-IN")}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
                            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                              <strong className="font-mono text-xl text-white">{ev.approved}</strong>
                              <p className="text-[10px] text-slate-400">Confirmed</p>
                            </div>
                            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                              <strong className="font-mono text-xl text-cyan-300">{ev.players}</strong>
                              <p className="text-[10px] text-slate-400">Players</p>
                            </div>
                            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                              <strong className="font-mono text-xl text-amber-300">{ev.pending}</strong>
                              <p className="text-[10px] text-slate-400">Pending</p>
                            </div>
                            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                              <strong className="font-mono text-xl text-emerald-300">
                                {ev.checkedIn}
                              </strong>
                              <p className="text-[10px] text-slate-400">At Gate ({gatePct}%)</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
                            <button
                              type="button"
                              onClick={() => {
                                setEventFilter(ev.id);
                                setFilter("");
                                setTab("queue");
                              }}
                              className="text-xs font-medium text-cyan-300 hover:underline cursor-pointer"
                            >
                              Open in review queue →
                            </button>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={!ev.approved}
                                onClick={() => setRoomEventId(ev.id)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/35 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-400/20 disabled:opacity-40 cursor-pointer"
                              >
                                <UserCheck size={13} />
                                <span>
                                  Room Attendance (
                                  {eventCheckins.filter((c) => c.event_id === ev.id).length})
                                </span>
                              </button>
                              <button
                                type="button"
                                disabled={!ev.approved}
                                onClick={() =>
                                  downloadEventSheetCsv(ev.id, registrations, attendees, false, {
                                    courseByEmail,
                                    roomCheckins: eventCheckins,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                              >
                                <Download size={13} />
                                <span>Excel Day Sheet</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {tab === "students" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                        Participant Directory
                      </p>
                      <h2 className="mt-1 text-2xl font-semibold">
                        Student CRM ({filteredStudents.length})
                      </h2>
                    </div>
                    <button
                      type="button"
                      disabled={!dropoffCount}
                      onClick={() => downloadDropoffLeadsCsv(students, registrations)}
                      className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-amber-300/10 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-300/20 disabled:opacity-40 cursor-pointer"
                    >
                      <Download size={14} />
                      Export Drop-off Leads ({dropoffCount})
                    </button>
                  </div>

                  {/* Student Filters */}
                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.9fr]">
                    <label className="relative">
                      <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                      <input
                        aria-label="Search students"
                        className={inputClass + " pl-9"}
                        placeholder="Search name, email, phone or college"
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                      />
                    </label>
                    <select
                      aria-label="Filter student status"
                      className={selectClass}
                      value={studentStatusFilter}
                      onChange={(e) => setStudentStatusFilter(e.target.value)}
                    >
                      <option value="all">All accounts ({students.length})</option>
                      <option value="registered">Registered for event</option>
                      <option value="dropoff">Drop-offs (0 entries)</option>
                      <option value="incomplete">Incomplete profile</option>
                      <option value="unverified">Email unverified</option>
                    </select>
                    <select
                      aria-label="Filter students by college"
                      className={selectClass}
                      value={studentCollegeFilter}
                      onChange={(e) => setStudentCollegeFilter(e.target.value)}
                    >
                      <option value="">All colleges</option>
                      {uniqueColleges.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                    <div className="relative">
                      <ArrowUpDown
                        size={13}
                        className="pointer-events-none absolute left-3 top-3 text-slate-500"
                      />
                      <select
                        aria-label="Sort students"
                        className={selectClass + " pl-8"}
                        value={studentSort}
                        onChange={(e) =>
                          setStudentSort(e.target.value as "signin" | "entries" | "name")
                        }
                      >
                        <option value="signin">Recent sign-in</option>
                        <option value="entries">Most entries</option>
                        <option value="name">Name A–Z</option>
                      </select>
                    </div>
                  </div>

                  {/* Mobile Card View (< md) */}
                  <div className="space-y-2.5 md:hidden">
                    {filteredStudents.map((s) => {
                      const entryCount = entryCountByEmail.get(s.email.toLowerCase()) || 0;
                      const fullName =
                        `${s.profile?.first_name || ""} ${s.profile?.last_name || ""}`.trim() ||
                        "Profile incomplete";
                      return (
                        <article
                          key={s.id}
                          onClick={() => setInspectedStudentEmail(s.email.toLowerCase())}
                          className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 space-y-2 text-xs hover:border-cyan-400/40 cursor-pointer transition"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <strong className="block truncate text-sm text-white">
                                {fullName}
                              </strong>
                              <span className="block truncate text-slate-400">{s.email}</span>
                            </div>
                            <span className="shrink-0 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                              {entryCount} {entryCount === 1 ? "entry" : "entries"}
                            </span>
                          </div>
                          <p className="text-slate-300">
                            {s.profile?.college || "College not added"}
                            {s.profile?.course ? ` · ${s.profile.course}` : ""}
                          </p>
                          <div className="flex items-center justify-between text-slate-400 pt-1">
                            {s.profile?.phone ? (
                              <a
                                href={`tel:${s.profile.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-cyan-300"
                              >
                                {s.profile.phone}
                              </a>
                            ) : (
                              <span>No phone</span>
                            )}
                            <span className="text-cyan-200/80">Tap for 360° profile →</span>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Desktop Data Table (md+) */}
                  <div className="hidden md:block overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#0b1322]">
                    <table className="w-full min-w-[780px] text-left text-xs sm:text-sm">
                      <thead className="border-b border-white/[0.08] bg-white/[0.03] font-mono text-[11px] uppercase tracking-wider text-cyan-200">
                        <tr>
                          {[
                            "Student",
                            "College & Course",
                            "Phone",
                            "Verification",
                            "Last Sign-In",
                            "Entries",
                          ].map((h) => (
                            <th key={h} className="p-4">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredStudents.map((s) => {
                          const entryCount = entryCountByEmail.get(s.email.toLowerCase()) || 0;
                          return (
                            <tr
                              key={s.id}
                              onClick={() => setInspectedStudentEmail(s.email.toLowerCase())}
                              className="hover:bg-cyan-400/[0.04] cursor-pointer transition"
                            >
                              <td className="p-4">
                                <strong className="text-white">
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
                                    onClick={(e) => e.stopPropagation()}
                                    className="font-mono text-xs text-cyan-300 hover:underline"
                                  >
                                    {s.profile.phone}
                                  </a>
                                ) : (
                                  "—"
                                )}
                              </td>
                              <td className="p-4 text-xs">
                                <span
                                  className={`rounded-full px-2 py-0.5 ${
                                    s.emailVerified
                                      ? "bg-emerald-400/15 text-emerald-300"
                                      : "bg-amber-400/15 text-amber-200"
                                  }`}
                                >
                                  {s.emailVerified ? "Verified" : "Unverified"}
                                </span>
                              </td>
                              <td className="p-4 text-xs text-slate-400">
                                {s.lastSignIn ? formatIst(s.lastSignIn) : "Never"}
                              </td>
                              <td className="p-4 font-mono font-bold text-white">{entryCount}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {filteredStudents.length === 0 && (
                      <p className="p-8 text-center text-xs text-slate-400">
                        No students match these filters.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {tab === "settings" && settings && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                  <section className="min-w-0 space-y-5 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-4 sm:p-6">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                        Portal Governance
                      </p>
                      <h2 className="mt-1 flex items-center gap-2 text-xl font-semibold">
                        <Settings2 size={18} className="text-cyan-300" />
                        UPI &amp; Registration Controls
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400">
                      Entry fee is ₹199 for Enigtron &amp; Prompt &amp; Play, and ₹149 for BGES &amp; The Last Key. Configure payee, UPI ID, default QR, per-event QR overrides, and open tracks.
                    </p>
                    {(["payee", "upiId"] as const).map((key) => (
                      <label key={key} className="block text-xs sm:text-sm text-slate-300">
                        {key === "payee" ? "Payee name (as shown in bank app)" : "UPI ID"}
                        <input
                          className={flowField + " mt-1.5"}
                          maxLength={key === "payee" ? 120 : 150}
                          value={settings[key]}
                          onChange={(e) => {
                            setSettings({ ...settings, [key]: e.target.value });
                            markSettingsDirty(true);
                          }}
                        />
                      </label>
                    ))}
                    <div className="space-y-3 rounded-xl border border-white/[0.08] p-4">
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                        Default Payment QR Scanner
                      </p>
                      {settings.qrUrl && (
                        <img
                          src={settings.qrUrl}
                          alt="Current default payment QR"
                          className="max-w-[190px] rounded-xl bg-white p-3"
                        />
                      )}
                      <DocumentUpload
                        kind="qr"
                        label="Upload default payment QR"
                        onUploaded={(path) => {
                          setSettings({ ...settings, qrPath: path });
                          markSettingsDirty(true);
                        }}
                      />
                    </div>
                    <details className="rounded-xl border border-white/[0.08] p-4">
                      <summary className="cursor-pointer text-xs font-mono uppercase tracking-wider text-cyan-200">
                        Per-Event QR Scanners (Optional · shares same UPI ID)
                      </summary>
                      <p className="mt-2 text-xs text-slate-400">
                        Events without a custom QR automatically use the default scanner above.
                      </p>
                      <div className="mt-3 space-y-3">
                        {COMPETITIONS.map((ev) => {
                          const customPath = settings.eventQrPaths?.[ev.id] || "";
                          const customUrl = settings.eventQrUrls?.[ev.id] || null;
                          return (
                            <div
                              key={ev.id}
                              className="space-y-2 rounded-xl border border-white/[0.07] bg-[#080f1d] p-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-white">
                                  {ev.title} · ₹{entryFee(ev.id)}
                                </span>
                                <span className="text-[11px] font-mono text-slate-400">
                                  {customPath ? "Custom QR set" : "Using default QR"}
                                </span>
                              </div>
                              {customUrl && (
                                <img
                                  src={customUrl}
                                  alt={`${ev.title} payment QR`}
                                  className="max-w-[130px] rounded-lg bg-white p-2"
                                />
                              )}
                              <div className="flex flex-wrap items-center gap-2">
                                <DocumentUpload
                                  kind="qr"
                                  label={customPath ? `Replace ${ev.title} QR` : `Upload ${ev.title} QR`}
                                  onUploaded={(path) => {
                                    setSettings({
                                      ...settings,
                                      eventQrPaths: { ...(settings.eventQrPaths || {}), [ev.id]: path },
                                    });
                                    markSettingsDirty(true);
                                  }}
                                />
                                {customPath && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextPaths = { ...(settings.eventQrPaths || {}) };
                                      delete nextPaths[ev.id];
                                      const nextUrls = { ...(settings.eventQrUrls || {}) };
                                      delete nextUrls[ev.id];
                                      setSettings({
                                        ...settings,
                                        eventQrPaths: nextPaths,
                                        eventQrUrls: nextUrls,
                                      });
                                      markSettingsDirty(true);
                                    }}
                                    className="rounded-lg border border-white/15 px-3 py-1.5 text-[11px] text-slate-300 hover:bg-white/5 cursor-pointer"
                                  >
                                    Reset to default QR
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </details>
                    <fieldset className="space-y-2.5 rounded-xl border border-white/[0.08] p-4">
                      <legend className="px-1 text-xs font-mono uppercase tracking-wider text-slate-400">
                        Active Events
                      </legend>
                      {COMPETITIONS.map((e) => (
                        <label key={e.id} className="flex items-center gap-3 text-sm cursor-pointer">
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
                              markSettingsDirty(true);
                            }}
                            className="h-4 w-4 accent-cyan-300"
                          />
                          {e.title}
                        </label>
                      ))}
                    </fieldset>
                    <label className="flex items-center gap-3 rounded-xl border border-cyan-300/25 bg-cyan-300/[0.06] p-4 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.enabled}
                        onChange={(e) => {
                          setSettings({ ...settings, enabled: e.target.checked });
                          markSettingsDirty(true);
                        }}
                        className="h-4 w-4 accent-cyan-300"
                      />
                      Open public registrations &amp; payment instructions
                    </label>
                    <button
                      type="button"
                      className={flowButton + " w-full sm:w-auto min-h-[48px]"}
                      disabled={busy || !settingsDirty}
                      onClick={() =>
                        void work(async () => {
                          await action({
                            action: "settings",
                            enabled: settings.enabled,
                            payee: settings.payee,
                            upiId: settings.upiId,
                            qrPath: settings.qrPath || "",
                            eventQrPaths: settings.eventQrPaths || {},
                            events: settings.events,
                          });
                          markSettingsDirty(false);
                          setNotice("Payment and event controls saved.");
                          await refresh();
                        })
                      }
                    >
                      Save settings
                    </button>
                  </section>

                  <section className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-5 sm:p-6 self-start">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                        Access Control Roster
                      </p>
                      <h3 className="mt-1 flex items-center gap-2 text-lg font-semibold text-white">
                        <ShieldCheck size={17} className="text-emerald-300" />
                        Authorised Organisers ({organiserRoster.length || 5})
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Only these five <code className="text-cyan-200">@enigmaudcs.in</code> accounts can open this console. Verified accounts auto-sync via database trigger after applying the latest migration (or run <code className="text-cyan-200">setup-organisers.sql</code> in Supabase if &ldquo;DB Synced&rdquo; is pending).
                      </p>
                    </div>
                    <div className="space-y-2.5">
                      {organiserRoster.map((org) => {
                        const ready = org.accountCreated && org.emailVerified && org.inOrganisersTable;
                        return (
                          <div
                            key={org.email}
                            className={`rounded-xl border p-3.5 text-xs ${
                              ready
                                ? "border-emerald-400/25 bg-emerald-400/[0.05]"
                                : "border-amber-400/30 bg-amber-400/[0.06]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-white truncate">
                                {org.displayName || org.email.split("@")[0]}
                              </strong>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                  ready
                                    ? "bg-emerald-400/20 text-emerald-200"
                                    : "bg-amber-400/20 text-amber-200"
                                }`}
                              >
                                {ready ? "ACTIVE" : "ACTION NEEDED"}
                              </span>
                            </div>
                            <p className="mt-0.5 text-slate-300 break-all">{org.email}</p>
                            <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono">
                              <span
                                className={`rounded px-1.5 py-0.5 ${
                                  org.accountCreated
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-rose-400/15 text-rose-200"
                                }`}
                              >
                                {org.accountCreated ? "✓ Account" : "✕ No Account"}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 ${
                                  org.emailVerified
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-amber-400/15 text-amber-200"
                                }`}
                              >
                                {org.emailVerified ? "✓ Verified" : "✕ Unverified"}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 ${
                                  org.inOrganisersTable
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-amber-400/15 text-amber-200"
                                }`}
                              >
                                {org.inOrganisersTable ? "✓ DB Synced" : "✕ Run setup-organisers.sql"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}

              {tab === "activity" && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                        Security &amp; Operations Trail
                      </p>
                      <h2 className="mt-1 text-2xl font-semibold">
                        Audit Log ({filteredActivity.length})
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/[0.08] bg-[#0b1322] p-3 sm:grid-cols-[1.4fr_1fr]">
                    <label className="relative">
                      <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                      <input
                        aria-label="Search audit log"
                        className={inputClass + " pl-9"}
                        value={activitySearch}
                        onChange={(e) => setActivitySearch(e.target.value)}
                        placeholder="Search actor, student email, registration ID or note"
                      />
                    </label>
                    <div className="relative">
                      <Filter
                        size={13}
                        className="pointer-events-none absolute left-3 top-3 text-slate-500"
                      />
                      <select
                        aria-label="Filter action type"
                        className={selectClass + " pl-8"}
                        value={activityActionFilter}
                        onChange={(e) => setActivityActionFilter(e.target.value)}
                      >
                        <option value="">All audit actions</option>
                        {uniqueActions.map((act) => (
                          <option key={act} value={act}>
                            {act.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {filteredActivity.length === 0 && (
                      <p className="rounded-2xl border border-white/[0.08] bg-[#0b1322] p-6 text-center text-xs text-slate-400">
                        No matching audit records.
                      </p>
                    )}
                    {filteredActivity.map((item) => {
                      const detailEmail =
                        typeof item.details?.email === "string" ? item.details.email : null;
                      return (
                        <article
                          key={item.id}
                          className="rounded-xl border border-white/[0.07] bg-[#0b1322] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-200">
                              {item.action.replaceAll("_", " ")}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500">
                              {formatIst(item.created_at)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-300">
                            By <strong className="text-white">{item.actor_name}</strong>
                            {detailEmail && <> · Target: <span className="text-cyan-200">{detailEmail}</span></>}
                            {item.registration_id && (
                              <> · Entry <code className="text-slate-400">{item.registration_id.slice(0, 8)}</code></>
                            )}
                          </p>
                          {item.note && (
                            <p className="mt-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2 text-xs text-slate-300">
                              {item.note}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

        <footer className="mt-12 border-t border-white/[0.08] pt-5 text-xs text-slate-500">
          Private ENIGMA 2.0 Operations Console · All timestamps in India Standard Time (IST)
        </footer>
      </main>

      {/* Mobile Fixed Bottom Command Bar & Slide-Up Drawer */}
      {!loading && allowed && (
        <>
          {mobileMoreOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="All terminal sections"
              onClick={() => setMobileMoreOpen(false)}
              className="fixed inset-0 z-50 flex items-end bg-black/75 backdrop-blur-sm lg:hidden"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-t-3xl border-t border-white/15 bg-[#09101f] p-5 pb-8 space-y-4 shadow-2xl max-h-[82dvh] overflow-y-auto"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                      Ops Console
                    </p>
                    <p className="text-sm font-semibold text-white">All Sections &amp; Tools</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileMoreOpen(false)}
                    className="rounded-full border border-white/15 p-2 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {flatTabs.map((item) => {
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setTab(item.key)}
                        className={`flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-medium cursor-pointer ${
                          active
                            ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                            : "border-white/[0.08] bg-[#0d1629] text-slate-300"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <item.icon size={15} className="shrink-0 text-cyan-300" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge && (
                          <span className="shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <nav
            aria-label="Mobile quick actions"
            className="fixed bottom-0 inset-x-0 z-40 border-t border-white/12 bg-[#070b14]/96 backdrop-blur-xl lg:hidden pb-[env(safe-area-inset-bottom)]"
          >
            <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
              {(
                [
                  { key: "overview", label: "Overview", icon: BarChart3, badge: null },
                  {
                    key: "queue",
                    label: "Reviews",
                    icon: CreditCard,
                    badge: statusCounts.pending > 0 ? statusCounts.pending : null,
                  },
                  { key: "attendance", label: "Scan QR", icon: QrCode, badge: null },
                ] as const
              ).map((item) => {
                const active = tab === item.key && !mobileMoreOpen;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                      active ? "bg-cyan-400/15 text-cyan-200" : "text-slate-400"
                    }`}
                  >
                    <item.icon size={18} className={active ? "text-cyan-300" : ""} />
                    <span>{item.label}</span>
                    {item.badge !== null && (
                      <span className="absolute right-3 top-1.5 rounded-full bg-amber-400 px-1.5 py-0.2 font-mono text-[9px] font-bold text-slate-950">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                aria-expanded={mobileMoreOpen}
                onClick={() => setMobileMoreOpen((v) => !v)}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  mobileMoreOpen ||
                  ["events", "students", "exports", "settings", "activity"].includes(tab)
                    ? "bg-cyan-400/15 text-cyan-200"
                    : "text-slate-400"
                }`}
              >
                <LayoutGrid size={18} />
                <span>All Tools</span>
              </button>
            </div>
          </nav>
        </>
      )}

      {/* Student 360° CRM Slide-Over Drawer */}
      {inspectedStudentEmail && (
        <StudentCrmDrawer
          email={inspectedStudentEmail}
          students={students}
          attendees={attendees}
          registrations={registrations}
          roomCheckinSet={roomCheckinSet}
          pendingRoomKeys={roomCheckinPending}
          onClose={() => setInspectedStudentEmail(null)}
          onInspectEntry={(regId) => {
            setInspectedStudentEmail(null);
            setFilter("");
            setTab("queue");
            choose(regId);
          }}
          onToggleRoomCheckin={(eventId, email, inRoom) => {
            void toggleRoomCheckin(eventId, email, inRoom);
          }}
        />
      )}

      {/* Competition On-Day Room Attendance Slide-Over Drawer */}
      {roomEventId && (
        <RoomAttendanceDrawer
          eventId={roomEventId}
          registrations={registrations}
          attendees={attendees}
          roomCheckinSet={roomCheckinSet}
          pendingRoomKeys={roomCheckinPending}
          onClose={() => setRoomEventId(null)}
          onToggleRoomCheckin={(eventId, email, inRoom) => {
            void toggleRoomCheckin(eventId, email, inRoom);
          }}
        />
      )}

      {/* Document Fullscreen Zoom Lightbox */}
      {zoomDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomDoc.label}
          onClick={() => setZoomDoc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-4xl overflow-auto rounded-2xl border border-white/20 bg-[#0b1322] p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-white">{zoomDoc.label}</p>
              <button
                type="button"
                onClick={() => setZoomDoc(null)}
                className="rounded-full border border-white/15 p-1.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={zoomDoc.url}
              alt={zoomDoc.label}
              className="mx-auto max-h-[80dvh] w-auto rounded-xl bg-white object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function StudentCrmDrawer({
  email,
  students,
  attendees,
  registrations,
  roomCheckinSet,
  pendingRoomKeys,
  onClose,
  onInspectEntry,
  onToggleRoomCheckin,
}: {
  email: string;
  students: Student[];
  attendees: EnrichedAttendee[];
  registrations: OrganiserRegistration[];
  roomCheckinSet: Set<string>;
  pendingRoomKeys: Set<string>;
  onClose: () => void;
  onInspectEntry: (registrationId: string) => void;
  onToggleRoomCheckin: (eventId: string, email: string, inRoom: boolean) => void;
}) {
  const emailLower = email.toLowerCase();
  const student = students.find((s) => s.email.toLowerCase() === emailLower) || null;
  const passRecord = attendees.find((a) => a.email.toLowerCase() === emailLower) || null;
  const matchedRegs = registrations.filter((r) => {
    if (r.participant?.email?.toLowerCase() === emailLower) return true;
    return (r.members || []).some((m) => m.email?.toLowerCase() === emailLower);
  });
  const fullName =
    `${student?.profile?.first_name || ""} ${student?.profile?.last_name || ""}`.trim() ||
    passRecord?.name ||
    emailLower;
  const phone = student?.profile?.phone || passRecord?.phone || "";
  const college = student?.profile?.college || passRecord?.college || "Not added";
  const course = student?.profile?.course || passRecord?.course || "Not added";
  const waDigits = phone.replace(/\D/g, "");
  const hasPending = matchedRegs.some((r) => r.status === "pending");
  const waTemplate =
    matchedRegs.length === 0
      ? `Hi ${fullName}, we noticed your ENIGMA 2.0 account (${college}) is ready! Register before slots fill up at https://www.enigmaudcs.in`
      : hasPending
        ? `Hi ${fullName}, we are reviewing your ENIGMA 2.0 payment & entry right now. Reach out if you need any help!`
        : `Hi ${fullName}, your ENIGMA 2.0 festival entry is confirmed! Bring your college ID card & Festival Pass QR on 16 January 2027 at UDCS Mumbai.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Student profile ${fullName}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-lg overflow-y-auto border-l border-white/15 bg-[#090f1d] p-4 pb-10 sm:p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
              Student 360° Profile
            </span>
            <h2 className="mt-1 truncate text-xl font-semibold text-white">{fullName}</h2>
            <p className="mt-0.5 break-all text-xs text-slate-400">{emailLower}</p>
          </div>
          <button
            type="button"
            aria-label="Close student drawer"
            onClick={onClose}
            className="rounded-xl border border-white/15 p-2 text-slate-300 hover:text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {waDigits && (
            <a
              href={`https://wa.me/${waDigits}?text=${encodeURIComponent(waTemplate)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
            >
              <MessageCircle size={14} />
              WhatsApp
            </a>
          )}
          {phone && (
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300/35 bg-cyan-300/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/20"
            >
              <Phone size={14} />
              Call {phone}
            </a>
          )}
          <a
            href={`mailto:${emailLower}?subject=${encodeURIComponent("ENIGMA 2.0 · UDCS University of Mumbai")}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/5"
          >
            <Mail size={14} />
            Email
          </a>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <dt className="font-mono text-[10px] uppercase text-slate-500">College</dt>
            <dd className="mt-1 text-slate-200">{college}</dd>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <dt className="font-mono text-[10px] uppercase text-slate-500">Course</dt>
            <dd className="mt-1 text-slate-200">
              {course}
              {student?.profile?.year ? ` · ${student.profile.year}` : ""}
            </dd>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <dt className="font-mono text-[10px] uppercase text-slate-500">Account Status</dt>
            <dd className="mt-1 text-slate-200">
              {student?.emailVerified ? "Email Verified" : "Unverified"} ·{" "}
              {student?.lastSignIn ? formatIst(student.lastSignIn) : "No sign-in"}
            </dd>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <dt className="font-mono text-[10px] uppercase text-slate-500">Gate Pass</dt>
            <dd className="mt-1 font-mono text-slate-200">
              {passRecord
                ? passRecord.checkedInAt
                  ? `Checked In (${formatIst(passRecord.checkedInAt)})`
                  : "Issued · Not at gate"
                : "Not issued yet"}
            </dd>
          </div>
        </dl>

        <div className="space-y-2.5">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-cyan-200">
            Competitions ({matchedRegs.length})
          </h3>
          {matchedRegs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 p-4 text-xs text-slate-400">
              Signed in but hasn&apos;t submitted any event registration yet (conversion lead).
            </p>
          ) : (
            matchedRegs.map((reg) => {
              const isLeader = reg.participant?.email?.toLowerCase() === emailLower;
              const inRoom = roomCheckinSet.has(`${reg.event_id}::${emailLower}`);
              return (
                <div
                  key={reg.id}
                  className="rounded-xl border border-white/[0.08] bg-[#0b1322] p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <strong className="text-sm text-white">{reg.event_title}</strong>
                      <p className="text-slate-400">
                        {isLeader ? "Team Leader" : "Teammate"} ·{" "}
                        {reg.team_name || "Solo Entry"} · UTR{" "}
                        <span className="font-mono text-slate-300">
                          {reg.transaction_reference}
                        </span>
                      </p>
                    </div>
                    <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                      {statusLabel[reg.status]}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onInspectEntry(reg.id)}
                      className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-medium text-cyan-200 hover:bg-white/5 cursor-pointer"
                    >
                      Inspect Payment Entry →
                    </button>
                    {reg.status === "approved" && (
                      <button
                        type="button"
                        disabled={pendingRoomKeys.has(`${reg.event_id}::${emailLower}`)}
                        onClick={() => onToggleRoomCheckin(reg.event_id, emailLower, inRoom)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer disabled:opacity-70 ${
                          inRoom
                            ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                            : "border-white/15 text-slate-300 hover:border-emerald-400/40"
                        }`}
                      >
                        <UserCheck size={12} />
                        {inRoom ? "Room Checked In ✓" : "Mark Room Present"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}

function RoomAttendanceDrawer({
  eventId,
  registrations,
  attendees,
  roomCheckinSet,
  pendingRoomKeys,
  onClose,
  onToggleRoomCheckin,
}: {
  eventId: string;
  registrations: OrganiserRegistration[];
  attendees: EnrichedAttendee[];
  roomCheckinSet: Set<string>;
  pendingRoomKeys: Set<string>;
  onClose: () => void;
  onToggleRoomCheckin: (eventId: string, email: string, inRoom: boolean) => void;
}) {
  const comp = COMPETITIONS.find((c) => c.id === eventId);
  const approvedEntries = registrations
    .filter((r) => r.event_id === eventId && r.status === "approved")
    .sort((a, b) => (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at));
  const participantRows = approvedEntries.flatMap((entry) => {
    const teamLabel = entry.team_name || "Solo Entry";
    const details = (entry.details || {}) as {
      iglName?: string;
      iglContact?: string;
      iglGameId?: string;
    };
    const squadExtra =
      entry.event_id === "fifa-addicts" && details.iglGameId
        ? `IGL: ${details.iglName || entry.participant.name} · ${details.iglContact || ""} · ID: ${details.iglGameId}${
            entry.members?.length
              ? ` · Players: ${entry.members.map((m) => m.name).join(", ")}`
              : ""
          }`
        : "";
    return [
      {
        key: `${entry.id}-leader`,
        name: entry.participant.name,
        email: entry.participant.email.toLowerCase(),
        phone: entry.participant.phone,
        college: entry.participant.college,
        role: entry.event_id === "fifa-addicts" ? "Leader / Squad" : "Leader",
        team: teamLabel,
        squadExtra,
      },
      ...(entry.members || [])
        .filter((m) => Boolean(m.email?.trim()))
        .map((m, idx) => ({
          key: `${entry.id}-m-${idx}`,
          name: m.name,
          email: (m.email || "").trim().toLowerCase(),
          phone: m.phone || "",
          college: m.college || "",
          role: "Teammate",
          team: teamLabel,
          squadExtra: "",
        })),
    ];
  });
  const gateSet = new Set(
    attendees.filter((a) => Boolean(a.checkedInAt)).map((a) => a.email.toLowerCase())
  );
  const roomPresentCount = participantRows.filter((p) =>
    roomCheckinSet.has(`${eventId}::${p.email}`)
  ).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${comp?.title || eventId} Room Attendance`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-xl overflow-y-auto border-l border-white/15 bg-[#090f1d] p-4 pb-10 sm:p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
              On-Day Room Attendance Desk
            </span>
            <h2 className="mt-1 text-xl font-semibold text-white">
              {comp?.title || eventId}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Room Present: <strong className="text-emerald-300">{roomPresentCount}</strong> / {participantRows.length} approved participants
            </p>
          </div>
          <button
            type="button"
            aria-label="Close room attendance drawer"
            onClick={onClose}
            className="rounded-xl border border-white/15 p-2 text-slate-300 hover:text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-2">
          {participantRows.map((p) => {
            const inRoom = roomCheckinSet.has(`${eventId}::${p.email}`);
            const atGate = gateSet.has(p.email);
            return (
              <div
                key={p.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0b1322] p-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <strong className="block truncate text-sm text-white">{p.name}</strong>
                  <p className="truncate text-slate-400">
                    {p.role} · {p.team} · {p.college}
                  </p>
                  {p.squadExtra && (
                    <p className="mt-0.5 truncate font-mono text-[11px] text-cyan-200/85">
                      {p.squadExtra}
                    </p>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-mono">
                    <span className={atGate ? "text-cyan-300" : "text-slate-500"}>
                      {atGate ? "✓ Gate Checked-In" : "Gate Pending"}
                    </span>
                    <span className="text-slate-500">{p.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={pendingRoomKeys.has(`${eventId}::${p.email}`)}
                  onClick={() => onToggleRoomCheckin(eventId, p.email, inRoom)}
                  className={`min-h-[42px] w-full sm:w-auto shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-70 ${
                    inRoom
                      ? "border-emerald-400/50 bg-emerald-400 text-slate-950 hover:bg-emerald-300"
                      : "border-white/15 bg-white/[0.04] text-slate-200 hover:border-emerald-400/40"
                  }`}
                >
                  {inRoom ? "Present ✓" : "Mark Present"}
                </button>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
