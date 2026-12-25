import { describe, expect, it } from "vitest";
import {
  build60dbCheckedInRows,
  buildAllEventSheetsCombinedRows,
  buildEventSheetRows,
  buildFinanceLedgerRows,
  csvCell,
  type EnrichedAttendee,
} from "@/lib/terminal-exports";
import type { EventRegistration } from "@/lib/registration";

const attendees: EnrichedAttendee[] = [
  {
    email: "asha@example.com",
    name: "Asha Patil",
    phone: "+919876543210",
    college: "UDCS",
    course: "MSc CS",
    passCode: "ENG27:11111111-1111-4111-8111-111111111111",
    checkedInAt: "2027-01-16T04:00:00.000Z",
    events: [
      { id: "compile-vibes", title: "Prompt & Play", team: "ByteCrew", role: "Leader" },
      { id: "decode-hunt", title: "The Last Key", team: "Seekers", role: "Member" },
    ],
  },
  {
    email: "ASHA@example.com",
    name: "Asha Patil",
    phone: "+919876543210",
    college: "UDCS",
    course: "MSc CS",
    passCode: "ENG27:11111111-1111-4111-8111-111111111111",
    checkedInAt: "2027-01-16T04:00:00.000Z",
    events: [{ id: "compile-vibes", title: "Prompt & Play", team: "ByteCrew", role: "Leader" }],
  },
  {
    email: "ravi@example.com",
    name: "Ravi More",
    phone: "+919876543211",
    college: "UDCS",
    course: "BSc CS",
    passCode: "ENG27:22222222-2222-4222-8222-222222222222",
    checkedInAt: null,
    events: [{ id: "compile-vibes", title: "Prompt & Play", team: "ByteCrew", role: "Member" }],
  },
];

describe("terminal exports & deduplication", () => {
  it("exports strictly unique checked-in students for 60db.ai", () => {
    const rows = build60dbCheckedInRows(attendees);
    expect(rows).toHaveLength(2); // Header + 1 unique checked-in student (ravi excluded, duplicate asha ignored)
    expect(rows[1][2]).toBe("Asha Patil");
    expect(rows[1][3]).toBe("asha@example.com");
    expect(rows[1][7]).toBe("Prompt & Play | The Last Key");
  });

  it("expands event-wise sheets cleanly into leader + teammates with gate status", () => {
    const regs: EventRegistration[] = [
      {
        id: "reg-1",
        event_id: "compile-vibes",
        event_title: "Prompt & Play",
        team_name: "ByteCrew",
        members: [{ name: "Ravi More", email: "ravi@example.com", phone: "+919876543211", college: "UDCS" }],
        participant: { name: "Asha Patil", email: "asha@example.com", phone: "+919876543210", college: "UDCS", course: "MSc CS" },
        id_card_path: "u1/id/1.jpg",
        receipt_path: "u1/receipt/1.jpg",
        transaction_reference: "UTR998877",
        amount: 298,
        status: "approved",
        review_note: "",
        ticket_code: "ENG27-ABC",
        version: 1,
        created_at: "2026-12-05T10:00:00.000Z",
        updated_at: "2026-12-05T10:05:00.000Z",
      },
    ];
    const rows = buildEventSheetRows("compile-vibes", regs, attendees, false, {
      roomCheckins: [{ event_id: "compile-vibes", email: "asha@example.com" }],
    });
    expect(rows).toHaveLength(3); // Header + Leader + Teammate
    expect(rows[1][3]).toBe("Leader");
    expect(rows[1][13]).toBe("YES"); // Asha checked in
    expect(rows[1][15]).toBe("YES"); // Asha room checked in
    expect(rows[2][3]).toBe("Teammate");
    expect(rows[2][8]).toBe("BSc CS"); // Course enriched from attendee/profile
    expect(rows[2][13]).toBe("NO"); // Ravi not yet checked in
  });

  it("builds a combined single-workbook master sheet and finance reconciliation ledger", () => {
    const regs = [
      {
        id: "reg-1",
        event_id: "compile-vibes",
        event_title: "Prompt & Play",
        team_name: "ByteCrew",
        members: [],
        participant: { name: "Asha Patil", email: "asha@example.com", phone: "+919876543210", college: "UDCS", course: "MSc CS" },
        id_card_path: "u1/id/1.jpg",
        receipt_path: "u1/receipt/1.jpg",
        transaction_reference: "UTR998877",
        amount: 149,
        status: "approved" as const,
        review_note: "",
        reviewer_name: "Mayur Shewale",
        ticket_code: "ENG27-ABC",
        version: 1,
        created_at: "2026-12-05T10:00:00.000Z",
        updated_at: "2026-12-05T10:05:00.000Z",
      },
      {
        id: "reg-2",
        event_id: "decode-hunt",
        event_title: "The Last Key",
        team_name: "",
        members: [],
        participant: { name: "Ravi More", email: "ravi@example.com", phone: "+919876543211", college: "UDCS", course: "BSc CS" },
        id_card_path: "u2/id/1.jpg",
        receipt_path: "u2/receipt/1.jpg",
        transaction_reference: "UTR112233",
        amount: 149,
        status: "archived" as const,
        review_note: "Cancelled",
        reviewer_name: "Veman Chippa",
        ticket_code: null,
        version: 2,
        created_at: "2026-12-05T11:00:00.000Z",
        updated_at: "2026-12-05T11:05:00.000Z",
      },
    ];

    const combined = buildAllEventSheetsCombinedRows(regs, attendees, false);
    expect(combined).toHaveLength(2); // 1 shared header + 1 approved participant row across all competitions

    const finance = buildFinanceLedgerRows(regs);
    expect(finance).toHaveLength(2); // Excludes archived by default
    expect(finance[1][6]).toBe("UTR998877");
    expect(finance[1][7]).toBe("Mayur Shewale");
  });

  it("exports BGES event sheet with IGL Game ID, IGL Email, and Player 2-4 Name & Email columns", () => {
    const bgesReg: EventRegistration[] = [
      {
        id: "reg-bges",
        event_id: "fifa-addicts",
        event_title: "Battleground ENIGMA Series",
        team_name: "Team Phantom",
        members: [
          { name: "Vikram", email: "vikram@example.com" },
          { name: "Karan", email: "karan@example.com" },
        ],
        details: {
          iglName: "Asha Patil",
          iglContact: "+919876543210",
          iglEmail: "asha@example.com",
          iglGameId: "5123456789",
        },
        participant: { name: "Asha Patil", email: "asha@example.com", phone: "+919876543210", college: "UDCS", course: "MSc CS" },
        id_card_path: "u1/id/1.jpg",
        receipt_path: "u1/receipt/1.jpg",
        transaction_reference: "445566778899",
        amount: 149,
        status: "approved",
        review_note: "",
        ticket_code: "ENG27-BGES",
        version: 1,
        created_at: "2026-12-05T10:00:00.000Z",
        updated_at: "2026-12-05T10:05:00.000Z",
      },
    ];
    const rows = buildEventSheetRows("fifa-addicts", bgesReg, attendees, false, {
      roomCheckins: [{ event_id: "fifa-addicts", email: "asha@example.com" }],
    });
    expect(rows).toHaveLength(2); // Header + 1 BGES squad row
    expect(rows[0]).toContain("IGL Game ID");
    expect(rows[0]).toContain("Player 2 Email");
    expect(rows[1][2]).toBe("Team Phantom");
    expect(rows[1][3]).toBe("Asha Patil");
    expect(rows[1][4]).toBe("+919876543210");
    expect(rows[1][5]).toBe("asha@example.com");
    expect(rows[1][6]).toBe("5123456789");
    expect(rows[1][7]).toBe("Vikram");
    expect(rows[1][8]).toBe("vikram@example.com");
    expect(rows[1][9]).toBe("Karan");
    expect(rows[1][10]).toBe("karan@example.com");
    expect(rows[1][11]).toBe("");
    expect(rows[1][12]).toBe("");
    expect(rows[1][13]).toBe(3); // Squad Size = IGL + 2 optional players
  });

  it("escapes CSV formula injection safely", () => {
    expect(csvCell("=CMD()")).toBe('"\'=CMD()"');
    expect(csvCell("+123")).toBe('"\'+123"');
    expect(csvCell("Normal Name")).toBe('"Normal Name"');
  });
});
