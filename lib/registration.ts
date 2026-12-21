import { z } from "zod";

export const COMPETITIONS: ReadonlyArray<{
  id: "compile-vibes" | "blind-dates" | "decode-hunt" | "fifa-addicts";
  slug: string;
  title: string;
  min: number;
  max: number;
}> = [
  { id: "blind-dates", slug: "enigtron", title: "Enigtron", min: 1, max: 3 },
  { id: "compile-vibes", slug: "prompt-and-play", title: "Prompt & Play", min: 1, max: 3 },
  { id: "fifa-addicts", slug: "bges", title: "Battleground ENIGMA Series", min: 1, max: 4 },
  { id: "decode-hunt", slug: "the-last-key", title: "The Last Key", min: 1, max: 3 },
];

const EVENT_ALIASES: Record<string, (typeof COMPETITIONS)[number]["id"]> = {
  "compile-vibes": "compile-vibes",
  "prompt-and-play": "compile-vibes",
  "blind-dates": "blind-dates",
  "enigtron": "blind-dates",
  "decode-hunt": "decode-hunt",
  "the-last-key": "decode-hunt",
  "fifa-addicts": "fifa-addicts",
  "bges": "fifa-addicts",
  "battlegrounds-enigma-series": "fifa-addicts",
};

export function eventSlug(eventId: string) {
  return COMPETITIONS.find((e) => e.id === eventId)?.slug ?? eventId;
}

export function eventPath(eventId: string) {
  return `/events/${eventSlug(eventId)}`;
}

export function resolveEventId(slugOrId: string) {
  return EVENT_ALIASES[slugOrId.toLowerCase()] ?? null;
}
export const registrationSchema = z.object({
  eventId: z.enum(["compile-vibes", "blind-dates", "decode-hunt", "fifa-addicts"]),
  teamName: z.string().trim().max(80),
  members: z.array(z.object({ name: z.string().trim().min(2).max(160), email: z.email().max(254).transform(v => v.toLowerCase()), phone: z.string().trim().regex(/^\+[1-9][0-9]{7,14}$/, "Enter a phone number with country code, such as +919876543210."), college: z.string().trim().min(2).max(200) }).strict()).max(3),
  receiptPath: z.string().max(200),
  transactionReference: z.string().trim().regex(/^[0-9]{6,50}$/, "Enter a numeric transaction reference / UTR (6–50 digits)."),
  profileConfirmed: z.literal(true),
}).strict().superRefine((value, ctx) => {
  const event = COMPETITIONS.find(e => e.id === value.eventId)!;
  const size = value.members.length + 1;
  if (size < event.min || size > event.max) ctx.addIssue({ code: "custom", message: `This event needs ${event.min === event.max ? event.min : `${event.min}–${event.max}`} participants, including you.` });
  if (size > 1 && value.teamName.length < 2) ctx.addIssue({ code: "custom", message: "Please enter a team name." });
  if (new Set(value.members.map(m => m.email)).size !== value.members.length) ctx.addIssue({ code: "custom", message: "Each teammate needs a different email." });
});
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type PaymentStatus = "pending" | "approved" | "rejected" | "archived";
export interface EventRegistration {
  id: string; event_id: string; event_title: string; team_name: string; members: Array<{name: string; email: string; phone?: string; college: string}>;
  participant: { name: string; email: string; phone: string; college: string; course: string };
  amount: number; status: PaymentStatus; ticket_code: string | null; review_note: string;
  created_at: string; updated_at: string; version: number; transaction_reference: string;
  receipt_path: string; id_card_path: string;
}
export interface PaymentSettings { enabled: boolean; payee: string; upiId: string; qrUrl: string | null; qrPath?: string; events: string[] }
export const statusLabel = { pending: "Verifying payment", approved: "Registration confirmed", rejected: "Action needed", archived: "Registration cancelled" };
export function eventTitle(eventId: string, fallback = eventId) {
  return COMPETITIONS.find((e) => e.id === eventId)?.title ?? fallback;
}
export function entryFee(sizeOrEventId?: number | string, eventId?: string) {
  const target = typeof sizeOrEventId === "string" ? sizeOrEventId : eventId;
  if (target === "blind-dates" || target === "enigtron") return 199;
  return 149;
}
export const MAX_ACTIVE_EVENTS_PER_USER = 3;
export const OVERLAPPING_EVENT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["compile-vibes", "fifa-addicts"],
];
export function registrationConflict(
  eventId: string,
  registrations: ReadonlyArray<Pick<EventRegistration, "event_id" | "status">>
): { kind: "overlap" | "limit"; message: string } | null {
  const activeOthers = registrations.filter(
    (r) => r.event_id !== eventId && (r.status === "pending" || r.status === "approved")
  );
  for (const [first, second] of OVERLAPPING_EVENT_PAIRS) {
    const partner = eventId === first ? second : eventId === second ? first : null;
    if (partner && activeOthers.some((r) => r.event_id === partner)) {
      return {
        kind: "overlap",
        message: `${eventTitle(partner)} runs at the same time as ${eventTitle(eventId)}. You can only register for one of these two events (max ${MAX_ACTIVE_EVENTS_PER_USER} events total).`,
      };
    }
  }
  if (activeOthers.length >= MAX_ACTIVE_EVENTS_PER_USER) {
    return {
      kind: "limit",
      message: `You can register for at most ${MAX_ACTIVE_EVENTS_PER_USER} events (Prompt & Play and Battleground ENIGMA Series run in overlapping slots).`,
    };
  }
  return null;
}
export function ownsUpload(path: string, userId: string, kind: "id" | "receipt") {
  return new RegExp(`^${userId}/${kind}/[a-f0-9-]{36}\\.jpg$`).test(path);
}
