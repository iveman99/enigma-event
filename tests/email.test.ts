import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  sendRegistrationApprovedEmail,
  sendRegistrationReceivedEmail,
  type EmailRegistrationRecord,
} from "@/lib/email";

const sampleRegistration: EmailRegistrationRecord = {
  id: "reg-1",
  event_id: "blind-dates",
  event_title: "Enigtron",
  team_name: "Cipher <Crew>",
  amount: 199,
  transaction_reference: "123456789012",
  ticket_code: "ENG27-ABC123",
  participant: {
    name: "Asha Patil",
    email: "asha@example.com",
    phone: "+919876543210",
    college: "UDCS",
    course: "MSc CS",
  },
  members: [
    { name: "Rohan Verma", email: "ROHAN@example.com", phone: "+919876543211", college: "UDCS" },
    { name: "Asha Duplicate", email: "asha@example.com", phone: "+919876543210", college: "UDCS" },
  ],
};

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  vi.stubEnv("APP_URL", "https://www.enigmaudcs.in");
  vi.stubEnv("BREVO_API_KEY", "test-brevo-key");
  vi.stubEnv("BREVO_SENDER_EMAIL", "admin@enigmaudcs.in");
  vi.stubEnv("BREVO_SENDER_NAME", "Enigma 2.0 | UDCS");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Brevo registration emails", () => {
  it("skips cleanly without throwing when BREVO_API_KEY is not configured", async () => {
    vi.stubEnv("BREVO_API_KEY", "");
    const res = await sendRegistrationReceivedEmail(sampleRegistration);
    expect(res).toEqual({ sentCount: 0, failedCount: 0, skipped: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends a registration-received email without prematurely claiming payment confirmation", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ messageId: "msg-1" }), { status: 201 }));

    const res = await sendRegistrationReceivedEmail(sampleRegistration);
    expect(res).toEqual({ sentCount: 1, failedCount: 0, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(init.headers["api-key"]).toBe("test-brevo-key");

    const body = JSON.parse(init.body);
    expect(body.sender).toEqual({ name: "Enigma 2.0 | UDCS", email: "admin@enigmaudcs.in" });
    expect(body.to).toEqual([{ email: "asha@example.com", name: "Asha Patil" }]);
    expect(body.subject).toContain("Registration received for Enigtron");
    expect(body.htmlContent).toContain("Registration received");
    expect(body.htmlContent).toContain("VERIFICATION IN PROGRESS");
    expect(body.htmlContent).not.toContain("Payment received<");
    expect(body.htmlContent).toContain("123456789012");
    expect(body.htmlContent).toContain("₹199");
    expect(body.htmlContent).toContain("Cipher &lt;Crew&gt;");
    expect(body.htmlContent).toContain("one Techfest Day Pass (single QR)");
    expect(body.htmlContent).toContain("veman@enigmaudcs.in");
    expect(body.htmlContent).toContain("+91 88280 69553");
    expect(body.htmlContent).not.toContain("mayur@enigmaudcs.in");
    expect(body.htmlContent).not.toMatch(/festival/i);
    expect(body.htmlContent).toContain("https://www.enigmaudcs.in/passes");
    expect(body.htmlContent).toContain("This is an auto-generated email.");
  });

  it("sends pass-released emails per person and explains multi-event single-pass coverage", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ messageId: "msg-ok" }), { status: 201 }))
    );

    const earlierApprovedForAsha: EmailRegistrationRecord = {
      id: "reg-0",
      event_id: "decode-hunt",
      event_title: "The Last Key",
      participant: { name: "Asha Patil", email: "asha@example.com" },
      members: [],
    };

    const res = await sendRegistrationApprovedEmail(sampleRegistration, [
      earlierApprovedForAsha,
      sampleRegistration,
    ]);
    expect(res).toEqual({ sentCount: 2, failedCount: 0, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const payloads = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body));
    const ashaMail = payloads.find((p) => p.to[0].email === "asha@example.com")!;
    const rohanMail = payloads.find((p) => p.to[0].email === "rohan@example.com")!;

    // Asha now has 2 confirmed events on her single Festival Day Pass
    expect(ashaMail.subject).toContain("Pass updated: Enigtron added to your Enigma 2.0 Day Pass");
    expect(ashaMail.htmlContent).toContain("ONE PASS &middot; 2 CONFIRMED EVENTS");
    expect(ashaMail.htmlContent).toContain("Enigtron");
    expect(ashaMail.htmlContent).toContain("The Last Key");
    expect(ashaMail.htmlContent).toContain("ENG27-ABC123");

    // Rohan has 1 confirmed event on his single Festival Day Pass
    expect(rohanMail.subject).toContain("Registration confirmed & pass released — Enigtron");
    expect(rohanMail.htmlContent).toContain("ONE PASS FOR ALL EVENTS");
    expect(rohanMail.htmlContent).toContain("ENG27-ABC123");
    expect(rohanMail.htmlContent).not.toContain("The Last Key");
  });

  it("degrades gracefully if Brevo returns an error or network failure", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValueOnce(new Response("quota exceeded", { status: 402 }));
    const r1 = await sendRegistrationReceivedEmail(sampleRegistration);
    expect(r1).toEqual({ sentCount: 0, failedCount: 1, skipped: false });

    fetchMock.mockRejectedValueOnce(new Error("network down"));
    fetchMock.mockResolvedValueOnce(new Response("ok", { status: 201 }));
    const r2 = await sendRegistrationApprovedEmail(sampleRegistration);
    expect(r2).toEqual({ sentCount: 1, failedCount: 1, skipped: false });
    errorSpy.mockRestore();
  });
});
