import { COMPETITIONS, eventSlug, statusLabel, type EventRegistration } from "./registration";

export interface AttendeeEventInfo {
  id: string;
  title: string;
  team: string;
  role: "Leader" | "Member";
}

export interface EnrichedAttendee {
  email: string;
  name: string;
  phone: string;
  college: string;
  course: string;
  passCode: string;
  checkedInAt: string | null;
  approvedAt?: string | null;
  events: AttendeeEventInfo[];
}

export function formatIst(value: string | null | undefined): string {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function csvCell(v: string | number | null | undefined): string {
  const value = String(v ?? "");
  const safe = /^[\s\u0000-\u001f]*[=+@\-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function triggerCsvDownload(filename: string, rows: Array<Array<string | number | null | undefined>>) {
  // Prefix UTF-8 BOM so Microsoft Excel renders ₹ and Unicode cleanly without encoding issues.
  const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

export function build60dbCheckedInRows(attendees: EnrichedAttendee[]) {
  const seen = new Set<string>();
  const checkedIn = attendees.filter((a) => {
    if (!a.checkedInAt) return false;
    const key = a.email.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [
    [
      "First Name",
      "Last Name",
      "Full Name",
      "Email",
      "Phone",
      "College",
      "Course",
      "Events Attended",
      "Check-In Time (IST)",
      "Pass Code",
    ],
    ...checkedIn.map((a) => {
      const { firstName, lastName } = splitName(a.name);
      return [
        firstName,
        lastName,
        a.name,
        a.email,
        a.phone,
        a.college,
        a.course,
        a.events.map((e) => e.title).join(" | "),
        formatIst(a.checkedInAt),
        a.passCode,
      ];
    }),
  ];
}

/**
 * Unique checked-in student CSV formatted for partner credit activation (60db.ai).
 * Guaranteed 1 row per unique verified email even if a student attended multiple events.
 */
export function download60dbCheckedInCsv(attendees: EnrichedAttendee[]) {
  triggerCsvDownload(
    "enigma-2.0-60db-checked-in-students.csv",
    build60dbCheckedInRows(attendees)
  );
}

/**
 * Digital certificate roster formatted for Zenvik issuance.
 */
export function downloadZenvikCertificatesCsv(
  attendees: EnrichedAttendee[],
  checkedInOnly = true
) {
  const source = checkedInOnly
    ? attendees.filter((a) => Boolean(a.checkedInAt))
    : attendees;

  const rows = [
    [
      "Recipient Name",
      "Email",
      "Competitions",
      "Teams",
      "College",
      "Course",
      "Phone",
      "Pass Code",
      "Verification Date",
      "Festival Status",
    ],
    ...source.map((a) => [
      a.name,
      a.email,
      a.events.map((e) => e.title).join(" · "),
      a.events.map((e) => (e.team ? `${e.title}: ${e.team}` : `${e.title}: Solo`)).join(" | "),
      a.college,
      a.course,
      a.phone,
      a.passCode,
      "16 January 2027",
      a.checkedInAt ? "Attended (Checked In)" : "Approved",
    ]),
  ];
  triggerCsvDownload(
    checkedInOnly
      ? "enigma-2.0-zenvik-checked-in-certificates.csv"
      : "enigma-2.0-zenvik-all-approved-certificates.csv",
    rows
  );
}

export interface RoomCheckinRecord {
  event_id: string;
  email: string;
  checked_in_at?: string | null;
}

export interface EventSheetOptions {
  courseByEmail?: Map<string, string>;
  roomCheckins?: RoomCheckinRecord[];
}

const EVENT_SHEET_HEADERS = [
  "Entry #",
  "Event",
  "Team / Entry Name",
  "Role",
  "Participant Name",
  "Email",
  "Phone",
  "College",
  "Course",
  "Pass Code",
  "Payment Status",
  "Fee (INR)",
  "UTR / Reference",
  "Gate Checked-In",
  "Check-In Time (IST)",
  "Room Checked-In",
  "Event Desk Check-In / Score / Remarks",
];

const BGES_SHEET_HEADERS = [
  "Entry #",
  "Event",
  "Team Name",
  "IGL Name",
  "IGL Contact",
  "IGL Email",
  "IGL Game ID",
  "Player 2 Name",
  "Player 2 Email",
  "Player 3 Name",
  "Player 3 Email",
  "Player 4 Name",
  "Player 4 Email",
  "Squad Size",
  "Leader Name",
  "Leader Email",
  "Leader Phone",
  "College",
  "Pass Code",
  "Payment Status",
  "Fee (INR)",
  "UTR / Reference",
  "Gate Checked-In",
  "Check-In Time (IST)",
  "Room Checked-In",
  "Score / Eliminations / Remarks",
];

function buildBgesSheetBodyRows(
  registrations: EventRegistration[],
  attendees: EnrichedAttendee[],
  includePending = false,
  options?: EventSheetOptions
): Array<Array<string | number>> {
  const title = COMPETITIONS.find((c) => c.id === "fifa-addicts")?.title || "Battleground ENIGMA Series";
  const attendeeMap = new Map(attendees.map((a) => [a.email.toLowerCase(), a]));
  const roomSet = new Set(
    (options?.roomCheckins || [])
      .filter((c) => c.event_id === "fifa-addicts")
      .map((c) => c.email.trim().toLowerCase())
  );

  const allowedStatuses = includePending ? new Set(["approved", "pending"]) : new Set(["approved"]);
  const entries = registrations
    .filter((r) => r.event_id === "fifa-addicts" && allowedStatuses.has(r.status))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  return entries.map((entry, idx) => {
    const details = (entry.details || {}) as {
      iglName?: string;
      iglContact?: string;
      iglEmail?: string;
      iglGameId?: string;
    };
    const emailKey = (entry.participant.email || "").trim().toLowerCase();
    const pass = emailKey ? attendeeMap.get(emailKey) : undefined;
    const p2 = entry.members?.[0];
    const p3 = entry.members?.[1];
    const p4 = entry.members?.[2];
    return [
      idx + 1,
      title,
      entry.team_name || "Solo Squad",
      details.iglName || entry.participant.name || "",
      details.iglContact || entry.participant.phone || "",
      details.iglEmail || entry.participant.email || "",
      details.iglGameId || "",
      p2?.name || "",
      p2?.email || "",
      p3?.name || "",
      p3?.email || "",
      p4?.name || "",
      p4?.email || "",
      1 + (entry.members?.length || 0),
      entry.participant.name || "",
      entry.participant.email || "",
      entry.participant.phone || "",
      entry.participant.college || "",
      pass?.passCode || "",
      statusLabel[entry.status],
      entry.amount,
      entry.transaction_reference,
      pass?.checkedInAt ? "YES" : "NO",
      formatIst(pass?.checkedInAt),
      emailKey && roomSet.has(emailKey) ? "YES" : "NO",
      "",
    ];
  });
}

function buildEventBodyRows(
  eventId: string,
  registrations: EventRegistration[],
  attendees: EnrichedAttendee[],
  includePending = false,
  options?: EventSheetOptions
): Array<Array<string | number>> {
  const event = COMPETITIONS.find((c) => c.id === eventId);
  const title = event?.title || eventId;
  const attendeeMap = new Map(attendees.map((a) => [a.email.toLowerCase(), a]));
  const roomSet = new Set(
    (options?.roomCheckins || [])
      .filter((c) => c.event_id === eventId)
      .map((c) => c.email.trim().toLowerCase())
  );

  const allowedStatuses = includePending ? new Set(["approved", "pending"]) : new Set(["approved"]);
  const entries = registrations
    .filter((r) => r.event_id === eventId && allowedStatuses.has(r.status))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  const rows: Array<Array<string | number>> = [];

  entries.forEach((entry, idx) => {
    const entryNum = idx + 1;
    const teamLabel = entry.team_name || "Solo Entry";
    const details = (entry.details || {}) as {
      iglName?: string;
      iglContact?: string;
      iglGameId?: string;
    };
    const isBges = entry.event_id === "fifa-addicts" && Boolean(details.iglGameId);
    const participants = [
      {
        role: isBges ? "Leader / IGL" : "Leader",
        name: entry.participant.name || "",
        email: entry.participant.email || "",
        phone: entry.participant.phone || "",
        college: entry.participant.college || "",
        course: entry.participant.course || "",
        remarks: isBges
          ? `IGL: ${details.iglName || ""} | ${details.iglContact || ""} | ID: ${details.iglGameId}`
          : "",
      },
      ...(entry.members || []).map((m, mIdx) => {
        const key = (m.email || "").trim().toLowerCase();
        const pass = key ? attendeeMap.get(key) : undefined;
        return {
          role: isBges ? `Player ${mIdx + 2}` : "Teammate",
          name: m.name || "",
          email: m.email || "",
          phone: m.phone || "",
          college: m.college || "",
          course: pass?.course || (key ? options?.courseByEmail?.get(key) : "") || "",
          remarks: "",
        };
      }),
    ];

    participants.forEach((p, pIdx) => {
      const emailKey = p.email.trim().toLowerCase();
      const pass = emailKey ? attendeeMap.get(emailKey) : undefined;
      rows.push([
        entryNum,
        title,
        teamLabel,
        p.role,
        p.name,
        p.email,
        p.phone,
        p.college,
        p.course,
        pass?.passCode || "",
        statusLabel[entry.status],
        pIdx === 0 ? entry.amount : 0,
        pIdx === 0 ? entry.transaction_reference : "(with leader)",
        pass?.checkedInAt ? "YES" : "NO",
        formatIst(pass?.checkedInAt),
        emailKey && roomSet.has(emailKey) ? "YES" : "NO",
        p.remarks,
      ]);
    });
  });

  return rows;
}

export function buildEventSheetRows(
  eventId: string,
  registrations: EventRegistration[],
  attendees: EnrichedAttendee[],
  includePending = false,
  options?: EventSheetOptions
) {
  if (eventId === "fifa-addicts") {
    return [
      BGES_SHEET_HEADERS,
      ...buildBgesSheetBodyRows(registrations, attendees, includePending, options),
    ];
  }
  return [
    EVENT_SHEET_HEADERS,
    ...buildEventBodyRows(eventId, registrations, attendees, includePending, options),
  ];
}

/**
 * Event-wise Excel-ready on-day participation & attendance sheet for Event Heads.
 * Explodes every team into individual rows (Leader + Teammates) with check-in status & sign-off column.
 */
export function downloadEventSheetCsv(
  eventId: string,
  registrations: EventRegistration[],
  attendees: EnrichedAttendee[],
  includePending = false,
  options?: EventSheetOptions
) {
  const slug = eventSlug(eventId);
  triggerCsvDownload(
    `enigma-2.0-event-sheet-${slug}.csv`,
    buildEventSheetRows(eventId, registrations, attendees, includePending, options)
  );
}

/**
 * Single combined master workbook CSV across all competitions (no browser multi-download popups).
 */
export function buildAllEventSheetsCombinedRows(
  registrations: EventRegistration[],
  attendees: EnrichedAttendee[],
  includePending = false,
  options?: EventSheetOptions
) {
  const rows: Array<Array<string | number>> = [EVENT_SHEET_HEADERS];
  for (const comp of COMPETITIONS) {
    rows.push(...buildEventBodyRows(comp.id, registrations, attendees, includePending, options));
  }
  return rows;
}

export function downloadAllEventSheetsCombinedCsv(
  registrations: EventRegistration[],
  attendees: EnrichedAttendee[],
  includePending = false,
  options?: EventSheetOptions
) {
  triggerCsvDownload(
    "enigma-2.0-all-events-master-sheet.csv",
    buildAllEventSheetsCombinedRows(registrations, attendees, includePending, options)
  );
}

/**
 * Finance & UPI reconciliation ledger (1 row per entry for matching UTRs against bank statements).
 */
export function buildFinanceLedgerRows(
  registrations: Array<
    EventRegistration & { reviewer_name?: string | null; reviewed_at?: string | null }
  >,
  includeArchived = false
) {
  const entries = registrations
    .filter((r) => includeArchived || r.status !== "archived")
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  return [
    [
      "Registration ID",
      "Event",
      "Team / Entry",
      "Team Size",
      "Amount (INR)",
      "Status",
      "UTR / Reference",
      "Reviewed By",
      "Reviewed At (IST)",
      "Submitted At (IST)",
      "Leader Name",
      "Leader Email",
      "Leader Phone",
      "Review / Correction Note",
    ],
    ...entries.map((r) => [
      r.id,
      r.event_title,
      r.team_name || "Solo Entry",
      1 + (r.members?.length || 0),
      r.amount,
      statusLabel[r.status],
      r.transaction_reference,
      r.reviewer_name || "",
      formatIst(r.reviewed_at),
      formatIst(r.created_at),
      r.participant.name || "",
      r.participant.email || "",
      r.participant.phone || "",
      r.review_note || "",
    ]),
  ];
}

export function downloadFinanceLedgerCsv(
  registrations: Array<
    EventRegistration & { reviewer_name?: string | null; reviewed_at?: string | null }
  >,
  includeArchived = false
) {
  triggerCsvDownload(
    "enigma-2.0-finance-reconciliation.csv",
    buildFinanceLedgerRows(registrations, includeArchived)
  );
}

/**
 * Filtered registration queue export (either 1 row per registration or full participant roster).
 */
export function downloadRegistrationsCsv(
  registrations: EventRegistration[],
  includeTeammates = true,
  courseByEmail?: Map<string, string>
) {
  if (!includeTeammates) {
    const rows = [
      [
        "Event",
        "Team",
        "Leader Name",
        "Email",
        "Phone",
        "College",
        "Course",
        "Team Size",
        "Amount (INR)",
        "Status",
        "UTR / Reference",
        "Pass Code",
        "Submitted (IST)",
      ],
      ...registrations.map((r) => [
        r.event_title,
        r.team_name || "Solo",
        r.participant.name,
        r.participant.email,
        r.participant.phone,
        r.participant.college,
        r.participant.course,
        1 + (r.members?.length || 0),
        r.amount,
        statusLabel[r.status],
        r.transaction_reference,
        r.ticket_code || "",
        formatIst(r.created_at),
      ]),
    ];
    triggerCsvDownload("enigma-registrations-summary.csv", rows);
    return;
  }

  const rows: Array<Array<string | number>> = [
    [
      "Event",
      "Team",
      "Role",
      "Participant Name",
      "Email",
      "Phone",
      "College",
      "Course",
      "Entry Fee (INR)",
      "Status",
      "UTR / Reference",
      "Submitted (IST)",
    ],
  ];

  registrations.forEach((r) => {
    const people = [
      {
        role: "Leader",
        name: r.participant.name || "",
        email: r.participant.email || "",
        phone: r.participant.phone || "",
        college: r.participant.college || "",
        course: r.participant.course || "",
      },
      ...(r.members || []).map((m, idx) => {
        const key = (m.email || "").trim().toLowerCase();
        return {
          role: r.event_id === "fifa-addicts" ? `Player ${idx + 2}` : "Teammate",
          name: m.name || "",
          email: m.email || "",
          phone: m.phone || "",
          college: m.college || "",
          course: (key ? courseByEmail?.get(key) : "") || "",
        };
      }),
    ];
    people.forEach((p, idx) => {
      rows.push([
        r.event_title,
        r.team_name || "Solo",
        p.role,
        p.name,
        p.email,
        p.phone,
        p.college,
        p.course,
        idx === 0 ? r.amount : 0,
        statusLabel[r.status],
        idx === 0 ? r.transaction_reference : "(with leader)",
        formatIst(r.created_at),
      ]);
    });
  });

  triggerCsvDownload("enigma-registrations-full-roster.csv", rows);
}

/**
 * Exports signed-in students who haven't submitted a registration yet (outreach / conversion leads).
 */
export function downloadDropoffLeadsCsv(
  students: Array<{
    email: string;
    emailVerified: boolean;
    lastSignIn: string | null;
    profile: {
      first_name: string;
      last_name: string;
      phone: string;
      college: string;
      course: string;
      year?: string;
    } | null;
  }>,
  registrations: EventRegistration[]
) {
  const registeredEmails = new Set<string>();
  for (const r of registrations) {
    if (r.status === "archived") continue;
    if (r.participant?.email) registeredEmails.add(r.participant.email.toLowerCase());
    for (const m of r.members || []) {
      if (m.email) registeredEmails.add(m.email.toLowerCase());
    }
  }

  const leads = students.filter((s) => !registeredEmails.has(s.email.toLowerCase()));
  const rows = [
    ["First Name", "Last Name", "Email", "Phone", "College", "Course", "Year", "Email Verified", "Last Sign-In (IST)"],
    ...leads.map((s) => [
      s.profile?.first_name || "",
      s.profile?.last_name || "",
      s.email,
      s.profile?.phone || "",
      s.profile?.college || "",
      s.profile?.course || "",
      s.profile?.year || "",
      s.emailVerified ? "Yes" : "No",
      formatIst(s.lastSignIn),
    ]),
  ];
  triggerCsvDownload("enigma-2.0-signup-leads-no-entry.csv", rows);
}
