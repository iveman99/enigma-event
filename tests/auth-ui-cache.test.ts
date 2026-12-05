import { describe, expect, it } from "vitest";
import {
  AUTH_SESSION_REVALIDATE_COOLDOWN_MS,
  AUTH_UI_CACHE_MAX_AGE_MS,
  clearAuthUiCache,
  isSessionCheckFresh,
  readAuthUiCache,
  writeAuthUiCache,
  type AuthUiCacheEntry,
} from "@/lib/auth-ui-cache";

function createMemoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
    removeItem(key: string) {
      data.delete(key);
    },
  };
}

const sampleEntry: AuthUiCacheEntry = {
  user: {
    id: "user-123",
    name: "Veman Chippa",
    firstName: "Veman",
    lastName: "Chippa",
    email: "veman@enigmaudcs.in",
    phone: "+919876543210",
    college: "UDCS",
    department: "MSc CS",
    course: "MSc CS",
    year: "2",
    prn: "1234",
    provider: "manual",
    emailVerified: true,
    phoneVerified: false,
    isProfileComplete: true,
    hasIdCard: true,
    isRegistrationReady: true,
    signedInAt: "2026-12-05T14:00:00Z",
  },
  registrations: [],
  terminalAccess: true,
  checkedAt: 1_000_000,
};

describe("auth UI session cache", () => {
  it("hydrates valid cached entries within TTL", () => {
    const storage = createMemoryStorage();
    writeAuthUiCache(sampleEntry, storage);

    const hydrated = readAuthUiCache(sampleEntry.checkedAt + 60_000, storage);
    expect(hydrated).toEqual(sampleEntry);
  });

  it("evicts expired entries past AUTH_UI_CACHE_MAX_AGE_MS", () => {
    const storage = createMemoryStorage();
    writeAuthUiCache(sampleEntry, storage);

    const expired = readAuthUiCache(
      sampleEntry.checkedAt + AUTH_UI_CACHE_MAX_AGE_MS + 1,
      storage
    );
    expect(expired).toBeNull();
    expect(readAuthUiCache(sampleEntry.checkedAt, storage)).toBeNull();
  });

  it("clears cached entry explicitly on sign out / unauthenticated response", () => {
    const storage = createMemoryStorage();
    writeAuthUiCache(sampleEntry, storage);
    clearAuthUiCache(storage);

    expect(readAuthUiCache(sampleEntry.checkedAt + 1000, storage)).toBeNull();
  });

  it("handles corrupt storage gracefully", () => {
    const storage = createMemoryStorage();
    storage.setItem("enigma_auth_ui_cache_v1", "{bad-json");
    expect(readAuthUiCache(Date.now(), storage)).toBeNull();
  });

  it("evaluates session revalidation cooldown window accurately", () => {
    const base = 2_000_000;
    expect(isSessionCheckFresh(0, base)).toBe(false);
    expect(isSessionCheckFresh(base - 10_000, base)).toBe(true);
    expect(
      isSessionCheckFresh(base - AUTH_SESSION_REVALIDATE_COOLDOWN_MS + 1, base)
    ).toBe(true);
    expect(
      isSessionCheckFresh(base - AUTH_SESSION_REVALIDATE_COOLDOWN_MS, base)
    ).toBe(false);
  });
});
