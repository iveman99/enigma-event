import "server-only";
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
 * Generates a high-contrast 960x540 PNG Techfest Day Pass card with a scannable
 * `ENG27:<token>` Gate QR code ready to attach directly to approval emails.
 */
export async function generatePassCardPng(input: PassCardInput): Promise<Buffer> {
  const width = 960;
  const height = 540;
  const code = passCode(input.token);

  const nameLines = wrapLines(input.name || "Participant", 22, 2);
  const nameStartY = nameLines.length > 1 ? 182 : 198;
  const nameSvg = nameLines
    .map(
      (line, idx) =>
        `<text x="54" y="${nameStartY + idx * 44}" font-family="sans-serif" font-size="36" font-weight="700" fill="#ffffff">${escapeXml(line)}</text>`
    )
    .join("");

  const afterNameY = nameStartY + (nameLines.length - 1) * 44 + 34;
  const roleText = input.teamName?.trim()
    ? `${input.roleLabel.toUpperCase()}  |  TEAM: ${input.teamName.trim().toUpperCase().slice(0, 26)}`
    : input.roleLabel.toUpperCase();

  const eventsSummary = input.events.slice(0, 3);
  const eventsSvg = eventsSummary
    .map((ev, idx) => {
      const y = afterNameY + 56 + idx * 38;
      return (
        `<circle cx="62" cy="${y - 5}" r="4" fill="#71e5ec"/>` +
        `<text x="76" y="${y}" font-family="sans-serif" font-size="18" font-weight="700" fill="#eff6ff">${escapeXml(ev.title)}</text>` +
        `<text x="76" y="${y + 16}" font-family="monospace" font-size="11" fill="#8fa6c2">${escapeXml(ev.slot)}</text>`
      );
    })
    .join("");

  const qrBoxX = 620;
  const qrBoxY = 92;
  const qrBoxSize = 280;
  const qrModulesSvg = buildQrRects(code, qrBoxX, qrBoxY, qrBoxSize, 20);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07101f"/>
      <stop offset="60%" stop-color="#0b1a2e"/>
      <stop offset="100%" stop-color="#08111e"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#71e5ec"/>
      <stop offset="65%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#ffc13b"/>
    </linearGradient>
  </defs>

  <rect width="${width}" height="${height}" rx="28" fill="url(#bg)"/>
  <rect x="2" y="2" width="${width - 4}" height="${height - 4}" rx="26" fill="none" stroke="#243c57" stroke-width="2"/>
  <rect x="2" y="2" width="${width - 4}" height="8" rx="4" fill="url(#accent)"/>

  <!-- Header -->
  <text x="54" y="58" font-family="sans-serif" font-size="22" font-weight="800" letter-spacing="2" fill="#ffffff">ENIGMA <tspan fill="#ffc13b">2.0</tspan></text>
  <text x="54" y="80" font-family="monospace" font-size="11" letter-spacing="2" fill="#85e9ed">OFFICIAL TECHFEST DAY PASS</text>

  <rect x="372" y="38" width="198" height="30" rx="15" fill="#0d2a3d" stroke="#2f7e8e" stroke-width="1"/>
  <text x="471" y="57" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" letter-spacing="1.5" fill="#b5f9f5">16 JAN 2027 · KALINA</text>

  <line x1="54" y1="104" x2="574" y2="104" stroke="#1f354d" stroke-width="1"/>

  <!-- Participant -->
  <text x="54" y="138" font-family="monospace" font-size="11" letter-spacing="2" fill="#8fa6c2">PARTICIPANT</text>
  ${nameSvg}
  <text x="54" y="${afterNameY}" font-family="monospace" font-size="13" font-weight="700" letter-spacing="1.2" fill="#ffc13b">${escapeXml(roleText)}</text>

  <text x="54" y="${afterNameY + 28}" font-family="monospace" font-size="11" letter-spacing="2" fill="#8fa6c2">CONFIRMED EVENTS ON THIS PASS (${eventsSummary.length})</text>
  ${eventsSvg}

  <!-- Bottom Meta -->
  <line x1="54" y1="452" x2="574" y2="452" stroke="#1f354d" stroke-width="1"/>
  <text x="54" y="478" font-family="sans-serif" font-size="13" font-weight="700" fill="#d8e4f2">UDCS, University of Mumbai · Vidyanagari, Kalina</text>
  <text x="54" y="500" font-family="sans-serif" font-size="12" fill="#9fb2ca">Gate Check-in 09:00 AM · Valid Student / College ID card mandatory</text>

  <!-- Vertical Divider -->
  <line x1="596" y1="54" x2="596" y2="486" stroke="#1f354d" stroke-width="1.5" stroke-dasharray="6 6"/>

  <!-- Right QR Panel -->
  <text x="${qrBoxX + qrBoxSize / 2}" y="70" text-anchor="middle" font-family="monospace" font-size="12" font-weight="700" letter-spacing="2" fill="#85e9ed">GATE CHECK-IN QR</text>
  <rect x="${qrBoxX}" y="${qrBoxY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="18" fill="#ffffff"/>
  ${qrModulesSvg}
  <text x="${qrBoxX + qrBoxSize / 2}" y="402" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#eff6ff">One Pass · All Confirmed Events</text>
  <text x="${qrBoxX + qrBoxSize / 2}" y="424" text-anchor="middle" font-family="monospace" font-size="10" fill="#8fa6c2">${escapeXml(code)}</text>
  <text x="${qrBoxX + qrBoxSize / 2}" y="454" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#9fb2ca">Show this image at the entry desk</text>
  <text x="${qrBoxX + qrBoxSize / 2}" y="476" text-anchor="middle" font-family="monospace" font-size="10" fill="#647995">${escapeXml(input.email.slice(0, 34))}</text>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
