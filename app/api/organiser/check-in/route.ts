import { z } from "zod";
import { authJson, authRoute, AuthHttpError, readAuthBody } from "@/lib/auth/http";
import { parsePassCode, passCode } from "@/lib/festival-pass";
import { eventTitle } from "@/lib/registration";
import { requireOrganiser } from "@/lib/registration-server";

const inputSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("preview"), code: z.string().trim().max(100) }).strict(),
  z.object({ action: z.literal("checkin"), code: z.string().trim().max(100), fast: z.boolean().optional() }).strict(),
  z.object({ action: z.literal("reverse"), code: z.string().trim().max(100), reason: z.string().trim().min(5).max(500), fast: z.boolean().optional() }).strict(),
]);
type Person = { name?: string; email?: string; phone?: string; college?: string; course?: string };
type Registration = {
  event_id: string;
  event_title: string;
  team_name: string;
  participant: Person;
  members: Person[];
  details?: { iglName?: string; iglContact?: string; iglEmail?: string; iglGameId?: string } | null;
  created_at?: string;
  updated_at?: string;
};

function toTimestamp(value: string | null | undefined): number {
  if (!value) return 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

async function eventList(service: ReturnType<typeof import("@/lib/registration-server").serviceClient>, email: string) {
  const { data, error } = await service.from("event_registrations")
    .select("event_id,event_title,team_name,participant,members,details").eq("status", "approved").limit(2000);
  if (error) throw new AuthHttpError(503, "Approved events couldn't be loaded.");
  return ((data || []) as Registration[]).filter(r => [
    r.participant,
    ...(r.members || []),
    ...(r.event_id === "fifa-addicts" && r.details?.iglEmail ? [{ email: r.details.iglEmail }] : []),
  ]
    .some(p => p.email?.trim().toLowerCase() === email))
    .map(r => ({ id: r.event_id, title: eventTitle(r.event_id, r.event_title), team: r.team_name }));
}

export async function GET() {
  return authRoute(async () => {
    const { service } = await requireOrganiser();
    const [
      { data, error },
      { data: registrations, error: registrationsError },
    ] = await Promise.all([
      service.from("festival_passes").select("email,token,display_name,phone,checked_in_at,created_at").order("created_at", { ascending: false }).limit(2000),
      service.from("event_registrations").select("event_id,event_title,team_name,participant,members,details,created_at,updated_at").eq("status", "approved").order("updated_at", { ascending: false }).limit(2000),
    ]);
    if (error) throw new AuthHttpError(503, "The attendance desk is being connected.");
    if (registrationsError) throw new AuthHttpError(503, "Approved events couldn't be loaded.");

    const detailsByEmail = new Map<
      string,
      {
        college: string;
        course: string;
        phone: string;
        approvedAt: string | null;
        events: Array<{ id: string; title: string; team: string; role: "Leader" | "Member" }>;
      }
    >();

    for (const r of (registrations || []) as Registration[]) {
      const title = eventTitle(r.event_id, r.event_title);
      const regTimestamp = r.updated_at || r.created_at || null;
      const people: Array<{ person: Person; role: "Leader" | "Member" }> = [
        { person: r.participant || {}, role: "Leader" },
        ...(r.members || []).map((person) => ({ person, role: "Member" as const })),
      ];
      if (r.event_id === "fifa-addicts" && r.details?.iglEmail) {
        people.push({
          person: { name: r.details.iglName, email: r.details.iglEmail, phone: r.details.iglContact },
          role: "Member",
        });
      }
      for (const { person, role } of people) {
        const email = person.email?.trim().toLowerCase();
        if (!email) continue;
        const current = detailsByEmail.get(email) || {
          college: "",
          course: "",
          phone: "",
          approvedAt: null,
          events: [],
        };
        if (toTimestamp(regTimestamp) > toTimestamp(current.approvedAt)) {
          current.approvedAt = regTimestamp;
        }
        if (!current.college && person.college) current.college = person.college;
        if (!current.course && person.course) current.course = person.course;
        if (!current.phone && person.phone) current.phone = person.phone;
        if (!current.events.some((e) => e.id === r.event_id)) {
          current.events.push({ id: r.event_id, title, team: r.team_name || "", role });
        }
        detailsByEmail.set(email, current);
      }
    }

    const seenPassEmails = new Set<string>();
    const duplicateEmails: string[] = [];
    const attendees: Array<{
      email: string;
      name: string;
      phone: string;
      college: string;
      course: string;
      passCode: string;
      checkedInAt: string | null;
      approvedAt: string | null;
      events: Array<{ id: string; title: string; team: string; role: "Leader" | "Member" }>;
      _sortAt: number;
    }> = [];
    for (const p of (data || []) as Array<{
      email: string;
      token?: string;
      display_name: string;
      phone?: string;
      checked_in_at: string | null;
      created_at?: string | null;
    }>) {
      const email = p.email.toLowerCase();
      if (!detailsByEmail.has(email)) continue;
      if (seenPassEmails.has(email)) {
        duplicateEmails.push(email);
        continue;
      }
      seenPassEmails.add(email);
      const info = detailsByEmail.get(email)!;
      const latestAt = Math.max(
        toTimestamp(p.checked_in_at),
        toTimestamp(info.approvedAt),
        toTimestamp(p.created_at)
      );
      attendees.push({
        email: p.email,
        name: p.display_name,
        phone: p.phone || info.phone || "",
        college: info.college,
        course: info.course,
        passCode: p.token ? passCode(p.token) : "",
        checkedInAt: p.checked_in_at,
        approvedAt: info.approvedAt || p.created_at || null,
        events: info.events,
        _sortAt: latestAt,
      });
    }

    attendees.sort((a, b) => b._sortAt - a._sortAt || a.name.localeCompare(b.name));
    const sortedAttendees = attendees.map(({ _sortAt, ...rest }) => {
      void _sortAt;
      return rest;
    });

    return authJson({
      success: true,
      attendees: sortedAttendees,
      duplicateAudit: {
        uniqueApprovedEmails: detailsByEmail.size,
        totalPasses: attendees.length,
        missingPasses: Math.max(0, detailsByEmail.size - attendees.length),
        duplicateEmails,
      },
    });
  });
}

export async function POST(request: Request) {
  return authRoute(async () => {
    const input = await readAuthBody(request, inputSchema);
    const { user, service } = await requireOrganiser();
    const token = parsePassCode(input.code);
    if (!token) throw new AuthHttpError(400, "Enter or scan a valid Enigma pass code.");

    if (input.action === "preview") {
      const { data: pass, error } = await service.from("festival_passes")
        .select("email,display_name,phone,checked_in_at").eq("token", token).maybeSingle();
      if (error) throw new AuthHttpError(503, "The pass couldn't be checked.");
      if (!pass) throw new AuthHttpError(404, "Pass not found.");
      const events = await eventList(service, pass.email);
      if (!events.length) throw new AuthHttpError(409, "This pass has no currently approved events.");
      return authJson({ success: true, person: { name: pass.display_name, email: pass.email, phone: pass.phone, checkedInAt: pass.checked_in_at, events } });
    }

    const passQuery = service.from("festival_passes").select("email,display_name,phone,checked_in_at").eq("token", token).maybeSingle();

    if (input.action === "reverse") {
      const [{ data: pass, error }, { error: reverseError }] = await Promise.all([
        passQuery,
        service.rpc("reverse_festival_check_in", { p_actor: user.id, p_token: token, p_reason: input.reason }),
      ]);
      if (error) throw new AuthHttpError(503, "The pass couldn't be checked.");
      if (!pass) throw new AuthHttpError(404, "Pass not found.");
      if (reverseError) throw new AuthHttpError(409, "Arrival could not be reversed. Refresh and try again.");
      const events = input.fast ? undefined : await eventList(service, pass.email);
      return authJson({ success: true, result: "reversed", person: { name: pass.display_name, email: pass.email, phone: pass.phone, checkedInAt: null, ...(events ? { events } : {}) } });
    }

    const [{ data: pass, error }, { data: result, error: checkError }] = await Promise.all([
      passQuery,
      service.rpc("check_in_festival_pass", { p_actor: user.id, p_token: token }),
    ]);
    if (error) throw new AuthHttpError(503, "The pass couldn't be checked.");
    if (!pass) throw new AuthHttpError(404, "Pass not found.");
    if (checkError) {
      if (checkError.message?.includes("NO_ACTIVE_EVENTS")) {
        throw new AuthHttpError(409, "This pass has no currently approved events.");
      }
      throw new AuthHttpError(409, "This pass cannot be checked in. Refresh and review its approval status.");
    }
    const events = input.fast ? undefined : await eventList(service, pass.email);
    return authJson({ success: true, result: result.result, person: { name: pass.display_name, email: pass.email, phone: pass.phone, checkedInAt: result.checkedInAt, ...(events ? { events } : {}) } });
  });
}
