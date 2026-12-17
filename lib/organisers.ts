import "server-only";

/**
 * Authoritative server-side allowlist for the ENIGMA 2.0 Organiser Terminal (/terminal).
 * Never import this module into client components; only exact verified matches are permitted.
 */
export const AUTHORISED_ORGANISER_EMAILS = [
  "veman@enigmaudcs.in",
  "deeksha@enigmaudcs.in",
  "mayur@enigmaudcs.in",
  "priyanka@enigmaudcs.in",
  "aditya@enigmaudcs.in",
] as const;

const ORGANISER_EMAIL_SET: ReadonlySet<string> = new Set(AUTHORISED_ORGANISER_EMAILS);

export function isAuthorisedOrganiserEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ORGANISER_EMAIL_SET.has(email.trim().toLowerCase());
}
