import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  listUsers: vi.fn(),
  roleData: null as { user_id: string } | null,
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({ auth: { getUser: mocks.getUser } }),
}));

vi.mock("@/components/enigma2/OrganiserDashboard", () => ({
  default: () => "ORGANISER_DASHBOARD_MOUNTED",
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: mocks.from,
    rpc: mocks.rpc,
    auth: { admin: { listUsers: mocks.listUsers } },
  }),
}));

import { AUTHORISED_ORGANISER_EMAILS, isAuthorisedOrganiserEmail } from "@/lib/organisers";
import { GET as accessCheck } from "@/app/api/organiser/access/route";
import { GET as organiserQueue, POST as organiserAction } from "@/app/api/organiser/route";
import { GET as checkInList, POST as checkInAction } from "@/app/api/organiser/check-in/route";
import OrganiserPage from "@/app/terminal/page";

const uid = "00000000-0000-4000-8000-000000000021";

function postRequest(url: string, body: unknown) {
  return new Request(url, {
    method: "POST",
    headers: { Origin: "http://localhost:3000", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.roleData = null;
  vi.stubEnv("APP_URL", "http://localhost:3000");
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-secret");
  mocks.listUsers.mockResolvedValue({ data: { users: [] }, error: null });
  mocks.from.mockImplementation((table: string) => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn(async () => ({ data: [], error: null })),
      maybeSingle: vi.fn(async () => ({
        data: table === "organisers" ? mocks.roleData : null,
        error: null,
      })),
      single: vi.fn(async () => ({
        data:
          table === "payment_settings"
            ? { enabled: false, payee: "", upi_id: "", qr_path: "", open_events: [] }
            : null,
        error: null,
      })),
    };
    return chain;
  });
});

describe("strict 5-account organiser allowlist", () => {
  it("allows only the 5 authorised @enigmaudcs.in emails (case-insensitive)", () => {
    expect(AUTHORISED_ORGANISER_EMAILS).toEqual([
      "veman@enigmaudcs.in",
      "deeksha@enigmaudcs.in",
      "mayur@enigmaudcs.in",
      "priyanka@enigmaudcs.in",
      "aditya@enigmaudcs.in",
    ]);

    for (const email of AUTHORISED_ORGANISER_EMAILS) {
      expect(isAuthorisedOrganiserEmail(email)).toBe(true);
      expect(isAuthorisedOrganiserEmail(`  ${email.toUpperCase()}  `)).toBe(true);
    }

    for (const disallowed of [
      "",
      null,
      undefined,
      "student@enigmaudcs.in",
      "diksha@enigmaudcs.in",
      "admin@enigmaudcs.in",
      "veman+admin@enigmaudcs.in",
      "veman@gmail.com",
      "organiser@example.com",
    ]) {
      expect(isAuthorisedOrganiserEmail(disallowed)).toBe(false);
    }
  });

  it("blocks non-allowlisted users from terminal APIs even if a stale row exists in public.organisers", async () => {
    mocks.roleData = { user_id: uid };
    mocks.getUser.mockResolvedValue({
      data: {
        user: {
          id: uid,
          email: "intruder@enigmaudcs.in",
          email_confirmed_at: "2026-12-05T10:00:00Z",
        },
      },
      error: null,
    });

    const accessBody = await (await accessCheck()).json();
    expect(accessBody).toEqual({ allowed: false });

    expect((await organiserQueue()).status).toBe(403);
    expect(
      (
        await organiserAction(
          postRequest("http://localhost:3000/api/organiser", {
            action: "review",
            id: uid,
            version: 1,
            decision: "approved",
            note: "",
          })
        )
      ).status
    ).toBe(403);
    expect((await checkInList()).status).toBe(403);
    expect(
      (
        await checkInAction(
          postRequest("http://localhost:3000/api/organiser/check-in", {
            action: "preview",
            code: "ENG-123",
          })
        )
      ).status
    ).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("blocks unverified allowlisted accounts and allowlisted accounts without DB organiser membership", async () => {
    mocks.roleData = { user_id: uid };
    mocks.getUser.mockResolvedValue({
      data: {
        user: {
          id: uid,
          email: "veman@enigmaudcs.in",
          email_confirmed_at: null,
        },
      },
      error: null,
    });
    expect((await organiserQueue()).status).toBe(403);

    mocks.roleData = null;
    mocks.getUser.mockResolvedValue({
      data: {
        user: {
          id: uid,
          email: "veman@enigmaudcs.in",
          email_confirmed_at: "2026-12-05T10:00:00Z",
        },
      },
      error: null,
    });
    expect((await organiserQueue()).status).toBe(403);
    expect(await (await accessCheck()).json()).toEqual({ allowed: false });
  });

  it("permits each of the 5 verified allowlisted accounts with public.organisers membership", async () => {
    mocks.roleData = { user_id: uid };
    for (const email of AUTHORISED_ORGANISER_EMAILS) {
      mocks.getUser.mockResolvedValue({
        data: {
          user: {
            id: uid,
            email,
            email_confirmed_at: "2026-12-05T10:00:00Z",
          },
        },
        error: null,
      });
      expect(await (await accessCheck()).json()).toEqual({ allowed: true });
      expect((await organiserQueue()).status).toBe(200);
      expect((await checkInList()).status).toBe(200);
    }
  });

  it("gates /terminal server-side so unauthorised visitors never mount the terminal workspace", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const unauthHtml = renderToStaticMarkup(await OrganiserPage());
    expect(unauthHtml).toContain("Authorised sign-in required");
    expect(unauthHtml).not.toContain("ORGANISER_DASHBOARD_MOUNTED");

    mocks.roleData = { user_id: uid };
    mocks.getUser.mockResolvedValue({
      data: {
        user: {
          id: uid,
          email: "random@gmail.com",
          email_confirmed_at: "2026-12-05T10:00:00Z",
        },
      },
      error: null,
    });
    const forbiddenHtml = renderToStaticMarkup(await OrganiserPage());
    expect(forbiddenHtml).toContain("Access denied");
    expect(forbiddenHtml).not.toContain("ORGANISER_DASHBOARD_MOUNTED");

    mocks.getUser.mockResolvedValue({
      data: {
        user: {
          id: uid,
          email: "priyanka@enigmaudcs.in",
          email_confirmed_at: "2026-12-05T10:00:00Z",
        },
      },
      error: null,
    });
    const allowedHtml = renderToStaticMarkup(await OrganiserPage());
    expect(allowedHtml).toContain("ORGANISER_DASHBOARD_MOUNTED");
  });
});

describe("database organiser allowlist migration", () => {
  it("prunes stale organisers and enforces exact confirmed allowlisted emails at trigger and RPC layers", async () => {
    const db = new PGlite();
    try {
      await db.exec(`
        create role anon; create role authenticated; create role service_role bypassrls;
        create schema auth; create schema storage;
        create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb not null default '{}');
        create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
        create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
        grant usage on schema public, auth to anon, authenticated, service_role;
      `);
      await db.exec(readFileSync(new URL("../supabase/migrations/202610290001_signup.sql", import.meta.url), "utf8"));
      await db.exec(readFileSync(new URL("../supabase/migrations/202610300001_registrations.sql", import.meta.url), "utf8"));
      await db.exec(readFileSync(new URL("../supabase/migrations/202610300002_festival_checkin.sql", import.meta.url), "utf8"));
      await db.exec(readFileSync(new URL("../supabase/migrations/202612040001_update_events_and_fees.sql", import.meta.url), "utf8"));

      const vemanId = "00000000-0000-4000-8000-000000000101";
      const deekshaId = "00000000-0000-4000-8000-000000000102";
      const mayurId = "00000000-0000-4000-8000-000000000103";
      const priyankaId = "00000000-0000-4000-8000-000000000104";
      const staleId = "00000000-0000-4000-8000-000000000199";
      const unverifiedPriyankaId = "00000000-0000-4000-8000-000000000198";

      await db.query(
        `insert into auth.users(id, email, email_confirmed_at) values
          ($1, 'veman@enigmaudcs.in', now()),
          ($2, 'Deeksha@enigmaudcs.in', now()),
          ($3, 'mayur@enigmaudcs.in', now()),
          ($4, 'priyanka@enigmaudcs.in', now()),
          ($5, 'oldadmin@gmail.com', now()),
          ($6, 'priyanka@enigmaudcs.in', null)`,
        [vemanId, deekshaId, mayurId, priyankaId, staleId, unverifiedPriyankaId]
      );
      await db.query("insert into public.organisers(user_id) values ($1), ($2)", [vemanId, staleId]);

      await db.exec(
        readFileSync(
          new URL("../supabase/migrations/202612050001_restrict_organiser_allowlist.sql", import.meta.url),
          "utf8"
        )
      );

      const { rows } = await db.query<{ user_id: string }>("select user_id from public.organisers order by user_id");
      expect(rows.map((r) => r.user_id)).toEqual([vemanId, deekshaId, mayurId, priyankaId]);

      await expect(
        db.query("insert into public.organisers(user_id) values ($1)", [staleId])
      ).rejects.toThrow(/UNAUTHORIZED_ORGANISER_EMAIL/);

      await expect(
        db.query("insert into public.organisers(user_id) values ($1)", [unverifiedPriyankaId])
      ).rejects.toThrow(/UNAUTHORIZED_ORGANISER_EMAIL/);

      const checks = await db.query<{ ok_veman: boolean; ok_stale: boolean }>(
        "select public.is_authorised_organiser($1) as ok_veman, public.is_authorised_organiser($2) as ok_stale",
        [vemanId, staleId]
      );
      expect(checks.rows[0]).toEqual({ ok_veman: true, ok_stale: false });

      await db.exec(
        readFileSync(
          new URL("../supabase/migrations/202612170001_expand_organiser_allowlist_and_auto_sync.sql", import.meta.url),
          "utf8"
        )
      );

      // Verify Aditya starts unconfirmed -> no access, then auto-provisions once email_confirmed_at is set.
      const adityaId = "00000000-0000-4000-8000-000000000105";
      const outsiderDomainId = "00000000-0000-4000-8000-000000000197";
      await db.query(
        `insert into auth.users(id, email, email_confirmed_at) values
          ($1, 'aditya@enigmaudcs.in', null),
          ($2, 'someone@enigmaudcs.in', now())`,
        [adityaId, outsiderDomainId]
      );
      expect(
        (await db.query<{ ok: boolean }>("select public.is_authorised_organiser($1) as ok", [adityaId])).rows[0].ok
      ).toBe(false);
      expect(
        (await db.query<{ ok: boolean }>("select public.is_authorised_organiser($1) as ok", [outsiderDomainId])).rows[0].ok
      ).toBe(false);

      await db.query("update auth.users set email_confirmed_at = now() where id = $1", [adityaId]);
      const finalRows = await db.query<{ user_id: string }>("select user_id from public.organisers order by user_id");
      expect(finalRows.rows.map((r) => r.user_id)).toEqual([vemanId, deekshaId, mayurId, priyankaId, adityaId]);
      expect(
        (await db.query<{ ok: boolean }>("select public.is_authorised_organiser($1) as ok", [adityaId])).rows[0].ok
      ).toBe(true);
    } finally {
      await db.close();
    }
  });
});
