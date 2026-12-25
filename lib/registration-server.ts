import "server-only";
import { createClient } from "@supabase/supabase-js";
import { AuthConfigurationError, getSupabaseConfig } from "./supabase/config";
import { AuthHttpError } from "./auth/http";
import { requireVerifiedSession } from "./auth/profile";
import { isAuthorisedOrganiserEmail } from "./organisers";
import type { PaymentSettings } from "./registration";

export const DOCUMENT_BUCKET = "enigma-documents";
export function serviceClient() {
  const { url } = getSupabaseConfig();
  if (!process.env.SUPABASE_SECRET_KEY) throw new AuthConfigurationError("Missing service key");
  return createClient(url, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
export async function requireOrganiser() {
  const session = await requireVerifiedSession();
  if (!isAuthorisedOrganiserEmail(session.user.email)) {
    throw new AuthHttpError(403, "This terminal is strictly restricted to authorised ENIGMA organisers.", "not_authorised_organiser");
  }
  const service = serviceClient();
  const { data, error } = await service.from("organisers").select("user_id").eq("user_id", session.user.id).maybeSingle();
  if (error) throw new AuthHttpError(503, "The organiser dashboard is being connected.");
  if (!data) throw new AuthHttpError(403, "This account does not have organiser access.");
  return { ...session, service };
}
export type TerminalAccessState =
  | { allowed: true }
  | { allowed: false; reason: "unauthenticated" | "forbidden" | "unavailable" };

export async function getAuthorisedOrganiserAccess(): Promise<TerminalAccessState> {
  try {
    await requireOrganiser();
    return { allowed: true };
  } catch (error) {
    if (error instanceof AuthHttpError) {
      if (error.status === 401) return { allowed: false, reason: "unauthenticated" };
      if (error.status === 403) return { allowed: false, reason: "forbidden" };
    }
    return { allowed: false, reason: "unavailable" };
  }
}
export async function signedDocument(path: string) {
  const { data, error } = await serviceClient().storage.from(DOCUMENT_BUCKET).createSignedUrl(path, 120);
  if (error || !data) throw new AuthHttpError(503, "The image couldn't be opened. Please try again.");
  return data.signedUrl;
}
async function safeSignedUrl(path: string | null | undefined): Promise<string | null> {
  if (!path) return null;
  try {
    return await signedDocument(path);
  } catch {
    return null;
  }
}

export async function paymentSettings(): Promise<PaymentSettings> {
  const { data, error } = await serviceClient().from("payment_settings").select("*").eq("id", true).single();
  if (error || !data) throw new AuthHttpError(503, "Event registrations are being connected. Please try again later.");
  const rawEventQrs =
    data.event_qr_paths && typeof data.event_qr_paths === "object"
      ? (data.event_qr_paths as Record<string, string>)
      : {};
  const cleanEventQrPaths: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawEventQrs)) {
    if (typeof v === "string" && v.trim()) {
      cleanEventQrPaths[k] = v.trim();
    }
  }
  const entries = Object.entries(cleanEventQrPaths);
  const [qrUrl, ...signedEventUrls] = await Promise.all([
    safeSignedUrl(data.qr_path),
    ...entries.map(([, p]) => safeSignedUrl(p)),
  ]);
  const eventQrUrls: Record<string, string | null> = {};
  entries.forEach(([k], idx) => {
    eventQrUrls[k] = signedEventUrls[idx] ?? null;
  });
  return {
    enabled: data.enabled,
    payee: data.payee,
    upiId: data.upi_id,
    qrPath: data.qr_path,
    qrUrl,
    eventQrPaths: cleanEventQrPaths,
    eventQrUrls,
    events: data.open_events,
  };
}
export async function limitUploads(userId: string) {
  const { data, error } = await serviceClient().rpc("consume_auth_rate_limit", { p_key: `upload:${userId}`, p_limit: 12, p_window_seconds: 86400 });
  if (error) throw new AuthHttpError(503, "Uploads are temporarily unavailable.");
  if (!data) throw new AuthHttpError(429, "Today's upload limit has been reached. Contact the organising team for help.");
}
