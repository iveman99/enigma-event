import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import jsQR from "jsqr";

vi.mock("server-only", () => ({}));

import {
  sendRegistrationApprovedEmail,
  sendRegistrationReceivedEmail,
  type EmailRegistrationRecord,
} from "@/lib/email";

const LEADER_TOKEN = "11111111-1111-4111-8111-111111111111";
const MATE_TOKEN = "22222222-2222-4222-8222-222222222222";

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

async function decodeAttachmentQr(base64Content: string) {
  const buf = Buffer.from(base64Content, "base64");
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data || null;
}

describe("Brevo registration emails", () => {
  it("skips cleanly without throwing when BREVO_API_KEY is not configured", async () => {
    vi.stubEnv("BREVO_API_KEY", "");
    const res = await sendRegistrationReceivedEmail(sampleRegistration);
    expect(res).toEqual({ sentCount: 0, failedCount: 0, skipped: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends a concise registration-received email without prematurely claiming payment confirmation", async () => {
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
    expect(body.htmlContent).toContain("one Techfest Day Pass");
    expect(body.htmlContent).toContain("veman@enigmaudcs.in");
    expect(body.htmlContent).toContain("+91 88280 69553");
    expect(body.htmlContent).not.toContain("mayur@enigmaudcs.in");
    expect(body.htmlContent).not.toMatch(/festival/i);
    expect(body.htmlContent).toContain("https://www.enigmaudcs.in/passes");
    expect(body.htmlContent).toContain("This is an auto-generated email.");
  });

  it("attaches crisp scannable PNG passes to leader and teammates with concise copy", async () => {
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

    const res = await sendRegistrationApprovedEmail(sampleRegistration, {
      allApprovedRegistrations: [earlierApprovedForAsha, sampleRegistration],
      passTokensByEmail: {
        "asha@example.com": LEADER_TOKEN,
        "rohan@example.com": MATE_TOKEN,
      },
    });
    expect(res).toEqual({ sentCount: 2, failedCount: 0, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const payloads = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body));
    const ashaMail = payloads.find((p) => p.to[0].email === "asha@example.com")!;
    const rohanMail = payloads.find((p) => p.to[0].email === "rohan@example.com")!;

    // Team Leader receives updated pass PNG + My Passes portal CTA
    expect(ashaMail.subject).toContain("Pass updated! Enigtron added to your Enigma 2.0 Pass");
    expect(ashaMail.htmlContent).toContain("YOUR PASS COVERS 2 EVENTS");
    expect(ashaMail.htmlContent).toContain("View All Team Passes");
    expect(ashaMail.htmlContent).toContain("https://www.enigmaudcs.in/passes");
    expect(ashaMail.htmlContent).toContain("The Last Key");
    expect(ashaMail.htmlContent).toContain("04:00 – 05:30 PM");
    expect(ashaMail.attachment).toHaveLength(1);
    expect(ashaMail.attachment[0].name).toBe("Enigma-2.0-Pass-asha-patil.png");
    expect(await decodeAttachmentQr(ashaMail.attachment[0].content)).toBe(`ENG27:${LEADER_TOKEN}`);

    // Teammate receives their own scannable PNG pass + clear no-login note + event rules link
    expect(rohanMail.subject).toContain("You're in! Your Enigma 2.0 Pass for Enigtron");
    expect(rohanMail.htmlContent).toContain("YOUR PASS IS ATTACHED");
    expect(rohanMail.htmlContent).toContain("No website login needed");
    expect(rohanMail.htmlContent).toContain("View Event Details");
    expect(rohanMail.htmlContent).toContain("https://www.enigmaudcs.in/events/enigtron");
    expect(rohanMail.htmlContent).not.toContain("https://www.enigmaudcs.in/passes");
    expect(rohanMail.htmlContent).not.toContain("The Last Key");
    expect(rohanMail.attachment).toHaveLength(1);
    expect(rohanMail.attachment[0].name).toBe("Enigma-2.0-Pass-rohan-verma.png");
    expect(await decodeAttachmentQr(rohanMail.attachment[0].content)).toBe(`ENG27:${MATE_TOKEN}`);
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

  it("emails PNG gate passes to every BGES squad player (leader/IGL + players 2-4)", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ messageId: "msg-bges" }), { status: 201 }))
    );

    const bgesReg: EmailRegistrationRecord = {
      id: "reg-bges-1",
      event_id: "fifa-addicts",
      event_title: "Battleground ENIGMA Series",
      team_name: "Team Phantom",
      amount: 149,
      transaction_reference: "432198765432",
      details: {
        iglName: "Aryan Palekar",
        iglContact: "+918928221297",
        iglEmail: "aryan@example.com",
        iglGameId: "5123456789",
      },
      participant: {
        name: "Aryan Palekar",
        email: "aryan@example.com",
        phone: "+918928221297",
        college: "UDCS",
        course: "MSc CS",
      },
      members: [
        { name: "Vikram", email: "vikram@example.com" },
        { name: "Karan", email: "karan@example.com" },
      ],
    };

    const res = await sendRegistrationApprovedEmail(bgesReg, {
      allApprovedRegistrations: [bgesReg],
      passTokensByEmail: {
        "aryan@example.com": LEADER_TOKEN,
        "vikram@example.com": MATE_TOKEN,
        "karan@example.com": "33333333-3333-4333-8333-333333333333",
      },
    });
    expect(res).toEqual({ sentCount: 3, failedCount: 0, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const bgesMail = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(bgesMail.htmlContent).toContain("01:15 – 03:15 PM");

    fetchMock.mockClear();
    const promptReg: EmailRegistrationRecord = {
      id: "reg-prompt-1",
      event_id: "compile-vibes",
      event_title: "Prompt & Play",
      team_name: "Vibe Builders",
      amount: 199,
      transaction_reference: "555566667777",
      participant: { name: "Neha", email: "neha@example.com" },
      members: [],
    };
    await sendRegistrationReceivedEmail(promptReg);
    const promptMail = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(promptMail.htmlContent).toContain("01:15 – 03:45 PM");
  });
});
