import { describe, expect, it } from "vitest";
import type { EventRegistration } from "../lib/registration";
import type { EnrichedAttendee } from "../lib/terminal-exports";
import {
  computeCollegeBreakdown,
  computeDailySeries,
  computeDuplicateUtrSet,
  computeEventAnalytics,
  computeTeammateClashMap,
  normalizeCollegeName,
} from "../lib/terminal-analytics";

function makeReg(overrides: Partial<EventRegistration> = {}): EventRegistration {
  return {
    id: "reg-1",
    event_id: "compile-vibes",
    event_title: "Compile & Vibes",
    team_name: "",
    members: [],
    participant: {
      name: "Aarav Mehta",
      email: "aarav@example.com",
      phone: "9876543210",
      college: "UDCS Mumbai",
      course: "MSc CS",
    },
    id_card_path: "ids/reg-1.jpg",
    receipt_path: "receipts/reg-1.jpg",
    transaction_reference: "UTR10001",
    amount: 99,
    status: "approved",
    review_note: "",
    ticket_code: "ENIGMA-1001",
    version: 1,
    created_at: "2026-12-04T10:00:00.000Z",
    updated_at: "2026-12-04T10:05:00.000Z",
    ...overrides,
  };
}

describe("normalizeCollegeName", () => {
  it("trims whitespace and collapses repeated spaces", () => {
    expect(normalizeCollegeName("  University   of   Mumbai  ")).toBe("University of Mumbai");
  });

  it("falls back to Unspecified when blank or nullish", () => {
    expect(normalizeCollegeName("")).toBe("Unspecified");
    expect(normalizeCollegeName("   ")).toBe("Unspecified");
    expect(normalizeCollegeName(undefined)).toBe("Unspecified");
    expect(normalizeCollegeName(null)).toBe("Unspecified");
  });
});

describe("computeDailySeries", () => {
  it("aggregates daily registrations and approved revenue chronologically while ignoring archived rows", () => {
    const regs = [
      makeReg({
        id: "r1",
        status: "approved",
        amount: 99,
        created_at: "2026-12-04T06:00:00.000Z", // 2026-12-04 IST
      }),
      makeReg({
        id: "r2",
        status: "pending",
        amount: 199,
        created_at: "2026-12-04T18:00:00.000Z", // 2026-12-04 23:30 IST
      }),
      makeReg({
        id: "r3",
        status: "approved",
        amount: 149,
        created_at: "2026-12-05T08:00:00.000Z", // 2026-12-05 IST
      }),
      makeReg({
        id: "r4",
        status: "archived",
        amount: 499,
        created_at: "2026-12-05T09:00:00.000Z",
      }),
      makeReg({
        id: "r5",
        status: "rejected",
        amount: 99,
        created_at: "2026-12-05T10:00:00.000Z",
      }),
    ];

    const series = computeDailySeries(regs);
    expect(series).toHaveLength(2);
    expect(series[0]).toMatchObject({
      dateKey: "2026-12-04",
      totalEntries: 2,
      approvedEntries: 1,
      pendingEntries: 1,
      revenue: 99,
    });
    expect(series[1]).toMatchObject({
      dateKey: "2026-12-05",
      totalEntries: 2,
      approvedEntries: 1,
      pendingEntries: 0,
      revenue: 149,
    });
  });

  it("respects maxDays window by keeping the most recent active days", () => {
    const regs = [
      makeReg({ id: "d1", created_at: "2026-12-01T10:00:00.000Z" }),
      makeReg({ id: "d2", created_at: "2026-12-02T10:00:00.000Z" }),
      makeReg({ id: "d3", created_at: "2026-12-03T10:00:00.000Z" }),
    ];
    const series = computeDailySeries(regs, 2);
    expect(series.map((d) => d.dateKey)).toEqual(["2026-12-02", "2026-12-03"]);
  });
});

describe("computeCollegeBreakdown", () => {
  it("counts unique participants across leaders and team members case-insensitively and ignores rejected/archived entries", () => {
    const regs = [
      makeReg({
        id: "team-1",
        status: "approved",
        participant: {
          name: "Leader",
          email: "leader@udcs.edu",
          phone: "9999999999",
          college: "UDCS Mumbai",
          course: "MSc CS",
        },
        members: [
          { name: "Mate 1", email: "mate1@udcs.edu", college: "  udcs   mumbai " },
          { name: "Mate 2", email: "mate2@vjti.edu", college: "VJTI Mumbai" },
        ],
      }),
      makeReg({
        id: "solo-2",
        status: "pending",
        participant: {
          name: "Solo",
          email: "solo@spit.edu",
          phone: "8888888888",
          college: "SPIT Andheri",
          course: "BTech CE",
        },
      }),
      makeReg({
        id: "rej-1",
        status: "rejected",
        participant: {
          name: "Rejected",
          email: "rej@spam.edu",
          phone: "7777777777",
          college: "Rejected College",
          course: "BSc",
        },
      }),
      makeReg({
        id: "arch-1",
        status: "archived",
        participant: {
          name: "Archived",
          email: "arch@old.edu",
          phone: "6666666666",
          college: "Archived College",
          course: "BSc",
        },
      }),
    ];

    const breakdown = computeCollegeBreakdown(regs, 5);
    expect(breakdown).toEqual([
      { college: "UDCS Mumbai", participants: 2, entries: 1, approved: 1 },
      { college: "VJTI Mumbai", participants: 1, entries: 1, approved: 1 },
      { college: "SPIT Andheri", participants: 1, entries: 1, approved: 0 },
    ]);
  });
});

describe("computeEventAnalytics", () => {
  it("computes per-event totals, approved player headcounts, revenue, and checked-in turnout", () => {
    const regs = [
      makeReg({
        id: "c1",
        event_id: "compile-vibes",
        status: "approved",
        amount: 99,
        members: [{ name: "Teammate", email: "mate@example.com", college: "UDCS" }],
      }),
      makeReg({
        id: "c2",
        event_id: "compile-vibes",
        status: "pending",
        amount: 99,
      }),
      makeReg({
        id: "d1",
        event_id: "decode-hunt",
        event_title: "Decode Hunt",
        status: "rejected",
        amount: 149,
      }),
    ];

    const attendees: EnrichedAttendee[] = [
      {
        email: "aarav@example.com",
        name: "Aarav Mehta",
        phone: "9876543210",
        college: "UDCS",
        course: "MSc CS",
        passCode: "ENIGMA-1001",
        checkedInAt: "2026-12-05T09:00:00.000Z",
        events: [{ id: "compile-vibes", title: "Compile & Vibes", team: "Solo", role: "Leader" }],
      },
      {
        email: "mate@example.com",
        name: "Teammate",
        phone: "9876543211",
        college: "UDCS",
        course: "MSc CS",
        passCode: "ENIGMA-1002",
        checkedInAt: null,
        events: [{ id: "compile-vibes", title: "Compile & Vibes", team: "Solo", role: "Member" }],
      },
    ];

    const analytics = computeEventAnalytics(regs, attendees);
    const compileVibes = analytics.find((a) => a.id === "compile-vibes");
    const decodeHunt = analytics.find((a) => a.id === "decode-hunt");

    expect(compileVibes).toMatchObject({
      entries: 2,
      approved: 1,
      pending: 1,
      rejected: 0,
      players: 2,
      checkedIn: 1,
      revenue: 99,
    });
    expect(decodeHunt).toMatchObject({
      entries: 1,
      approved: 0,
      pending: 0,
      rejected: 1,
      players: 0,
      checkedIn: 0,
      revenue: 0,
    });
  });
});

describe("computeDuplicateUtrSet", () => {
  it("flags repeated UTRs case-insensitively while ignoring archived and rejected rows", () => {
    const regs = [
      makeReg({ id: "u1", status: "approved", transaction_reference: " utr999 " }),
      makeReg({ id: "u2", status: "pending", transaction_reference: "UTR999" }),
      makeReg({ id: "u3", status: "approved", transaction_reference: "UTR111" }),
      makeReg({ id: "u4", status: "rejected", transaction_reference: "UTR111" }),
      makeReg({ id: "u5", status: "archived", transaction_reference: "UTR111" }),
    ];

    const dupes = computeDuplicateUtrSet(regs);
    expect(dupes.has("UTR999")).toBe(true);
    expect(dupes.has("UTR111")).toBe(false);
    expect(dupes.size).toBe(1);
  });
});

describe("computeTeammateClashMap", () => {
  it("flags overlapping leader or teammate emails within the same competition while ignoring cross-event or archived entries", () => {
    const regs = [
      makeReg({
        id: "e1",
        event_id: "compile-vibes",
        status: "approved",
        participant: { name: "Aarav", email: "aarav@example.com", phone: "1", college: "UDCS", course: "MSc" },
        members: [{ name: "Neha", email: "NEHA@example.com", phone: "+919111111111", college: "UDCS" }],
      }),
      makeReg({
        id: "e2",
        event_id: "compile-vibes",
        status: "pending",
        participant: { name: "Neha", email: "neha@example.com", phone: "2", college: "UDCS", course: "MSc" },
        members: [],
      }),
      makeReg({
        id: "e3",
        event_id: "decode-hunt",
        status: "approved",
        participant: { name: "Neha", email: "neha@example.com", phone: "2", college: "UDCS", course: "MSc" },
        members: [],
      }),
      makeReg({
        id: "e4",
        event_id: "compile-vibes",
        status: "archived",
        participant: { name: "Aarav", email: "aarav@example.com", phone: "1", college: "UDCS", course: "MSc" },
        members: [],
      }),
    ];

    const clashes = computeTeammateClashMap(regs);
    expect(clashes.get("e1")).toEqual(["neha@example.com"]);
    expect(clashes.get("e2")).toEqual(["neha@example.com"]);
    expect(clashes.has("e3")).toBe(false);
    expect(clashes.has("e4")).toBe(false);
  });
});
