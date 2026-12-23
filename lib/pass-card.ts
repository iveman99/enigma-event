import "server-only";
import fs from "node:fs";
import path from "node:path";
import { parse as parseOpentypeFont, type Font } from "opentype.js";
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
let cachedFonts: { regular: Font; semibold: Font; bold: Font; extrabold: Font } | null = null;

function parseWoff(buf: Buffer): Font {
  return parseOpentypeFont(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
}

function getFonts() {
  if (!cachedFonts) {
    const regular = parseWoff(
      fs.readFileSync(path.join(process.cwd(), "node_modules", "@fontsource", "inter", "files", "inter-latin-400-normal.woff"))
    );
    const semibold = parseWoff(
      fs.readFileSync(path.join(process.cwd(), "node_modules", "@fontsource", "inter", "files", "inter-latin-600-normal.woff"))
    );
    const bold = parseWoff(
      fs.readFileSync(path.join(process.cwd(), "node_modules", "@fontsource", "inter", "files", "inter-latin-700-normal.woff"))
    );
    const extrabold = parseWoff(
      fs.readFileSync(path.join(process.cwd(), "node_modules", "@fontsource", "inter", "files", "inter-latin-800-normal.woff"))
    );
    cachedFonts = { regular, semibold, bold, extrabold };
  }
  return cachedFonts;
}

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

function sanitizeText(value: string): string {
  // Keep basic/extended Latin printable chars & replace unsupported glyphs safely
  return value.replace(/[^\u0020-\u007e\u00a0-\u024f\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u20b9]/g, " ");
}

function textPath(
  font: Font,
  rawText: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  options?: {
    align?: "left" | "center" | "right";
    letterSpacing?: number;
    opacity?: number;
    transform?: string;
  }
): string {
  const text = sanitizeText(rawText);
  if (!text) return "";
  const ls = options?.letterSpacing ?? 0;
  const width = font.getAdvanceWidth(text, size, ls ? { letterSpacing: ls } : undefined);
  let startX = x;
  if (options?.align === "center") startX = x - width / 2;
  else if (options?.align === "right") startX = x - width;

  const d = font.getPath(text, startX, y, size, ls ? { letterSpacing: ls } : undefined).toPathData(2);
  if (!d) return "";
  const opacityAttr = options?.opacity !== undefined ? ` fill-opacity="${options.opacity}"` : "";
  const transformAttr = options?.transform ? ` transform="${options.transform}"` : "";
  return `<path d="${d}" fill="${fill}"${opacityAttr}${transformAttr}/>`;
}

function wrapLines(text: string, font: Font, size: number, maxWidthPx: number, maxLines: number): string[] {
  const words = sanitizeText(text).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.getAdvanceWidth(candidate, size) <= maxWidthPx) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) break;
      let w = word;
      while (w.length > 3 && font.getAdvanceWidth(w + "...", size) > maxWidthPx) {
        w = w.slice(0, -1);
      }
      current = w !== word ? w + "..." : word;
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
 * Generates a two-face PNG Techfest Day Pass matching the website's flip ticket
 * (`.eg-ticket-front` + `.eg-ticket-back`), converting every string into pure SVG
 * vector paths with bundled Inter WOFF fonts so serverless Linux never renders tofu boxes.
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
  const { regular, semibold, bold, extrabold } = getFonts();

  // Brand pill text centered precisely between MU (right edge cardX+86) and UDCS (left edge cardX+224)
  const wordmarkCenter = cardX + 155;
  const enigmaW = extrabold.getAdvanceWidth("ENIGMA ", 16, { letterSpacing: 0.08 });
  const twoZeroW = bold.getAdvanceWidth("2.0", 12, { letterSpacing: 0.05 });
  const totalBrandW = enigmaW + twoZeroW;
  const brandStartX = wordmarkCenter - totalBrandW / 2;

  // Front face text wrapping (width up to 540px clear of watermark visual zone)
  const nameLines = wrapLines(input.name || "Participant", extrabold, 38, 660, 2);
  const nameStartY = frontY + (nameLines.length > 1 ? 198 : 216);
  const nameSvg = nameLines
    .map((line, idx) => textPath(extrabold, line, cardX + 46, nameStartY + idx * 46, 38, "#0b2130"))
    .join("");

  const roleSubtitle = input.teamName?.trim()
    ? `${input.roleLabel.toUpperCase()}  ·  TEAM ${input.teamName.trim().toUpperCase()}`
    : input.roleLabel === "Team Leader"
      ? "YOUR ENTRY TO ENIGMA"
      : "TEAM PARTICIPANT";

  const eventsText = input.events.map((e) => e.title).join(" · ") || "Enigma 2.0";
  const eventsLines = wrapLines(eventsText, semibold, 18, 660, 2);
  const eventsStartY = nameStartY + (nameLines.length - 1) * 46 + 42;
  const eventsSvg = eventsLines
    .map((line, idx) => textPath(semibold, line, cardX + 46, eventsStartY + idx * 25, 18, "#38717c"))
    .join("");

  // Back face name & slots (left column bounded to 468px before QR box at cardX+548)
  const backNameLines = wrapLines(input.name || "Participant", bold, 28, 468, 2);
  const backNameSize = backNameLines.length > 1 ? 24 : 28;
  const backNameStartY = backY + (backNameLines.length > 1 ? 114 : 122);
  const backNameSvg = backNameLines
    .map((line, idx) => textPath(bold, line, cardX + 46, backNameStartY + idx * 30, backNameSize, "#ffffff"))
    .join("");
  const backMetaY = backNameStartY + (backNameLines.length - 1) * 30 + 36;

  const backSlotsSvg = input.events
    .slice(0, 3)
    .map((ev, idx) =>
      textPath(regular, `${ev.title} · ${ev.slot}`, cardX + 46, backMetaY + 86 + idx * 22, 12.5, "#9bd5e0")
    )
    .join("");

  const qrBoxX = cardX + 548;
  const qrBoxY = backY + 74;
  const qrBoxSize = 236;
  const qrModulesSvg = buildQrRects(code, qrBoxX, qrBoxY, qrBoxSize, 16);

  const muImgSvg = muUri
    ? `<image href="${muUri}" x="${cardX + 58}" y="${frontY + 41}" width="26" height="32" preserveAspectRatio="xMidYMid meet"/>`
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

  <!-- ==================== TOP CARD: PASS FRONT ==================== -->
  <g mask="url(#stubMaskFront)">
    <rect x="${cardX}" y="${frontY}" width="${cardW}" height="${cardH}" rx="28" fill="url(#ticketFront)"/>
    <rect x="${cardX + 14}" y="${frontY + 14}" width="${cardW - 28}" height="${cardH - 28}" rx="20" fill="none" stroke="#164a59" stroke-opacity="0.16" stroke-width="1.5"/>

    <!-- Giant tilted "E" watermark -->
    ${textPath(extrabold, "E", cardX + cardW - 150, frontY + 286, 280, "#169faf", { opacity: 0.10, transform: `rotate(-15 ${cardX + cardW - 100} ${frontY + 210})` })}

    <!-- Brand badge lockup -->
    <rect x="${cardX + 46}" y="${frontY + 34}" width="222" height="46" rx="23" fill="#091526" stroke="#67e8f9" stroke-opacity="0.35" stroke-width="1"/>
    ${muImgSvg}
    ${textPath(extrabold, "ENIGMA ", brandStartX, frontY + 62, 16, "#ffffff", { letterSpacing: 0.08 })}
    ${textPath(bold, "2.0", brandStartX + enigmaW, frontY + 62, 12, "#ffc13b", { letterSpacing: 0.05 })}
    ${udcsImgSvg}

    <!-- Confirmed pill -->
    <rect x="${cardX + cardW - 168}" y="${frontY + 42}" width="122" height="30" rx="15" fill="none" stroke="#10384a" stroke-opacity="0.28" stroke-width="1.2"/>
    ${textPath(bold, "CONFIRMED", cardX + cardW - 107, frontY + 61, 11, "#0b2130", { align: "center", letterSpacing: 0.16 })}

    <!-- Role & Participant Name -->
    ${textPath(bold, roleSubtitle.slice(0, 52), cardX + 46, frontY + 158, 12, "#38717c", { letterSpacing: 0.18 })}
    ${nameSvg}
    ${eventsSvg}

    <!-- Footer Bar -->
    <line x1="${cardX + 46}" y1="${frontY + cardH - 68}" x2="${cardX + cardW - 46}" y2="${frontY + cardH - 68}" stroke="#10384a" stroke-opacity="0.16" stroke-width="1"/>
    ${textPath(bold, "16 JANUARY 2027", cardX + 46, frontY + cardH - 38, 12, "#0b2130", { letterSpacing: 0.12 })}
    ${textPath(bold, "UDCS · UNIVERSITY OF MUMBAI", cardX + cardW - 46, frontY + cardH - 38, 12, "#0b2130", { align: "right", letterSpacing: 0.12 })}
  </g>

  <!-- Center seam label -->
  <line x1="60" y1="490" x2="290" y2="490" stroke="#1f354d" stroke-width="1" stroke-dasharray="5 5"/>
  ${textPath(bold, "FLIP SIDE · GATE CHECK-IN QR", 450, 494, 11, "#67e8f9", { align: "center", letterSpacing: 0.2 })}
  <line x1="610" y1="490" x2="840" y2="490" stroke="#1f354d" stroke-width="1" stroke-dasharray="5 5"/>

  <!-- ==================== BOTTOM CARD: PASS BACK ==================== -->
  <g mask="url(#stubMaskBack)">
    <rect x="${cardX}" y="${backY}" width="${cardW}" height="${cardH}" rx="28" fill="url(#ticketBack)"/>
    <rect x="${cardX + 1}" y="${backY + 1}" width="${cardW - 2}" height="${cardH - 2}" rx="27" fill="none" stroke="#67e8f9" stroke-opacity="0.35" stroke-width="1.5"/>
    <rect x="${cardX + 14}" y="${backY + 14}" width="${cardW - 28}" height="${cardH - 28}" rx="20" fill="none" stroke="#a5f3fc" stroke-opacity="0.12" stroke-width="1"/>

    ${textPath(bold, "VENUE CHECK-IN", cardX + 46, backY + 70, 12, "#a5f3fc", { letterSpacing: 0.2 })}
    ${backNameSvg}
    ${textPath(regular, "Present this QR & your valid Student / College ID card", cardX + 46, backMetaY, 13.5, "#94a3b8")}
    ${textPath(regular, "at the UDCS Kalina arrival desk (09:00 AM onwards).", cardX + 46, backMetaY + 20, 13.5, "#94a3b8")}
    ${textPath(bold, "Ready for check-in · 1 Pass covers all events", cardX + 46, backMetaY + 52, 13, "#a5f3fc")}

    ${backSlotsSvg}

    ${textPath(regular, input.email.slice(0, 42), cardX + 46, backY + cardH - 36, 11.5, "#64748b")}

    <!-- Crisp white QR panel -->
    <rect x="${qrBoxX}" y="${qrBoxY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="18" fill="#ffffff"/>
    ${qrModulesSvg}
    ${textPath(regular, code, qrBoxX + qrBoxSize / 2, qrBoxY + qrBoxSize + 28, 9.5, "#94a3b8", { align: "center" })}
  </g>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
