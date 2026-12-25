export const FORM_DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const REG_PREFIX = "enigma_reg_draft_v1:";
const AUTH_PREFIX = "enigma_auth_draft_v1:";

export interface RegistrationDraftMember {
  name: string;
  email: string;
  phone: string;
  college: string;
}

export interface RegistrationDraft {
  step: number;
  teamName: string;
  members: RegistrationDraftMember[];
  iglNameInput: string | null;
  iglContactInput: string | null;
  iglEmailInput: string | null;
  iglGameId: string;
  player2Name: string;
  player2Email: string;
  player3Name: string;
  player3Email: string;
  player4Name: string;
  player4Email: string;
  confirmed: boolean;
  paid: boolean;
  receipt: string;
  reference: string;
  entryId?: string | null;
  updatedAt: number;
}

export interface AuthFormDraft {
  mode: "signup" | "signin";
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  year: string;
  profileStep: number;
  updatedAt: number;
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

function getLocalStore(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function regKey(userId: string, eventId: string) {
  return `${REG_PREFIX}${userId}:${eventId}`;
}

function authKey(scopeId: string) {
  return `${AUTH_PREFIX}${scopeId || "guest"}`;
}

export function readRegistrationDraft(
  userId: string | undefined | null,
  eventId: string,
  now = Date.now(),
  storage?: StorageLike | null
): RegistrationDraft | null {
  if (!userId || !eventId) return null;
  const store = getLocalStore(storage);
  if (!store) return null;
  const key = regKey(userId, eventId);
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RegistrationDraft>;
    if (!parsed || typeof parsed !== "object" || typeof parsed.updatedAt !== "number") {
      store.removeItem(key);
      return null;
    }
    if (now - parsed.updatedAt > FORM_DRAFT_MAX_AGE_MS || parsed.updatedAt > now + 60_000) {
      store.removeItem(key);
      return null;
    }
    const rawStep = typeof parsed.step === "number" ? parsed.step : 1;
    const confirmed = parsed.confirmed === true;
    const safeStep = rawStep >= 2 && rawStep <= 3 && confirmed ? rawStep : 1;

    return {
      step: safeStep,
      teamName: typeof parsed.teamName === "string" ? parsed.teamName : "",
      members: Array.isArray(parsed.members)
        ? parsed.members.slice(0, 3).map((m) => ({
            name: typeof m?.name === "string" ? m.name : "",
            email: typeof m?.email === "string" ? m.email : "",
            phone: typeof m?.phone === "string" ? m.phone : "",
            college: typeof m?.college === "string" ? m.college : "",
          }))
        : [],
      iglNameInput: typeof parsed.iglNameInput === "string" ? parsed.iglNameInput : null,
      iglContactInput: typeof parsed.iglContactInput === "string" ? parsed.iglContactInput : null,
      iglEmailInput: typeof parsed.iglEmailInput === "string" ? parsed.iglEmailInput : null,
      iglGameId: typeof parsed.iglGameId === "string" ? parsed.iglGameId : "",
      player2Name: typeof parsed.player2Name === "string" ? parsed.player2Name : "",
      player2Email: typeof parsed.player2Email === "string" ? parsed.player2Email : "",
      player3Name: typeof parsed.player3Name === "string" ? parsed.player3Name : "",
      player3Email: typeof parsed.player3Email === "string" ? parsed.player3Email : "",
      player4Name: typeof parsed.player4Name === "string" ? parsed.player4Name : "",
      player4Email: typeof parsed.player4Email === "string" ? parsed.player4Email : "",
      confirmed,
      paid: confirmed && parsed.paid === true,
      receipt: typeof parsed.receipt === "string" ? parsed.receipt : "",
      reference: typeof parsed.reference === "string" ? parsed.reference : "",
      entryId: typeof parsed.entryId === "string" ? parsed.entryId : null,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function writeRegistrationDraft(
  userId: string | undefined | null,
  eventId: string,
  draft: Omit<RegistrationDraft, "updatedAt">,
  now = Date.now(),
  storage?: StorageLike | null
): void {
  if (!userId || !eventId) return;
  const store = getLocalStore(storage);
  if (!store) return;

  const hasContent =
    Boolean(draft.teamName.trim()) ||
    draft.members.length > 0 ||
    draft.iglNameInput !== null ||
    draft.iglContactInput !== null ||
    draft.iglEmailInput !== null ||
    Boolean(draft.iglGameId.trim()) ||
    Boolean(draft.player2Name.trim()) ||
    Boolean(draft.player2Email.trim()) ||
    Boolean(draft.player3Name.trim()) ||
    Boolean(draft.player3Email.trim()) ||
    Boolean(draft.player4Name.trim()) ||
    Boolean(draft.player4Email.trim()) ||
    draft.confirmed ||
    Boolean(draft.receipt) ||
    Boolean(draft.reference.trim()) ||
    draft.step > 1;

  const key = regKey(userId, eventId);
  try {
    if (!hasContent) {
      store.removeItem(key);
      return;
    }
    store.setItem(key, JSON.stringify({ ...draft, updatedAt: now }));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearRegistrationDraft(
  userId: string | undefined | null,
  eventId: string,
  storage?: StorageLike | null
): void {
  if (!userId || !eventId) return;
  const store = getLocalStore(storage);
  if (!store) return;
  try {
    store.removeItem(regKey(userId, eventId));
  } catch {
    // Ignore errors
  }
}

export function readAuthDraft(
  scopeId: string | undefined | null,
  now = Date.now(),
  storage?: StorageLike | null
): AuthFormDraft | null {
  const store = getLocalStore(storage);
  if (!store) return null;
  const key = authKey(scopeId || "guest");
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthFormDraft>;
    if (!parsed || typeof parsed !== "object" || typeof parsed.updatedAt !== "number") {
      store.removeItem(key);
      return null;
    }
    if (now - parsed.updatedAt > FORM_DRAFT_MAX_AGE_MS || parsed.updatedAt > now + 60_000) {
      store.removeItem(key);
      return null;
    }
    return {
      mode: parsed.mode === "signin" ? "signin" : "signup",
      firstName: typeof parsed.firstName === "string" ? parsed.firstName : "",
      lastName: typeof parsed.lastName === "string" ? parsed.lastName : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      college: typeof parsed.college === "string" ? parsed.college : "",
      course: typeof parsed.course === "string" ? parsed.course : "",
      year: typeof parsed.year === "string" ? parsed.year : "",
      profileStep: parsed.profileStep === 2 ? 2 : 1,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function writeAuthDraft(
  scopeId: string | undefined | null,
  draft: Omit<AuthFormDraft, "updatedAt">,
  now = Date.now(),
  storage?: StorageLike | null
): void {
  const store = getLocalStore(storage);
  if (!store) return;
  const key = authKey(scopeId || "guest");
  const hasContent =
    Boolean(draft.firstName.trim()) ||
    Boolean(draft.lastName.trim()) ||
    Boolean(draft.email.trim()) ||
    Boolean(draft.phone.trim()) ||
    Boolean(draft.college.trim()) ||
    Boolean(draft.course.trim()) ||
    Boolean(draft.year.trim()) ||
    draft.profileStep > 1;
  try {
    if (!hasContent) {
      store.removeItem(key);
      return;
    }
    store.setItem(key, JSON.stringify({ ...draft, updatedAt: now }));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearAuthDraft(
  scopeId: string | undefined | null,
  storage?: StorageLike | null
): void {
  const store = getLocalStore(storage);
  if (!store) return;
  try {
    store.removeItem(authKey(scopeId || "guest"));
  } catch {
    // Ignore errors
  }
}

export function clearAllFormDrafts(storage?: StorageLike | null): void {
  const store = getLocalStore(storage);
  if (!store) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && (k.startsWith(REG_PREFIX) || k.startsWith(AUTH_PREFIX))) {
        keys.push(k);
      }
    }
    for (const k of keys) store.removeItem(k);
  } catch {
    // Ignore errors
  }
}
