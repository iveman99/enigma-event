import "server-only";
import fs from "node:fs";
import path from "node:path";
import qrGenerator from "qrcode-generator";
import sharp from "sharp";
import { passCode } from "./festival-pass";

export interface PassCardInput {
  name: string;
  email: string;
  token: string;
  roleLabel: "Team Leader" | "Teammate";
  teamName?: string;
  events: Array<{ title: string; slot: string }>;
}

let cachedMuDataUri: string | null | undefined;
let cachedUdcsDataUri: string | null | undefined;

function getBrandDataUris() {
  if (cachedMuDataUri === undefined) {
    try {
      const buf = fs.readFileSync(path.join(process.cwd(), "public", "images", "logo-mu.png"));
      cachedMuDataUri = `data:image/png;base64,${buf.toString("base64")}`;
    } catch {
      cachedMuDataUri = null;
    }
  }
  if (cachedUdcsDataUri === undefined) {
    try {
      const buf = fs.readFileSync(path.join(process.cwd(), "public", "images", "logo-udcs-clean.png"));
      cachedUdcsDataUri = `data:image/png;base64,${buf.toString("base64")}`;
    } catch {
      cachedUdcsDataUri = null;
    }
  }
  return { muUri: cachedMuDataUri, udcsUri: cachedUdcsDataUri };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) break;
      current = word.length > maxChars ? word.slice(0, maxChars - 1) + "..." : word;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.slice(0, maxLines);
}

function buildQrRects(data: string, boxX: number, boxY: number, boxSize: number, quietZone: number): string {
  const qr = qrGenerator(0, "M");
  qr.addData(data);
  qr.make();
  const count = qr.getModuleCount();
  const drawable = boxSize - quietZone * 2;
  const cell = drawable / count;
  const rects: string[] = [];

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        const x = (boxX + quietZone + c * cell).toFixed(2);
        const y = (boxY + quietZone + r * cell).toFixed(2);
        const size = (cell + 0.35).toFixed(2);
        rects.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#050810"/>`);
      }
    }
  }
  return rects.join("");
}

export function passAttachmentFilename(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return `Enigma-2.0-Pass-${slug || "participant"}.png`;
}

/**
 * Generates a two-face PNG Techfest Day Pass matching the exact front (`.eg-ticket-front`
 * ice-mint pass with MU/UDCS logos & "E" watermark) and back (`.eg-ticket-back` deep navy
 * check-in card with scannable `ENG27:<token>` QR) from `/passes`.
 */
export async function generatePassCardPng(input: PassCardInput): Promise<Buffer> {
  const width = 900;
  const height = 980;
  const cardX = 30;
  const cardW = 840;
  const cardH = 420;
  const frontY = 28;
  const backY = 532;
  const code = passCode(input.token);
  const { muUri, udcsUri } = getBrandDataUris();

  // Front face text wrapping
  const nameLines = wrapLines(input.name || "Participant", 24, 2);
  const nameStartY = frontY + (nameLines.length > 1 ? 198 : 216);
  const nameSvg = nameLines
    .map(
      (line, idx) =>
        `<text x="${cardX + 46}" y="${nameStartY + idx * 46}" font-family="sans-serif" font-size="40" font-weight="800" fill="#0b2130">${escapeXml(line)}</text>`
    )
    .join("");

  const roleSubtitle = input.teamName?.trim()
    ? `${input.roleLabel.toUpperCase()}  ·  TEAM ${input.teamName.trim().toUpperCase().slice(0, 26)}`
    : input.roleLabel === "Team Leader"
      ? "YOUR ENTRY TO ENIGMA"
      : "TEAM PARTICIPANT";

  const eventsText = input.events.map((e) => e.title).join(" · ") || "Enigma 2.0";
  const eventsLines = wrapLines(eventsText, 46, 2);
  const eventsStartY = nameStartY + (nameLines.length - 1) * 46 + 44;
  const eventsSvg = eventsLines
    .map(
      (line, idx) =>
        `<text x="${cardX + 46}" y="${eventsStartY + idx * 24}" font-family="sans-serif" font-size="18" font-weight="600" fill="#38717c">${escapeXml(line)}</text>`
    )
    .join("");

  // Back face name, slots & QR geometry (left column max width ~480px)
  const backNameLines = wrapLines(input.name || "Participant", 24, 2);
  const backNameSize = backNameLines.length > 1 ? 25 : 29;
  const backNameStartY = backY + (backNameLines.length > 1 ? 114 : 122);
  const backNameSvg = backNameLines
    .map(
      (line, idx) =>
        `<text x="${cardX + 46}" y="${backNameStartY + idx * 30}" font-family="sans-serif" font-size="${backNameSize}" font-weight="700" fill="#ffffff">${escapeXml(line)}</text>`
    )
    .join("");
  const backMetaY = backNameStartY + (backNameLines.length - 1) * 30 + 36;

  const backSlotsSvg = input.events
    .slice(0, 3)
    .map((ev, idx) => {
      const y = backMetaY + 90 + idx * 24;
      return `<text x="${cardX + 46}" y="${y}" font-family="monospace" font-size="12" fill="#9bd5e0">${escapeXml(ev.title)} · ${escapeXml(ev.slot)}</text>`;
    })
    .join("");

  const qrBoxX = cardX + 548;
  const qrBoxY = backY + 74;
  const qrBoxSize = 236;
  const qrModulesSvg = buildQrRects(code, qrBoxX, qrBoxY, qrBoxSize, 16);

  // Compact brand lockup inside dark rounded badge (matches .eg-brand-badge)
  const muImgSvg = muUri
    ? `<image href="${muUri}" x="${cardX + 60}" y="${frontY + 41}" width="26" height="32" preserveAspectRatio="xMidYMid meet"/>`
    : "";
  const udcsImgSvg = udcsUri
    ? `<image href="${udcsUri}" x="${cardX + 224}" y="${frontY + 43}" width="28" height="28" preserveAspectRatio="xMidYMid meet"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="canvasBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050810"/>
      <stop offset="100%" stop-color="#08101e"/>
    </linearGradient>
    <linearGradient id="ticketFront" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#effbfa"/>
      <stop offset="65%" stop-color="#d7eded"/>
      <stop offset="100%" stop-color="#c6e6e4"/>
    </linearGradient>
    <linearGradient id="ticketBack" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#102b3f"/>
      <stop offset="100%" stop-color="#07121f"/>
    </linearGradient>
    <mask id="stubMaskFront">
      <rect x="${cardX}" y="${frontY}" width="${cardW}" height="${cardH}" rx="28" fill="#ffffff"/>
      <circle cx="${cardX}" cy="${frontY + cardH / 2}" r="18" fill="#000000"/>
      <circle cx="${cardX + cardW}" cy="${frontY + cardH / 2}" r="18" fill="#000000"/>
    </mask>
    <mask id="stubMaskBack">
      <rect x="${cardX}" y="${backY}" width="${cardW}" height="${cardH}" rx="28" fill="#ffffff"/>
      <circle cx="${cardX}" cy="${backY + cardH / 2}" r="18" fill="#000000"/>
      <circle cx="${cardX + cardW}" cy="${backY + cardH / 2}" r="18" fill="#000000"/>
    </mask>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#canvasBg)"/>

  <!-- ==================== TOP CARD: PASS FRONT (.eg-ticket-front) ==================== -->
  <g mask="url(#stubMaskFront)">
    <rect x="${cardX}" y="${frontY}" width="${cardW}" height="${cardH}" rx="28" fill="url(#ticketFront)"/>
    <rect x="${cardX + 14}" y="${frontY + 14}" width="${cardW - 28}" height="${cardH - 28}" rx="20" fill="none" stroke="#164a59" stroke-opacity="0.16" stroke-width="1.5"/>

    <!-- Giant tilted "E" watermark -->
    <text x="${cardX + cardW - 140}" y="${frontY + 280}" font-family="sans-serif" font-size="290" font-weight="900" fill="#169faf" fill-opacity="0.10" transform="rotate(-15 ${cardX + cardW - 100} ${frontY + 210})">E</text>

    <!-- Brand badge lockup -->
    <rect x="${cardX + 46}" y="${frontY + 34}" width="220" height="46" rx="23" fill="#091526" stroke="#67e8f9" stroke-opacity="0.35" stroke-width="1"/>
    ${muImgSvg}
    <text x="${cardX + 154}" y="${frontY + 62}" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="800" letter-spacing="1.2" fill="#ffffff">ENIGMA <tspan fill="#ffc13b" font-size="12">2.0</tspan></text>
    ${udcsImgSvg}

    <!-- Confirmed pill -->
    <rect x="${cardX + cardW - 166}" y="${frontY + 42}" width="120" height="30" rx="15" fill="none" stroke="#10384a" stroke-opacity="0.28" stroke-width="1.2"/>
    <text x="${cardX + cardW - 106}" y="${frontY + 61}" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" letter-spacing="2" fill="#0b2130">CONFIRMED</text>

    <!-- Role & Participant Name -->
    <text x="${cardX + 46}" y="${frontY + 158}" font-family="monospace" font-size="12" font-weight="700" letter-spacing="2.6" fill="#38717c">${escapeXml(roleSubtitle)}</text>
    ${nameSvg}
    ${eventsSvg}

    <!-- Footer Bar -->
    <line x1="${cardX + 46}" y1="${frontY + cardH - 68}" x2="${cardX + cardW - 46}" y2="${frontY + cardH - 68}" stroke="#10384a" stroke-opacity="0.16" stroke-width="1"/>
    <text x="${cardX + 46}" y="${frontY + cardH - 38}" font-family="sans-serif" font-size="12" font-weight="700" letter-spacing="1.5" fill="#0b2130">16 JANUARY 2027</text>
    <text x="${cardX + cardW - 46}" y="${frontY + cardH - 38}" text-anchor="end" font-family="sans-serif" font-size="12" font-weight="700" letter-spacing="1.5" fill="#0b2130">UDCS · UNIVERSITY OF MUMBAI</text>
  </g>

  <!-- Center seam label -->
  <line x1="60" y1="490" x2="290" y2="490" stroke="#1f354d" stroke-width="1" stroke-dasharray="5 5"/>
  <text x="450" y="494" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" letter-spacing="2.4" fill="#67e8f9">FLIP SIDE · GATE CHECK-IN QR</text>
  <line x1="610" y1="490" x2="840" y2="490" stroke="#1f354d" stroke-width="1" stroke-dasharray="5 5"/>

  <!-- ==================== BOTTOM CARD: PASS BACK (.eg-ticket-back) ==================== -->
  <g mask="url(#stubMaskBack)">
    <rect x="${cardX}" y="${backY}" width="${cardW}" height="${cardH}" rx="28" fill="url(#ticketBack)"/>
    <rect x="${cardX + 1}" y="${backY + 1}" width="${cardW - 2}" height="${cardH - 2}" rx="27" fill="none" stroke="#67e8f9" stroke-opacity="0.35" stroke-width="1.5"/>
    <rect x="${cardX + 14}" y="${backY + 14}" width="${cardW - 28}" height="${cardH - 28}" rx="20" fill="none" stroke="#a5f3fc" stroke-opacity="0.12" stroke-width="1"/>

    <text x="${cardX + 46}" y="${backY + 70}" font-family="monospace" font-size="12" font-weight="700" letter-spacing="2.6" fill="#a5f3fc">VENUE CHECK-IN</text>
    ${backNameSvg}
    <text x="${cardX + 46}" y="${backMetaY}" font-family="sans-serif" font-size="13.5" fill="#94a3b8">Present this QR &amp; your valid Student / College ID card</text>
    <text x="${cardX + 46}" y="${backMetaY + 20}" font-family="sans-serif" font-size="13.5" fill="#94a3b8">at the UDCS Kalina arrival desk (09:00 AM onwards).</text>
    <text x="${cardX + 46}" y="${backMetaY + 52}" font-family="sans-serif" font-size="13" font-weight="700" fill="#a5f3fc">Ready for check-in · 1 Pass covers all events</text>

    ${backSlotsSvg}

    <text x="${cardX + 46}" y="${backY + cardH - 36}" font-family="monospace" font-size="11" fill="#64748b">${escapeXml(input.email.slice(0, 40))}</text>

    <!-- Crisp white QR panel -->
    <rect x="${qrBoxX}" y="${qrBoxY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="18" fill="#ffffff"/>
    ${qrModulesSvg}
    <text x="${qrBoxX + qrBoxSize / 2}" y="${qrBoxY + qrBoxSize + 28}" text-anchor="middle" font-family="monospace" font-size="10" fill="#94a3b8">${escapeXml(code)}</text>
  </g>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
