import { z } from "zod";

/**
 * Normalizes Indian and international phone inputs into E.164 format (`+<country><digits>`).
 * Defaults bare 10-digit Indian mobile numbers (and `0`- or `91`-prefixed variants) to `+91`.
 */
export function normalizePhoneNumber(value: string): string {
  const compact = value.trim().replace(/[\s().-]+/g, "");
  if (/^[6-9]\d{9}$/.test(compact)) return `+91${compact}`;
  if (/^0([6-9]\d{9})$/.test(compact)) return `+91${compact.slice(1)}`;
  if (/^91([6-9]\d{9})$/.test(compact)) return `+91${compact.slice(2)}`;
  if (/^\+910([6-9]\d{9})$/.test(compact)) return `+91${compact.slice(4)}`;
  return compact;
}

export const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .transform(normalizePhoneNumber)
  .pipe(
    z
      .string()
      .regex(
        /^\+[1-9]\d{7,14}$/,
        "Enter a valid 10-digit mobile number (e.g. 98765 43210) or include country code."
      )
  );
