import "server-only";
import { entryFee, eventTitle } from "./registration";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const DEFAULT_SITE_URL = "https://www.enigmaudcs.in";
const DEFAULT_SENDER_EMAIL = "admin@enigmaudcs.in";
const DEFAULT_SENDER_NAME = "Enigma 2.0 | UDCS";
const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/KMlt6PLhkmPLdy7j02ktwM";

const EVENT_TIME_SLOTS: Record<string, string> = {
  "blind-dates": "10:00 AM – 01:00 PM",
  "compile-vibes": "01:15 – 04:15 PM",
  "fifa-addicts": "02:15 – 04:00 PM",
  "decode-hunt": "04:15 – 05:15 PM",
};

export interface EmailRegistrationRecord {
  id?: string;
  event_id: string;
  event_title?: string | null;
  team_name?: string | null;
  members?: Array<{ name?: string; email?: string; phone?: string; college?: string }> | null;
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
  if (count <= 1) return "Solo Entry";
  return name ? `${name} (${count} members)` : `Team of ${count}`;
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
  const rowsHtml = options.detailsRows
    .map(
      ([label, value]) =>
        `<tr>` +
        `<td style="padding:8px 0;border-bottom:1px solid #1d2f45;font-size:12px;line-height:18px;color:#8fa6c2;width:38%;vertical-align:top;">${escapeHtml(label)}</td>` +
        `<td style="padding:8px 0 8px 12px;border-bottom:1px solid #1d2f45;font-size:13px;line-height:19px;color:#eff6ff;font-weight:bold;vertical-align:top;">${escapeHtml(value)}</td>` +
        `</tr>`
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
      .outer { padding:20px 10px !important; }
      .content { padding:28px 22px !important; }
      .headline { font-size:28px !important; line-height:34px !important; }
      .footer { padding:24px 22px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;width:100%;background-color:#050810;color:#eff6ff;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;font-size:1px;line-height:1px;color:#050810;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(options.preheader)}</div>
  <table role="presentation" width="100%" bgcolor="#050810" style="width:100%;background-color:#050810;">
    <tr><td class="outer" align="center" style="padding:36px 16px;">
      <table role="presentation" width="600" bgcolor="#0b1220" style="width:100%;max-width:600px;background-color:#0b1220;border:1px solid #243449;">
        <tr><td height="3" bgcolor="#71e5ec" style="height:3px;font-size:0;line-height:3px;background-color:#71e5ec;">&nbsp;</td></tr>
        <tr><td align="center" bgcolor="#080b10" style="padding:0;background-color:#080b10;border-bottom:1px solid #243449;">
          <a href="${DEFAULT_SITE_URL}/enigma2" target="_blank" style="text-decoration:none;">
            <img src="${DEFAULT_SITE_URL}/images/enigma-email-header-v3.jpg" width="600" height="126" alt="University of Mumbai | ENIGMA 2.0 | Department of Computer Science" style="display:block;width:100%;max-width:600px;height:auto;color:#eff6ff;font-size:16px;line-height:24px;">
          </a>
        </td></tr>
        <tr><td class="content" style="padding:34px 38px 32px;background-color:#0b1220;background-image:linear-gradient(135deg,#10263a 0%,#0b1220 60%);">
          <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:10px;line-height:16px;letter-spacing:2px;color:#85e9ed;font-weight:bold;">${escapeHtml(options.eyebrow)}</p>
          <h1 class="headline" style="margin:18px 0 14px;font-size:34px;line-height:40px;letter-spacing:-0.8px;color:#ffffff;font-weight:700;">${escapeHtml(options.headline)}<span style="color:#ffc13b;">.</span></h1>
          <p style="margin:0 0 12px;font-size:15px;line-height:24px;color:#eff6ff;">Hi ${escapeHtml(options.greetingName || "Participant")},</p>
          <p style="margin:0 0 24px;font-size:15px;line-height:24px;color:#b9c9dc;">${options.introHtml}</p>
          ${options.highlightHtml}
          <table role="presentation" width="100%" style="width:100%;margin:22px 0 24px;">${rowsHtml}</table>
          <table role="presentation" width="100%" style="width:100%;margin:6px 0 22px;">
            <tr><td align="center">
              <a href="${escapeHtml(options.ctaUrl)}" target="_blank" style="display:inline-block;background-color:#71e5ec;color:#050810;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;letter-spacing:0.6px;text-transform:uppercase;text-decoration:none;padding:14px 28px;border-radius:999px;">${escapeHtml(options.ctaLabel)}</a>
            </td></tr>
          </table>
          <p style="margin:0;font-size:12px;line-height:20px;color:#9fb2ca;">${options.noteHtml}</p>
          <p style="margin:22px 0 0;padding-top:18px;border-top:1px solid #28384c;font-size:12px;line-height:20px;color:#9fb2ca;">Questions? Contact <a href="mailto:veman@enigmaudcs.in" style="color:#85e9ed;text-decoration:underline;">veman@enigmaudcs.in</a> &middot; <a href="mailto:mayur@enigmaudcs.in" style="color:#85e9ed;text-decoration:underline;">mayur@enigmaudcs.in</a> (+91 88280 69553) &middot; <a href="${WHATSAPP_COMMUNITY_URL}" target="_blank" style="color:#85e9ed;text-decoration:underline;">WhatsApp Group</a></p>
        </td></tr>
        <tr><td class="footer" bgcolor="#080e18" style="padding:24px 38px;background-color:#080e18;border-top:1px solid #243449;">
          <p style="margin:0 0 6px;font-size:12px;line-height:20px;color:#d8e4f2;font-weight:bold;">Department of Computer Science</p>
          <p style="margin:0;font-size:12px;line-height:20px;color:#9fb2ca;">University of Mumbai &middot; Vidyanagari, Kalina</p>
          <p style="margin:14px 0 0;font-size:12px;line-height:20px;"><a href="${DEFAULT_SITE_URL}/" target="_blank" style="color:#85e9ed;text-decoration:underline;">enigmaudcs.in</a><span style="color:#455a75;"> &nbsp;/&nbsp; </span><a href="https://www.instagram.com/udcs_mumbaiuniversity/" target="_blank" style="color:#85e9ed;text-decoration:underline;">Instagram</a></p>
          <p style="margin:12px 0 0;font-size:11px;line-height:18px;color:#8196b1;">This is an auto-generated email. Please do not reply directly to this message.</p>
        </td></tr>
      </table>
      <p style="margin:18px 0 0;font-family:'Courier New',Courier,monospace;font-size:9px;line-height:16px;letter-spacing:2px;color:#647995;">ENIGMA 2.0 &nbsp; // &nbsp; THE FUTURE IS YOURS TO CRACK</p>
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
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(`[email] Brevo send failed (${response.status}):`, body.slice(0, 300));
    return false;
  }
  return true;
}

/**
 * Sends a confirmation to the registering participant right after submitting payment
 * so they know verification is in progress and passes will follow once approved.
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
    <tr><td style="padding:18px 20px;">
      <p style="margin:0 0 6px;font-family:'Courier New',Courier,monospace;font-size:10px;line-height:16px;letter-spacing:2px;font-weight:bold;color:#ffc13b;">PAYMENT UNDER VERIFICATION</p>
      <p style="margin:0;font-size:14px;line-height:22px;color:#d8e4f2;">Our organising team has received your registration and payment screenshot for <strong style="color:#ffffff;">${escapeHtml(title)}</strong>. As soon as your payment is verified, we will send another email and release your QR Day Pass.</p>
    </td></tr>
  </table>`;

  const htmlContent = renderEmailShell({
    title: `Registration received — ${title}`,
    preheader: `We received your registration for ${title}. Passes will be released once payment is confirmed.`,
    eyebrow: "REGISTRATION RECEIVED",
    headline: "Payment received",
    greetingName: leaderName,
    introHtml: `Thank you for registering for <strong style="color:#ffffff;">${escapeHtml(title)}</strong> at Enigma 2.0.`,
    highlightHtml,
    detailsRows: [
      ["Event", title],
      ["Date & Time", `16 January 2027 · ${slot}`],
      ["Entry", teamLabel],
      ["Amount Paid", `₹${fee}`],
      ["Transaction Ref / UTR", utr],
      ["Venue", "UDCS, University of Mumbai, Vidyanagari, Kalina"],
    ],
    ctaLabel: "Check Status in My Passes",
    ctaUrl: passesUrl,
    noteHtml:
      "Your status stays <strong style=\"color:#ffc13b;\">Verifying payment</strong> until an organiser confirms the credit. Please carry a valid Student / College ID card on event day.",
  });

  const textContent = [
    `Hi ${leaderName},`,
    "",
    `We have received your registration and payment details for ${title} at Enigma 2.0.`,
    `Our team is verifying your payment and will email you once your registration is confirmed and your passes are released.`,
    "",
    `Event: ${title}`,
    `Date & Time: 16 January 2027 · ${slot}`,
    `Entry: ${teamLabel}`,
    `Amount Paid: Rs. ${fee}`,
    `Transaction Ref / UTR: ${utr}`,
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

/**
 * Sends the "passes released" email to the participant and every teammate once an
 * organiser approves payment and confirms the registration.
 */
export async function sendRegistrationApprovedEmail(
  registration: EmailRegistrationRecord
): Promise<EmailDispatchResult> {
  const { apiKey } = brevoConfig();
  if (!apiKey) return { sentCount: 0, failedCount: 0, skipped: true };

  const recipients = new Map<string, string>();
  const leaderEmail = registration.participant?.email?.trim().toLowerCase();
  if (leaderEmail) {
    recipients.set(leaderEmail, registration.participant?.name?.trim() || "Participant");
  }
  for (const member of registration.members || []) {
    const email = member.email?.trim().toLowerCase();
    if (email && !recipients.has(email)) {
      recipients.set(email, member.name?.trim() || "Participant");
    }
  }
  if (recipients.size === 0) return { sentCount: 0, failedCount: 0, skipped: true };

  const title = eventTitle(registration.event_id, registration.event_title || registration.event_id);
  const slot = EVENT_TIME_SLOTS[registration.event_id] || "16 Jan 2027";
  const teamLabel = formatTeamLabel(registration);
  const passesUrl = `${siteBaseUrl()}/passes`;
  const ticketCode = registration.ticket_code?.trim() || "Issued in My Passes";

  const results = await Promise.allSettled(
    Array.from(recipients.entries()).map(async ([email, name]) => {
      const highlightHtml = `<table role="presentation" width="100%" bgcolor="#071e2b" style="width:100%;background-color:#071e2b;border:1px solid #2c8a7b;">
        <tr><td align="center" style="padding:18px 16px 4px;font-family:'Courier New',Courier,monospace;font-size:10px;line-height:16px;letter-spacing:3px;font-weight:bold;color:#85e9ed;">YOUR PASS IS RELEASED</td></tr>
        <tr><td align="center" style="padding:6px 16px 18px;font-family:'Courier New',Courier,monospace;font-size:20px;line-height:28px;font-weight:bold;letter-spacing:2px;color:#b5f9f5;">${escapeHtml(ticketCode)}</td></tr>
      </table>`;

      const htmlContent = renderEmailShell({
        title: `Registration confirmed — ${title}`,
        preheader: `Your payment for ${title} is verified! Check My Passes to view and download your QR pass.`,
        eyebrow: "REGISTRATION CONFIRMED",
        headline: "Your pass is ready",
        greetingName: name,
        introHtml: `Great news! Your payment is verified and your <strong style="color:#ffffff;">${escapeHtml(title)}</strong> registration is officially confirmed. Your Festival Day Pass and gate QR code have been released—open <strong style="color:#85e9ed;">My Passes</strong> to view and download it.`,
        highlightHtml,
        detailsRows: [
          ["Event", title],
          ["Date & Time", `16 January 2027 · ${slot}`],
          ["Gate Check-in", "09:00 AM onwards (bring valid College ID card)"],
          ["Entry", teamLabel],
          ["Ticket Code", ticketCode],
          ["Venue", "Department of Computer Science (UDCS), Vidyanagari, Kalina"],
        ],
        ctaLabel: "Check & Download Your Pass",
        ctaUrl: passesUrl,
        noteHtml:
          "<strong style=\"color:#ffc13b;\">Mandatory on event day:</strong> Carry your valid Student / College ID card along with your digital QR pass from My Passes.",
      });

      const textContent = [
        `Hi ${name},`,
        "",
        `Your Enigma 2.0 registration for ${title} is confirmed and your Day Pass has been released!`,
        `Ticket Code: ${ticketCode}`,
        `Event: ${title}`,
        `Date & Time: 16 January 2027 · ${slot}`,
        `Gate Check-in: 09:00 AM onwards at UDCS, University of Mumbai, Vidyanagari, Kalina`,
        `Entry: ${teamLabel}`,
        "",
        `View & download your pass: ${passesUrl}`,
        `Reminder: Carrying a valid Student / College ID card is mandatory.`,
        "",
        "This is an auto-generated email. Please do not reply directly to this message.",
      ].join("\n");

      return sendBrevoEmail({
        toEmail: email,
        toName: name,
        subject: `Registration confirmed & pass released — ${title} (Enigma 2.0)`,
        htmlContent,
        textContent,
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
