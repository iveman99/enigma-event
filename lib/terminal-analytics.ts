import { COMPETITIONS, type EventRegistration } from "./registration";
import type { EnrichedAttendee } from "./terminal-exports";

export interface DailyMetric {
  dateKey: string;
  label: string;
  totalEntries: number;
  approvedEntries: number;
  pendingEntries: number;
  revenue: number;
}

export interface CollegeMetric {
  college: string;
  participants: number;
  entries: number;
  approved: number;
}

export interface EventAnalytics {
  id: string;
  title: string;
  entries: number;
  approved: number;
  pending: number;
  rejected: number;
  players: number;
  checkedIn: number;
  revenue: number;
}

function toIstDateKey(iso: string): { key: string; label: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { key: "unknown", label: "Unknown" };
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const month = parts.find((p) => p.type === "month")?.value || "01";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  const key = `${year}-${month}-${day}`;
  const label = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  }).format(date);
  return { key, label };
}

export function normalizeCollegeName(raw: string | undefined | null): string {
  const cleaned = (raw || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "Unspecified";
  return cleaned;
}

/**
 * Daily registration & revenue velocity series ordered chronologically (up to last 14 active days).
 */
export function computeDailySeries(
  registrations: EventRegistration[],
  maxDays = 14
): DailyMetric[] {
  const map = new Map<string, DailyMetric>();
  for (const r of registrations) {
    if (r.status === "archived") continue;
    const { key, label } = toIstDateKey(r.created_at);
    if (key === "unknown") continue;
    const current = map.get(key) || {
      dateKey: key,
      label,
      totalEntries: 0,
      approvedEntries: 0,
      pendingEntries: 0,
      revenue: 0,
    };
    current.totalEntries += 1;
    if (r.status === "approved") {
      current.approvedEntries += 1;
      current.revenue += r.amount;
    } else if (r.status === "pending") {
      current.pendingEntries += 1;
    }
    map.set(key, current);
  }

  return Array.from(map.values())
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .slice(-maxDays);
}

/**
 * Top participating colleges across active (non-archived, non-rejected) registrations,
 * counting every participant (leader + teammates).
 */
export function computeCollegeBreakdown(
  registrations: EventRegistration[],
  limit = 8
): CollegeMetric[] {
  const byCollege = new Map<
    string,
    { display: string; emails: Set<string>; entries: number; approved: number }
  >();

  for (const r of registrations) {
    if (r.status === "archived" || r.status === "rejected") continue;
    const entryColleges = new Set<string>();
    const people = [r.participant, ...(r.members || [])];
    for (const p of people) {
      const display = normalizeCollegeName(p?.college);
      const norm = display.toLowerCase();
      const bucket = byCollege.get(norm) || {
        display,
        emails: new Set<string>(),
        entries: 0,
        approved: 0,
      };
      if (p?.email) bucket.emails.add(p.email.trim().toLowerCase());
      byCollege.set(norm, bucket);
      entryColleges.add(norm);
    }

    for (const norm of entryColleges) {
      const bucket = byCollege.get(norm)!;
      bucket.entries += 1;
      if (r.status === "approved") bucket.approved += 1;
    }
  }

  return Array.from(byCollege.values())
    .map((b) => ({
      college: b.display,
      participants: Math.max(b.emails.size, b.entries),
      entries: b.entries,
      approved: b.approved,
    }))
    .sort((a, b) => b.participants - a.participants || b.entries - a.entries)
    .slice(0, limit);
}

/**
 * Per-event operational telemetry combining registrations and live gate check-ins.
 */
export function computeEventAnalytics(
  registrations: EventRegistration[],
  attendees: EnrichedAttendee[]
): EventAnalytics[] {
  const checkedInByEvent = new Map<string, number>();
  for (const a of attendees) {
    if (!a.checkedInAt) continue;
    for (const ev of a.events) {
      checkedInByEvent.set(ev.id, (checkedInByEvent.get(ev.id) || 0) + 1);
    }
  }

  return COMPETITIONS.map((comp) => {
    const entries = registrations.filter((r) => r.event_id === comp.id);
    const approvedList = entries.filter((r) => r.status === "approved");
    const pendingList = entries.filter((r) => r.status === "pending");
    const rejectedList = entries.filter((r) => r.status === "rejected");
    const players = approvedList.reduce((sum, r) => sum + 1 + (r.members?.length || 0), 0);
    const revenue = approvedList.reduce((sum, r) => sum + r.amount, 0);

    return {
      id: comp.id,
      title: comp.title,
      entries: entries.length,
      approved: approvedList.length,
      pending: pendingList.length,
      rejected: rejectedList.length,
      players,
      checkedIn: checkedInByEvent.get(comp.id) || 0,
      revenue,
    };
  });
}

export function computeDuplicateUtrSet(registrations: EventRegistration[]): Set<string> {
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
}

/**
 * Flags active registrations whose leader or teammate email appears in >1 active entry for the SAME event.
 */
export function computeTeammateClashMap(
  registrations: EventRegistration[]
): Map<string, string[]> {
  const byEventAndEmail = new Map<string, Set<string>>();
  for (const r of registrations) {
    if (r.status === "archived" || r.status === "rejected") continue;
    const iglEmail = r.event_id === "fifa-addicts" ? (r.details as { iglEmail?: string } | null)?.iglEmail : undefined;
    const emails = [r.participant?.email, iglEmail, ...(r.members || []).map((m) => m.email)]
      .map((e) => (e || "").trim().toLowerCase())
      .filter(Boolean);
    for (const email of new Set(emails)) {
      const key = `${r.event_id}::${email}`;
      let ids = byEventAndEmail.get(key);
      if (!ids) {
        ids = new Set<string>();
        byEventAndEmail.set(key, ids);
      }
      ids.add(r.id);
    }
  }

  const clashes = new Map<string, string[]>();
  for (const r of registrations) {
    if (r.status === "archived" || r.status === "rejected") continue;
    const iglEmail = r.event_id === "fifa-addicts" ? (r.details as { iglEmail?: string } | null)?.iglEmail : undefined;
    const emails = [r.participant?.email, iglEmail, ...(r.members || []).map((m) => m.email)]
      .map((e) => (e || "").trim().toLowerCase())
      .filter(Boolean);
    const hits: string[] = [];
    for (const email of new Set(emails)) {
      const ids = byEventAndEmail.get(`${r.event_id}::${email}`);
      if (ids && ids.size > 1) {
        hits.push(email);
      }
    }
    if (hits.length > 0) {
      clashes.set(r.id, hits);
    }
  }
  return clashes;
}
