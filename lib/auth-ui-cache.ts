import type { OperativeUser } from "./authContext";
import type { EventRegistration } from "./registration";

const STORAGE_KEY = "enigma_auth_ui_cache_v1";

/** How long a cached UI session is hydrated immediately on hard reload without waiting for network. */
export const AUTH_UI_CACHE_MAX_AGE_MS = 5 * 60 * 1000;

/** How long a verified session is treated as fresh so alt-tabs/navigations don't re-poll /api/auth/session. */
export const AUTH_SESSION_REVALIDATE_COOLDOWN_MS = 2 * 60 * 1000;

export interface AuthUiCacheEntry {
  user: OperativeUser;
  registrations: EventRegistration[];
  terminalAccess: boolean;
  checkedAt: number;
}

function getStorage(storage?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null) {
  if (storage !== undefined) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function readAuthUiCache(
  now = Date.now(),
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null
): AuthUiCacheEntry | null {
  const store = getStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUiCacheEntry>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.user ||
      typeof parsed.user.id !== "string" ||
      typeof parsed.checkedAt !== "number"
    ) {
      store.removeItem(STORAGE_KEY);
      return null;
    }
    if (now - parsed.checkedAt > AUTH_UI_CACHE_MAX_AGE_MS || parsed.checkedAt > now + 60_000) {
      store.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      user: parsed.user,
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
      terminalAccess: parsed.terminalAccess === true,
      checkedAt: parsed.checkedAt,
    };
  } catch {
    return null;
  }
}

export function writeAuthUiCache(
  entry: AuthUiCacheEntry,
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null
): void {
  const store = getStorage(storage);
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore quota/private-browsing storage errors.
  }
}

export function clearAuthUiCache(
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null
): void {
  const store = getStorage(storage);
  if (!store) return;
  try {
    store.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
}

export function isSessionCheckFresh(lastCheckedAt: number, now = Date.now()): boolean {
  if (lastCheckedAt <= 0) return false;
  return now - lastCheckedAt < AUTH_SESSION_REVALIDATE_COOLDOWN_MS;
}
