import { z } from "zod";
import { authJson, authRoute, AuthHttpError, readAuthBody } from "@/lib/auth/http";
import { AUTHORISED_ORGANISER_EMAILS } from "@/lib/organisers";
import { phoneSchema } from "@/lib/phone";
import {
  bgesDetailsSchema,
  eventTitle,
  mapParticipantConflictRpcError,
} from "@/lib/registration";
import { DOCUMENT_BUCKET, paymentSettings, requireOrganiser, signedDocument } from "@/lib/registration-server";
import { sendRegistrationApprovedEmail, type EmailRegistrationRecord } from "@/lib/email";

const memberEditSchema = z
  .object({
    name: z.string().trim().min(2).max(160),
    email: z.email().max(254).transform((v) => v.toLowerCase()),
    phone: z.union([z.literal(""), phoneSchema]).optional().default(""),
    college: z.string().trim().max(200).optional().default(""),
  })
  .strict();

const eventQrPathsSchema = z
  .record(
    z.enum(["compile-vibes", "blind-dates", "decode-hunt", "fifa-addicts"]),
    z.string().max(200)
  )
  .optional();

const actions = z.discriminatedUnion("action", [
  z.object({ action: z.literal("review"), id: z.uuid(), version: z.number().int().positive(), decision: z.enum(["approved", "rejected"]), note: z.string().trim().max(1000) }).strict(),
  z.object({ action: z.literal("document"), id: z.uuid(), kind: z.enum(["id", "receipt"]) }).strict(),
  z.object({ action: z.literal("settings"), enabled: z.boolean(), payee: z.string().trim().max(120), upiId: z.string().trim().max(150), qrPath: z.string().max(200), eventQrPaths: eventQrPathsSchema, events: z.array(z.enum(["compile-vibes", "blind-dates", "decode-hunt", "fifa-addicts"])).max(4) }).strict(),
  z.object({ action: z.literal("manage"), id: z.uuid(), version: z.number().int().positive(), operation: z.enum(["edit", "archive"]), teamName: z.string().trim().max(80), note: z.string().trim().min(5).max(1000) }).strict(),
  z.object({ action: z.literal("updateMembers"), id: z.uuid(), version: z.number().int().positive(), teamName: z.string().trim().max(80), members: z.array(memberEditSchema).max(3), bgesDetails: bgesDetailsSchema.optional(), note: z.string().trim().min(5).max(1000) }).strict(),
  z.object({ action: z.literal("eventCheckin"), eventId: z.enum(["compile-vibes", "blind-dates", "decode-hunt", "fifa-addicts"]), email: z.email().max(254).transform((v) => v.toLowerCase()), present: z.boolean() }).strict(),
]);
export async function GET() {
  return authRoute(async () => {
    const { user, service } = await requireOrganiser();
    const [
      { data, error },
      { data: activity, error: activityError },
      { data: profiles, error: profilesError },
      { data: organiserRows },
      { data: eventCheckinsData, error: eventCheckinsError },
      settingsData,
      firstUsersPage,
    ] = await Promise.all([
      service.from("event_registrations").select("*").order("created_at", { ascending: false }).limit(2000),
      service.from("registration_audit").select("id,registration_id,actor_id,action,note,details,created_at").order("created_at", { ascending: false }).limit(250),
      service.from("profiles").select("id,first_name,last_name,phone,college,course,year,created_at,updated_at").order("created_at", { ascending: false }).limit(2000),
      service.from("organisers").select("user_id").limit(50),
      service.from("event_checkins").select("event_id,email,checked_in_at,checked_in_by").limit(2000),
      paymentSettings(),
      service.auth.admin.listUsers({ page: 1, perPage: 200 }),
    ]);

    if (error || activityError) throw new AuthHttpError(503, "The review queue couldn't be loaded.");
    if (profilesError) throw new AuthHttpError(503, "The student directory couldn't be loaded.");
    if (firstUsersPage.error) throw new AuthHttpError(503, "The sign-in directory couldn't be loaded.");

    const students: Array<{
      id: string;
      email: string;
      emailVerified: boolean;
      lastSignIn: string | null;
      createdAt: string;
    }> = firstUsersPage.data.users.map((u) => ({
      id: u.id,
      email: u.email || "",
      emailVerified: !!u.email_confirmed_at,
      lastSignIn: u.last_sign_in_at || null,
      createdAt: u.created_at,
    }));

    if (firstUsersPage.data.users.length === 200) {
      for (let page = 2; page <= 10; page++) {
        const { data: users, error: usersError } = await service.auth.admin.listUsers({ page, perPage: 200 });
        if (usersError) throw new AuthHttpError(503, "The sign-in directory couldn't be loaded.");
        students.push(
          ...users.users.map((u) => ({
            id: u.id,
            email: u.email || "",
            emailVerified: !!u.email_confirmed_at,
            lastSignIn: u.last_sign_in_at || null,
            createdAt: u.created_at,
          }))
        );
        if (users.users.length < 200) break;
      }
    }

    const eventCheckins = eventCheckinsError ? [] : eventCheckinsData || [];
    const organiserIds = new Set((organiserRows || []).map((o: { user_id: string }) => o.user_id));
    const profileById = new Map((profiles || []).map(p => [p.id, p]));
    const studentById = new Map(students.map(s => [s.id, s]));
    const formatActor = (actorId: string) => {
      const p = profileById.get(actorId);
      const fromProfile = p ? `${p.first_name} ${p.last_name}`.trim() : "";
      if (fromProfile) return fromProfile;
      const fromAuth = studentById.get(actorId)?.email;
      return fromAuth ? fromAuth.split("@")[0] : "Organiser";
    };
    const organiserRoster = AUTHORISED_ORGANISER_EMAILS.map((email) => {
      const match = students.find((s) => s.email.toLowerCase() === email);
      const profile = match ? profileById.get(match.id) : null;
      const profileName = profile ? `${profile.first_name} ${profile.last_name}`.trim() : "";
      return {
        email,
        accountCreated: Boolean(match),
        emailVerified: Boolean(match?.emailVerified),
        inOrganisersTable: Boolean(match && organiserIds.has(match.id)),
        lastSignIn: match?.lastSignIn || null,
        displayName: profileName || null,
      };
    });
    const currentOrganiser = {
      id: user.id,
      email: (user.email || "").toLowerCase(),
      name: formatActor(user.id),
    };
    const registrations = (data || []).map(r => ({
      ...r,
      event_title: eventTitle(r.event_id, r.event_title),
      reviewer_name: r.reviewed_by ? formatActor(r.reviewed_by) : null,
    }));
    return authJson({
      success: true,
      currentOrganiser,
      organiserRoster,
      eventCheckins,
      registrations,
      activity: (activity || []).map(a => ({ ...a, actor_name: formatActor(a.actor_id) })),
      settings: settingsData,
      students: students.map(s => ({ ...s, profile: profileById.get(s.id) || null })),
    });
  });
}
export async function POST(request: Request) {
  return authRoute(async () => {
    const input = await readAuthBody(request, actions);
    const { user, service } = await requireOrganiser();
    if (input.action === "document") {
      const { data, error } = await service.from("event_registrations").select("id_card_path,receipt_path").eq("id", input.id).single();
      if (error || !data) throw new AuthHttpError(404, "Registration not found.");
      return authJson({ success: true, url: await signedDocument(input.kind === "id" ? data.id_card_path : data.receipt_path) });
    }
    if (input.action === "review") {
      const { data, error } = await service.rpc("review_event_registration", { p_actor: user.id, p_id: input.id, p_version: input.version, p_decision: input.decision, p_note: input.note });
      if (error) {
        if (error.message.includes("SELF_REVIEW")) throw new AuthHttpError(403, "Another organiser must review your own entry.");
        if (error.message.includes("REVIEW_CONFLICT")) throw new AuthHttpError(409, "Another organiser already changed this entry. Refresh the queue.");
        if (error.message.includes("INVALID_REVIEW")) throw new AuthHttpError(400, "Add a clear reason (at least 5 characters) when requesting a correction.");
        throw new AuthHttpError(503, "The decision couldn't be saved. Refresh before trying again.");
      }
      let emailSent = false;
      if (input.decision === "approved" && data) {
        let approvedRows: EmailRegistrationRecord[] | undefined;
        let passTokensByEmail: Record<string, string> | undefined;
        try {
          const recipientEmails = Array.from(
            new Set(
              [
                data.participant?.email,
                data.event_id === "fifa-addicts" ? (data.details as { iglEmail?: string } | null)?.iglEmail : undefined,
                ...((data.members as Array<{ email?: string }> | null) || []).map((m) => m.email),
              ]
                .map((e) => e?.trim().toLowerCase())
                .filter((e): e is string => Boolean(e))
            )
          );
          const [approvedRes, passesRes] = await Promise.all([
            service
              .from("event_registrations")
              .select("event_id,event_title,team_name,participant,members,details")
              .eq("status", "approved")
              .limit(2000),
            recipientEmails.length
              ? service.from("festival_passes").select("email,token").in("email", recipientEmails)
              : Promise.resolve({ data: [] as Array<{ email: string; token: string }> }),
          ]);
          if (approvedRes.data) approvedRows = approvedRes.data;
          if (passesRes.data?.length) {
            passTokensByEmail = Object.fromEntries(
              passesRes.data.map((p: { email: string; token: string }) => [p.email.toLowerCase(), p.token])
            );
          }
        } catch {
          // Fall back to current registration without PNG attachment if secondary lookup fails.
        }
        const emailResult = await sendRegistrationApprovedEmail(data, {
          allApprovedRegistrations: approvedRows,
          passTokensByEmail,
        });
        emailSent = Boolean(emailResult?.sentCount);
      }
      return authJson({ success: true, emailSent });
    }
    if (input.action === "manage") {
      const { error } = await service.rpc("manage_event_registration", { p_actor: user.id, p_id: input.id, p_version: input.version, p_action: input.operation, p_team: input.teamName, p_note: input.note });
      if (error) {
        if (error.message.includes("SELF_REVIEW")) throw new AuthHttpError(403, "Another organiser must manage your own entry.");
        if (error.message.includes("REVIEW_CONFLICT")) throw new AuthHttpError(409, "This entry changed. Refresh before trying again.");
        if (error.message.includes("INVALID_MANAGEMENT")) throw new AuthHttpError(400, "Check the team name and provide a reason.");
        throw new AuthHttpError(503, "The change couldn't be saved.");
      }
      return authJson({ success: true });
    }
    if (input.action === "updateMembers") {
      if (!input.bgesDetails) {
        const bad = input.members.find((m) => !m.email || !m.phone || m.college.length < 2);
        if (bad) {
          throw new AuthHttpError(400, "Each teammate requires name, email, phone, and college.");
        }
      }
      const { error } = await service.rpc("update_registration_members", {
        p_actor: user.id,
        p_id: input.id,
        p_version: input.version,
        p_team: input.teamName,
        p_members: input.members,
        p_note: input.note,
        ...(input.bgesDetails ? { p_details: input.bgesDetails } : {}),
      });
      if (error) {
        if (error.message.includes("SELF_REVIEW")) throw new AuthHttpError(403, "Another organiser must manage your own entry.");
        if (error.message.includes("REVIEW_CONFLICT")) throw new AuthHttpError(409, "This entry changed or was archived. Refresh before trying again.");
        if (error.message.includes("INVALID_MANAGEMENT")) throw new AuthHttpError(400, "Check the team name, member count, and provide a reason (5+ characters).");
        const participantConflict = mapParticipantConflictRpcError(error.message);
        if (participantConflict) throw new AuthHttpError(409, participantConflict);
        throw new AuthHttpError(503, "Teammate details couldn't be saved.");
      }
      return authJson({ success: true });
    }
    if (input.action === "eventCheckin") {
      const { error } = await service.rpc("toggle_event_room_checkin", {
        p_actor: user.id,
        p_event_id: input.eventId,
        p_email: input.email,
        p_present: input.present,
      });
      if (error) {
        if (error.message.includes("INVALID_CHECKIN")) throw new AuthHttpError(400, "Invalid room check-in request.");
        throw new AuthHttpError(503, "Room attendance couldn't be updated. Run the latest DB migration first.");
      }
      return authJson({ success: true });
    }
    if (input.enabled && (!input.payee || !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(input.upiId) || !input.qrPath)) throw new AuthHttpError(400, "Add the payee, a valid UPI ID and the payment QR before opening registrations.");
    if (input.qrPath && !/^[a-f0-9-]{36}\/qr\/[a-f0-9-]{36}\.jpg$/.test(input.qrPath)) throw new AuthHttpError(400, "Upload the payment QR first.");
    if (input.qrPath) {
      const { data } = await service.storage.from(DOCUMENT_BUCKET).info(input.qrPath);
      if (!data) throw new AuthHttpError(400, "Payment QR not found. Upload it again.");
    }
    const cleanEventQrs: Record<string, string> = {};
    for (const [evId, path] of Object.entries(input.eventQrPaths || {})) {
      if (!path) continue;
      if (!/^[a-f0-9-]{36}\/qr\/[a-f0-9-]{36}\.jpg$/.test(path)) {
        throw new AuthHttpError(400, `Invalid QR upload path for ${eventTitle(evId)}.`);
      }
      const { data } = await service.storage.from(DOCUMENT_BUCKET).info(path);
      if (!data) {
        throw new AuthHttpError(400, `QR image not found for ${eventTitle(evId)}. Upload it again.`);
      }
      cleanEventQrs[evId] = path;
    }
    const { error } = await service.rpc("save_payment_settings", {
      p_actor: user.id,
      p_enabled: input.enabled,
      p_payee: input.payee,
      p_upi: input.upiId,
      p_qr: input.qrPath,
      p_events: input.events,
      p_event_qrs: cleanEventQrs,
    });
    if (error) throw new AuthHttpError(503, "Payment settings couldn't be saved.");
    return authJson({ success: true });
  });
}
