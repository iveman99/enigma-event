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
  vi.stubEnv("BREVO_SENDER_EMAIL", "noreply@mail.enigmaudcs.in");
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

  it("sends a payment-under-verification email to the registering leader", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ messageId: "msg-1" }), { status: 201 }));

    const res = await sendRegistrationReceivedEmail(sampleRegistration);
    expect(res).toEqual({ sentCount: 1, failedCount: 0, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(init.headers["api-key"]).toBe("test-brevo-key");

    const body = JSON.parse(init.body);
    expect(body.sender).toEqual({ name: "Enigma 2.0 | UDCS", email: "noreply@mail.enigmaudcs.in" });
    expect(body.to).toEqual([{ email: "asha@example.com", name: "Asha Patil" }]);
    expect(body.subject).toContain("Enigtron");
    expect(body.htmlContent).toContain("123456789012");
    expect(body.htmlContent).toContain("₹199");
    expect(body.htmlContent).toContain("Cipher &lt;Crew&gt;");
    expect(body.htmlContent).toContain("https://www.enigmaudcs.in/passes");
    expect(body.htmlContent).toContain("This is an auto-generated email.");
  });

  it("sends pass-released emails to leader and deduplicated teammates on approval", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ messageId: "msg-ok" }), { status: 201 }))
    );

    const res = await sendRegistrationApprovedEmail(sampleRegistration);
    expect(res).toEqual({ sentCount: 2, failedCount: 0, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const recipients = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body).to[0].email);
    expect(recipients).toEqual(["asha@example.com", "rohan@example.com"]);

    const firstBody = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(firstBody.subject).toContain("Enigtron");
    expect(firstBody.htmlContent).toContain("ENG27-ABC123");
    expect(firstBody.htmlContent).toContain("10:00 AM – 01:00 PM");
    expect(firstBody.htmlContent).toContain("https://www.enigmaudcs.in/passes");
    expect(firstBody.textContent).toContain("ENG27-ABC123");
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
