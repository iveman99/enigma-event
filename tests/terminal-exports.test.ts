import { describe, expect, it } from "vitest";
import {
  build60dbCheckedInRows,
  buildEventSheetRows,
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
    const rows = buildEventSheetRows("compile-vibes", regs, attendees, false);
    expect(rows).toHaveLength(3); // Header + Leader + Teammate
    expect(rows[1][3]).toBe("Leader");
    expect(rows[1][13]).toBe("YES"); // Asha checked in
    expect(rows[2][3]).toBe("Teammate");
    expect(rows[2][13]).toBe("NO"); // Ravi not yet checked in
  });

  it("escapes CSV formula injection safely", () => {
    expect(csvCell("=CMD()")).toBe('"\'=CMD()"');
    expect(csvCell("+123")).toBe('"\'+123"');
    expect(csvCell("Normal Name")).toBe('"Normal Name"');
  });
});
