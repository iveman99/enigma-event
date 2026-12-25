import { describe, expect, it } from "vitest";
import {
  clearAllFormDrafts,
  clearAuthDraft,
  clearRegistrationDraft,
  FORM_DRAFT_MAX_AGE_MS,
  readAuthDraft,
  readRegistrationDraft,
  writeAuthDraft,
  writeRegistrationDraft,
} from "@/lib/form-draft-cache";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

describe("form draft auto-save cache", () => {
  it("persists registration drafts per user and event across close/back/reload", () => {
    const store = createMemoryStorage();
    const now = 1_700_000_000_000;

    writeRegistrationDraft(
      "user-1",
      "fifa-addicts",
      {
        step: 2,
        teamName: "Team Phantom",
        members: [],
        iglNameInput: "Aryan Palekar",
        iglContactInput: "+918928221297",
        iglEmailInput: "aryan@example.com",
        iglGameId: "5123456789",
        player2Name: "Vikram",
        player2Email: "vikram@example.com",
        player3Name: "Karan",
        player3Email: "karan@example.com",
        player4Name: "",
        player4Email: "",
        confirmed: true,
        paid: false,
        receipt: "",
        reference: "",
        entryId: null,
      },
      now,
      store
    );

    const restored = readRegistrationDraft("user-1", "fifa-addicts", now + 5_000, store);
    expect(restored).toMatchObject({
      step: 2,
      teamName: "Team Phantom",
      iglNameInput: "Aryan Palekar",
      iglContactInput: "+918928221297",
      iglGameId: "5123456789",
      player2Name: "Vikram",
      player3Name: "Karan",
      confirmed: true,
    });

    // Separate user or separate event remains isolated
    expect(readRegistrationDraft("user-2", "fifa-addicts", now + 5_000, store)).toBeNull();
    expect(readRegistrationDraft("user-1", "blind-dates", now + 5_000, store)).toBeNull();

    // Clears cleanly after submit
    clearRegistrationDraft("user-1", "fifa-addicts", store);
    expect(readRegistrationDraft("user-1", "fifa-addicts", now + 5_000, store)).toBeNull();
  });

  it("clamps restored step back to 1 when profile confirmation wasn't checked and expires stale drafts", () => {
    const store = createMemoryStorage();
    const now = 1_700_000_000_000;

    writeRegistrationDraft(
      "user-1",
      "blind-dates",
      {
        step: 3,
        teamName: "Cipher Crew",
        members: [{ name: "Rohan", email: "rohan@example.com", phone: "+919876543210", college: "UDCS" }],
        iglNameInput: null,
        iglContactInput: null,
        iglEmailInput: null,
        iglGameId: "",
        player2Name: "",
        player2Email: "",
        player3Name: "",
        player3Email: "",
        player4Name: "",
        player4Email: "",
        confirmed: false,
        paid: true,
        receipt: "",
        reference: "123456",
        entryId: null,
      },
      now,
      store
    );

    const restored = readRegistrationDraft("user-1", "blind-dates", now + 1000, store);
    expect(restored?.step).toBe(1);
    expect(restored?.paid).toBe(false);
    expect(restored?.teamName).toBe("Cipher Crew");

    expect(
      readRegistrationDraft("user-1", "blind-dates", now + FORM_DRAFT_MAX_AGE_MS + 1, store)
    ).toBeNull();
  });

  it("persists auth/profile form drafts and clears all drafts on sign-out", () => {
    const store = createMemoryStorage();
    const now = 1_700_000_000_000;

    writeAuthDraft(
      "user-1",
      {
        mode: "signup",
        firstName: "Aryan",
        lastName: "Palekar",
        email: "aryan@example.com",
        phone: "+918928221297",
        college: "University of Mumbai",
        course: "MSc CS",
        year: "First Year",
        profileStep: 2,
      },
      now,
      store
    );
    writeRegistrationDraft(
      "user-1",
      "fifa-addicts",
      {
        step: 1,
        teamName: "Alpha",
        members: [],
        iglNameInput: null,
        iglContactInput: null,
        iglEmailInput: null,
        iglGameId: "99887766",
        player2Name: "",
        player2Email: "",
        player3Name: "",
        player3Email: "",
        player4Name: "",
        player4Email: "",
        confirmed: false,
        paid: false,
        receipt: "",
        reference: "",
        entryId: null,
      },
      now,
      store
    );

    expect(readAuthDraft("user-1", now + 1000, store)?.college).toBe("University of Mumbai");
    clearAllFormDrafts(store);
    expect(readAuthDraft("user-1", now + 1000, store)).toBeNull();
    expect(readRegistrationDraft("user-1", "fifa-addicts", now + 1000, store)).toBeNull();

    writeAuthDraft(
      "guest",
      {
        mode: "signin",
        firstName: "",
        lastName: "",
        email: "guest@example.com",
        phone: "",
        college: "",
        course: "",
        year: "",
        profileStep: 1,
      },
      now,
      store
    );
    expect(readAuthDraft("guest", now + 1000, store)?.email).toBe("guest@example.com");
    clearAuthDraft("guest", store);
    expect(readAuthDraft("guest", now + 1000, store)).toBeNull();
  });
});
