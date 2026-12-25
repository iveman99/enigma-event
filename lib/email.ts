import "server-only";
import { COMPETITIONS, entryFee, eventPath, eventTitle } from "./registration";
import { generatePassCardPng, passAttachmentFilename } from "./pass-card";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const DEFAULT_SITE_URL = "https://www.enigmaudcs.in";
const DEFAULT_SENDER_EMAIL = "admin@enigmaudcs.in";
const DEFAULT_SENDER_NAME = "Enigma 2.0 | UDCS";
const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/KMlt6PLhkmPLdy7j02ktwM";

const EVENT_TIME_SLOTS: Record<string, string> = {
  "blind-dates": "10:00 AM – 01:00 PM",
  "compile-vibes": "01:15 – 03:45 PM",
  "fifa-addicts": "01:15 – 03:15 PM",
  "decode-hunt": "04:00 – 05:30 PM",
};

const EVENT_ORDER = new Map(COMPETITIONS.map((event, index) => [event.id, index]));

export interface EmailRegistrationRecord {
  id?: string;
  event_id: string;
  event_title?: string | null;
  team_name?: string | null;
  members?: Array<{ name?: string; email?: string; phone?: string; college?: string }> | null;
  details?: { iglName?: string; iglContact?: string; iglEmail?: string; iglGameId?: string } | null;
  participant?: { name?: string; email?: string; phone?: string; college?: string; course?: string } | null;
  amount?: number | null;
  ticket_code?: string | null;
  transaction_reference?: string | null;
}

export interface EmailDispatchResult {
  sentCount: number;
  failedCount: number;
  skipped: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function siteBaseUrl(): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured.startsWith("https://")) {
    return configured.replace(/\/+$/, "");
  }
  return DEFAULT_SITE_URL;
}

function brevoConfig() {
  const apiKey = process.env.BREVO_API_KEY?.trim() || "";
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || DEFAULT_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || DEFAULT_SENDER_NAME;
  return { apiKey, senderEmail, senderName };
}

function formatTeamLabel(record: EmailRegistrationRecord): string {
  const count = (record.members?.length || 0) + 1;
  const name = record.team_name?.trim();
  if (record.event_id === "fifa-addicts") {
    return name ? `${name} (${count} ${count === 1 ? "player" : "players"})` : `${count} players`;
  }
  if (count <= 1) return "Solo Entry";
  return name ? `${name} (${count} members)` : `Team (${count} members)`;
}

function bgesExtraRows(record: EmailRegistrationRecord): Array<[string, string]> {
  if (record.event_id !== "fifa-addicts" || !record.details?.iglGameId) return [];
  const rows: Array<[string, string]> = [
    [
      "IGL & Game ID",
      `${record.details.iglName || ""} · ${record.details.iglContact || ""} · ID: ${record.details.iglGameId}`,
    ],
  ];
  const players = (record.members || [])
    .map((m, i) => (m.name?.trim() ? `Player ${i + 2}: ${m.name.trim()}` : ""))
    .filter(Boolean);
  if (players.length > 0) {
    rows.push(["Squad Roster", players.join(" · ")]);
  }
  return rows;
}

function collectApprovedEventsForEmail(
  recipientEmail: string,
  currentRegistration: EmailRegistrationRecord,
  allApprovedRows?: EmailRegistrationRecord[]
): Array<{ id: string; title: string; slot: string; isCurrent: boolean }> {
  const normalizedTarget = recipientEmail.trim().toLowerCase();
  const byEvent = new Map<string, { id: string; title: string; slot: string; isCurrent: boolean }>();

  const rows = allApprovedRows?.length ? [...allApprovedRows, currentRegistration] : [currentRegistration];
  for (const row of rows) {
    const emails = [
      row.participant?.email?.trim().toLowerCase(),
      row.event_id === "fifa-addicts" ? row.details?.iglEmail?.trim().toLowerCase() : undefined,
      ...(row.members || []).map((m) => m.email?.trim().toLowerCase()),
    ];
    if (!emails.includes(normalizedTarget)) continue;

    const existing = byEvent.get(row.event_id);
    const isCurrent = row.event_id === currentRegistration.event_id;
    byEvent.set(row.event_id, {
      id: row.event_id,
      title: eventTitle(row.event_id, row.event_title || row.event_id),
      slot: EVENT_TIME_SLOTS[row.event_id] || "16 Jan 2027",
      isCurrent: Boolean(existing?.isCurrent || isCurrent),
    });
  }

  return Array.from(byEvent.values()).sort(
    (a, b) =>
      (EVENT_ORDER.get(a.id as (typeof COMPETITIONS)[number]["id"]) ?? 99) -
      (EVENT_ORDER.get(b.id as (typeof COMPETITIONS)[number]["id"]) ?? 99)
  );
}

function renderEmailShell(options: {
  title: string;
  preheader: string;
  eyebrow: string;
  headline: string;
  greetingName: string;
  introHtml: string;
  highlightHtml: string;
  detailsRows: Array<[string, string]>;
  ctaLabel: string;
  ctaUrl: string;
  noteHtml: string;
}): string {
  // Stacked single-column rows look clean on narrow Android/iOS Gmail screens without mid-word column wrapping.
  const rowsHtml = options.detailsRows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #1d2f45;">` +
        `<div style="font-family:'Courier New',Courier,monospace;font-size:10px;line-height:14px;letter-spacing:1.2px;color:#8fa6c2;text-transform:uppercase;">${escapeHtml(label)}</div>` +
        `<div style="margin-top:3px;font-size:14px;line-height:20px;color:#eff6ff;font-weight:bold;word-break:break-word;">${escapeHtml(value)}</div>` +
        `</td></tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${escapeHtml(options.title)}</title>
  <style>
     body, table, td, a { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table, td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
    img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
    table { border-collapse:collapse; }
    a { color:#76e8ef; }
    @media screen and (max-width:480px) {
      .outer { padding:12px 6px !important; }
      .content { padding:24px 18px !important; }
      .headline { font-size:26px !important; line-height:32px !important; }
      .footer { padding:20px 18px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;width:100%;background-color:#050810;color:#eff6ff;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;font-size:1px;line-height:1px;color:#050810;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(options.preheader)}</div>
  <table role="presentation" width="100%" bgcolor="#050810" style="width:100%;background-color:#050810;">
    <tr><td class="outer" align="center" style="padding:28px 12px;">
      <table role="presentation" width="600" bgcolor="#0b1220" style="width:100%;max-width:600px;background-color:#0b1220;border:1px solid #243449;">
        <tr><td height="3" bgcolor="#71e5ec" style="height:3px;font-size:0;line-height:3px;background-color:#71e5ec;">&nbsp;</td></tr>
        <tr><td align="center" bgcolor="#080b10" style="padding:0;background-color:#080b10;border-bottom:1px solid #243449;">
          <a href="${DEFAULT_SITE_URL}/enigma2" target="_blank" style="text-decoration:none;">
            <img src="${DEFAULT_SITE_URL}/images/enigma-email-header-v3.jpg" width="600" height="126" alt="University of Mumbai | ENIGMA 2.0 | Department of Computer Science" style="display:block;width:100%;max-width:600px;height:auto;color:#eff6ff;font-size:16px;line-height:24px;">
          </a>
        </td></tr>
        <tr><td class="content" style="padding:28px 30px 26px;background-color:#0b1220;background-image:linear-gradient(135deg,#10263a 0%,#0b1220 60%);">
          <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:10px;line-height:16px;letter-spacing:2px;color:#85e9ed;font-weight:bold;">${escapeHtml(options.eyebrow)}</p>
          <h1 class="headline" style="margin:12px 0 10px;font-size:30px;line-height:36px;letter-spacing:-0.6px;color:#ffffff;font-weight:700;">${escapeHtml(options.headline)}<span style="color:#ffc13b;">.</span></h1>
          <p style="margin:0 0 8px;font-size:15px;line-height:22px;color:#eff6ff;">Hi ${escapeHtml(options.greetingName || "Participant")},</p>
          <p style="margin:0 0 20px;font-size:14px;line-height:22px;color:#b9c9dc;">${options.introHtml}</p>
          ${options.highlightHtml}
          <table role="presentation" width="100%" style="width:100%;margin:16px 0 20px;">${rowsHtml}</table>
          <table role="presentation" width="100%" style="width:100%;margin:4px 0 18px;">
            <tr><td align="center">
              <a href="${escapeHtml(options.ctaUrl)}" target="_blank" style="display:inline-block;background-color:#71e5ec;color:#050810;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:0.6px;text-transform:uppercase;text-decoration:none;padding:13px 26px;border-radius:999px;">${escapeHtml(options.ctaLabel)}</a>
            </td></tr>
          </table>
          <p style="margin:0;font-size:12px;line-height:19px;color:#9fb2ca;">${options.noteHtml}</p>
          <p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #28384c;font-size:12px;line-height:20px;color:#9fb2ca;">Questions? Contact <a href="mailto:veman@enigmaudcs.in" style="color:#85e9ed;text-decoration:underline;">veman@enigmaudcs.in</a> &middot; <a href="tel:+918828069553" style="color:#85e9ed;text-decoration:underline;">+91 88280 69553</a> &middot; <a href="${WHATSAPP_COMMUNITY_URL}" target="_blank" style="color:#85e9ed;text-decoration:underline;">WhatsApp Group</a></p>
        </td></tr>
        <tr><td class="footer" bgcolor="#080e18" style="padding:20px 30px;background-color:#080e18;border-top:1px solid #243449;">
          <p style="margin:0 0 4px;font-size:12px;line-height:18px;color:#d8e4f2;font-weight:bold;">Department of Computer Science</p>
          <p style="margin:0;font-size:12px;line-height:18px;color:#9fb2ca;">University of Mumbai &middot; Vidyanagari, Kalina</p>
          <p style="margin:10px 0 0;font-size:12px;line-height:18px;"><a href="${DEFAULT_SITE_URL}/" target="_blank" style="color:#85e9ed;text-decoration:underline;">enigmaudcs.in</a><span style="color:#455a75;"> &nbsp;/&nbsp; </span><a href="https://www.instagram.com/udcs_mumbaiuniversity/" target="_blank" style="color:#85e9ed;text-decoration:underline;">Instagram</a></p>
          <p style="margin:10px 0 0;font-size:11px;line-height:17px;color:#8196b1;">This is an auto-generated email. Please do not reply directly to this message.</p>
        </td></tr>
      </table>
      <p style="margin:14px 0 0;font-family:'Courier New',Courier,monospace;font-size:9px;line-height:16px;letter-spacing:2px;color:#647995;">ENIGMA 2.0 &nbsp; // &nbsp; THE FUTURE IS YOURS TO CRACK</p>
    </td></tr>
  </table>
</body>
</html>`;
}

async function sendBrevoEmail(payload: {
  toEmail: string;
  toName: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  attachments?: Array<{ name: string; content: string }>;
}): Promise<boolean> {
  const { apiKey, senderEmail, senderName } = brevoConfig();
  if (!apiKey) return false;

  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: payload.toEmail, name: payload.toName || payload.toEmail }],
      subject: payload.subject,
      htmlContent: payload.htmlContent,
      textContent: payload.textContent,
      ...(payload.attachments?.length ? { attachment: payload.attachments } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(`[email] Brevo send failed (${response.status}):`, body.slice(0, 300));
    return false;
  }
  return true;
}

/**
 * Short confirmation to the registering leader while payment verification is pending.
 */
export async function sendRegistrationReceivedEmail(
  registration: EmailRegistrationRecord
): Promise<EmailDispatchResult> {
  const { apiKey } = brevoConfig();
  if (!apiKey) return { sentCount: 0, failedCount: 0, skipped: true };

  const leaderEmail = registration.participant?.email?.trim().toLowerCase();
  if (!leaderEmail) return { sentCount: 0, failedCount: 0, skipped: true };

  const leaderName = registration.participant?.name?.trim() || "Participant";
  const title = eventTitle(registration.event_id, registration.event_title || registration.event_id);
  const slot = EVENT_TIME_SLOTS[registration.event_id] || "16 Jan 2027";
  const fee = registration.amount ?? entryFee(registration.event_id);
  const teamLabel = formatTeamLabel(registration);
  const passesUrl = `${siteBaseUrl()}/passes`;
  const utr = registration.transaction_reference?.trim() || "Submitted";

  const highlightHtml = `<table role="presentation" width="100%" bgcolor="#071e2b" style="width:100%;background-color:#071e2b;border:1px solid #367281;">
    <tr><td style="padding:14px 16px;">
      <p style="margin:0 0 4px;font-family:'Courier New',Courier,monospace;font-size:10px;line-height:15px;letter-spacing:1.8px;font-weight:bold;color:#ffc13b;">VERIFICATION IN PROGRESS</p>
      <p style="margin:0;font-size:13px;line-height:20px;color:#d8e4f2;">Our team is checking your payment screenshot and UTR. Once verified, we will email your Techfest Pass.</p>
    </td></tr>
  </table>`;

  const htmlContent = renderEmailShell({
    title: `Registration received — ${title}`,
    preheader: `Registration received for ${title}. Payment verification is in progress.`,
    eyebrow: "REGISTRATION SUBMITTED",
    headline: "Registration received",
    greetingName: leaderName,
    introHtml: `We received your registration for <strong style="color:#ffffff;">${escapeHtml(title)}</strong>.`,
    highlightHtml,
    detailsRows: [
      ["Event & Time", `${title} · 16 Jan 2027 (${slot})`],
      ["Entry & Fee", `${teamLabel} · ₹${fee}`],
      ...bgesExtraRows(registration),
      ["Submitted UTR / Ref", utr],
      ["Venue", "UDCS, University of Mumbai, Vidyanagari, Kalina"],
    ],
    ctaLabel: "Check Status",
    ctaUrl: passesUrl,
    noteHtml:
      "You only need <strong>one Techfest Day Pass</strong> for all events you join. Carry a valid Student / College ID card on event day.",
  });

  const textContent = [
    `Hi ${leaderName},`,
    "",
    `We received your registration for ${title} at Enigma 2.0.`,
    `Our team is verifying your payment (UTR: ${utr}). Once confirmed, we will email your Techfest Pass.`,
    "",
    `Event: ${title} · 16 Jan 2027 (${slot})`,
    `Entry & Fee: ${teamLabel} · Rs. ${fee}`,
    `Check status: ${passesUrl}`,
    "",
    "This is an auto-generated email. Please do not reply directly to this message.",
  ].join("\n");

  try {
    const ok = await sendBrevoEmail({
      toEmail: leaderEmail,
      toName: leaderName,
      subject: `Registration received for ${title} — Enigma 2.0`,
      htmlContent,
      textContent,
    });
    return { sentCount: ok ? 1 : 0, failedCount: ok ? 0 : 1, skipped: false };
  } catch (error) {
    console.error("[email] Unexpected error sending registration receipt email:", error);
    return { sentCount: 0, failedCount: 1, skipped: false };
  }
}

export interface ApprovalEmailOptions {
  allApprovedRegistrations?: EmailRegistrationRecord[];
  passTokensByEmail?: Record<string, string>;
}

/**
 * Sends a clean, short confirmation + attached PNG Techfest Day Pass directly to each
 * participant (Leader gets `/passes` portal link; Teammates get direct pass with no login needed).
 */
export async function sendRegistrationApprovedEmail(
  registration: EmailRegistrationRecord,
  optionsOrApproved?: EmailRegistrationRecord[] | ApprovalEmailOptions
): Promise<EmailDispatchResult> {
  const { apiKey } = brevoConfig();
  if (!apiKey) return { sentCount: 0, failedCount: 0, skipped: true };

  const allApprovedRegistrations = Array.isArray(optionsOrApproved)
    ? optionsOrApproved
    : optionsOrApproved?.allApprovedRegistrations;
  const passTokensByEmail = Array.isArray(optionsOrApproved)
    ? undefined
    : optionsOrApproved?.passTokensByEmail;

  const recipients = new Map<string, { name: string; isLeader: boolean }>();
  const leaderEmail = registration.participant?.email?.trim().toLowerCase();
  const leaderName = registration.participant?.name?.trim() || "Participant";
  if (leaderEmail) {
    recipients.set(leaderEmail, { name: leaderName, isLeader: true });
  }
  const iglEmail =
    registration.event_id === "fifa-addicts" ? registration.details?.iglEmail?.trim().toLowerCase() : "";
  if (iglEmail && !recipients.has(iglEmail)) {
    recipients.set(iglEmail, {
      name: registration.details?.iglName?.trim() || "In-Game Leader",
      isLeader: false,
    });
  }
  for (const member of registration.members || []) {
    const email = member.email?.trim().toLowerCase();
    if (email && !recipients.has(email)) {
      recipients.set(email, { name: member.name?.trim() || "Participant", isLeader: false });
    }
  }
  if (recipients.size === 0) return { sentCount: 0, failedCount: 0, skipped: true };

  const title = eventTitle(registration.event_id, registration.event_title || registration.event_id);
  const teamLabel = formatTeamLabel(registration);
  const isTeam = (registration.members?.length || 0) > 0;
  const passesUrl = `${siteBaseUrl()}/passes`;
  const eventUrl = `${siteBaseUrl()}${eventPath(registration.event_id)}`;

  const results = await Promise.allSettled(
    Array.from(recipients.entries()).map(async ([email, recipient]) => {
      const { name, isLeader } = recipient;
      const coveredEvents = collectApprovedEventsForEmail(email, registration, allApprovedRegistrations);
      const isMultiEvent = coveredEvents.length > 1;
      const passToken = passTokensByEmail?.[email]?.trim();

      let attachments: Array<{ name: string; content: string }> | undefined;
      if (passToken) {
        try {
          const png = await generatePassCardPng({
            name,
            email,
            token: passToken,
            roleLabel: isLeader ? "Team Leader" : "Teammate",
            teamName: registration.team_name?.trim() || undefined,
            events: coveredEvents.map((e) => ({ title: e.title, slot: e.slot })),
          });
          attachments = [{ name: passAttachmentFilename(name), content: png.toString("base64") }];
        } catch (err) {
          console.error("[email] Failed to generate pass card PNG:", err);
        }
      }

      const hasAttachment = Boolean(attachments?.length);
      const eventsListHtml = coveredEvents
        .map(
          (ev) =>
            `<li style="margin:3px 0;color:#eff6ff;font-size:13px;line-height:20px;">` +
            `<strong style="color:#ffffff;">${escapeHtml(ev.title)}</strong> ` +
            `<span style="color:#91c7d2;">(${escapeHtml(ev.slot)})</span>` +
            `${isMultiEvent && ev.isCurrent ? ` <span style="color:#ffc13b;font-size:11px;font-weight:bold;">&middot; New</span>` : ""}` +
            `</li>`
        )
        .join("");

      const introHtml = isLeader
        ? isMultiEvent
          ? `<strong style="color:#ffffff;">${escapeHtml(title)}</strong> is confirmed and added to your pass. Your updated pass is attached below—use this same pass at the entry desk.`
          : `Your <strong style="color:#ffffff;">${escapeHtml(title)}</strong> entry is confirmed! Your Techfest Pass is attached below${isTeam ? ", and you can also view all team passes in <strong style=\"color:#85e9ed;\">My Passes</strong>" : ""}—save it and show it at the entry desk.`
        : isMultiEvent
          ? `You're confirmed for <strong style="color:#ffffff;">${escapeHtml(title)}</strong> (registered by <strong style="color:#ffffff;">${escapeHtml(leaderName)}</strong>). Your updated pass for all ${coveredEvents.length} events is attached below.`
          : `<strong style="color:#ffffff;">${escapeHtml(leaderName)}</strong> registered your team for <strong style="color:#ffffff;">${escapeHtml(title)}</strong>, and you're confirmed! Your pass is attached below—just save it and show it at the entry desk.`;

      const highlightHtml = `<table role="presentation" width="100%" bgcolor="#071e2b" style="width:100%;background-color:#071e2b;border:1px solid #2c8a7b;">
        <tr><td style="padding:14px 16px;">
          <p style="margin:0 0 6px;font-family:'Courier New',Courier,monospace;font-size:10px;line-height:15px;letter-spacing:2px;font-weight:bold;color:#85e9ed;">${isMultiEvent ? `YOUR PASS COVERS ${coveredEvents.length} EVENTS` : "YOUR PASS IS ATTACHED"}</p>
          <ul style="margin:0;padding-left:18px;">${eventsListHtml}</ul>
        </td></tr>
      </table>`;

      const noteHtml = isLeader
        ? `<strong style="color:#ffc13b;">Event day:</strong> Save the attached pass and carry a valid Student / College ID card.`
        : `<strong>No website login needed</strong>—your pass is attached to this email. (Your Team Leader manages the team on the portal.) Always carry a valid Student / College ID card.`;

      const htmlContent = renderEmailShell({
        title: `${isMultiEvent ? "Pass updated" : "Pass ready"} — ${title}`,
        preheader: `${title} confirmed! ${hasAttachment ? "Your Techfest Pass is attached." : "Your pass is ready."}`,
        eyebrow: isMultiEvent ? "PASS UPDATED" : "REGISTRATION CONFIRMED",
        headline: isMultiEvent ? "Pass updated" : "Pass ready",
        greetingName: name,
        introHtml,
        highlightHtml,
        detailsRows: [
          ["Check-in & Venue", "16 Jan 2027 from 09:00 AM · UDCS, Kalina"],
          isLeader
            ? ["Entry", teamLabel]
            : ["Team & Leader", `${teamLabel} · Leader: ${leaderName}`],
          ...bgesExtraRows(registration),
          ["Mandatory", "Bring a valid Student / College ID card"],
        ],
        ctaLabel: isLeader
          ? isTeam
            ? "View All Team Passes"
            : "Open My Passes"
          : "View Event Details",
        ctaUrl: isLeader ? passesUrl : eventUrl,
        noteHtml,
      });

      const coveredSummary = coveredEvents.map((e) => `${e.title} (${e.slot})`).join(", ");
      const textContent = [
        `Hi ${name},`,
        "",
        isLeader
          ? isMultiEvent
            ? `${title} is confirmed and added to your pass (${coveredSummary}). Your updated Techfest Pass is attached.`
            : `Your ${title} registration is confirmed! Your Techfest Pass is attached.`
          : `${leaderName} registered your team for ${title}, and you're confirmed! Your personal Techfest Pass is attached—no website login needed.`,
        `Events on pass: ${coveredSummary}`,
        `Check-in: 16 Jan 2027 from 09:00 AM · UDCS, University of Mumbai, Kalina`,
        `Reminder: Carry a valid Student / College ID card.`,
        "",
        isLeader ? `View passes: ${passesUrl}` : `Event details: ${eventUrl}`,
        "",
        "This is an auto-generated email. Please do not reply directly to this message.",
      ].join("\n");

      return sendBrevoEmail({
        toEmail: email,
        toName: name,
        subject: isMultiEvent
          ? `Pass updated! ${title} added to your Enigma 2.0 Pass`
          : `You're in! Your Enigma 2.0 Pass for ${title}`,
        htmlContent,
        textContent,
        attachments,
      });
    })
  );

  let sentCount = 0;
  let failedCount = 0;
  for (const r of results) {
    if (r.status === "fulfilled" && r.value) sentCount++;
    else failedCount++;
  }
  return { sentCount, failedCount, skipped: false };
}
