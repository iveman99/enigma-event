import { authJson, authRoute, AuthHttpError, readAuthBody } from "@/lib/auth/http";
import { requireVerifiedSession } from "@/lib/auth/profile";
import {
  eventTitle,
  mapParticipantConflictRpcError,
  ownsUpload,
  registrationSchema,
} from "@/lib/registration";
import { DOCUMENT_BUCKET, serviceClient } from "@/lib/registration-server";
import { sendRegistrationReceivedEmail } from "@/lib/email";

// Each request reads only the verified account’s own entries.
export async function GET() {
  return authRoute(async () => {
    const { user } = await requireVerifiedSession();
    const { data, error } = await serviceClient().from("event_registrations").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (error) throw new AuthHttpError(503, "Event registrations are being connected. Please try again later.");
    const registrations = (data || []).map(record => {
      const safe = { ...record, event_title: eventTitle(record.event_id, record.event_title) };
      delete safe.reviewed_by;
      return safe;
    });
    return authJson({ success: true, registrations });
  });
}

export async function POST(request: Request) {
  return authRoute(async () => {
    const input = await readAuthBody(request, registrationSchema);
    const { user } = await requireVerifiedSession();
    if (input.members.some(m => Boolean(m.email && m.email === user.email?.toLowerCase()))) throw new AuthHttpError(400, "You are already included as the team leader. Add only your teammates.");
    if (!ownsUpload(input.receiptPath, user.id, "receipt")) throw new AuthHttpError(400, "Please upload your own payment screenshot.");
    const service = serviceClient();
    const { data: receipt } = await service.storage.from(DOCUMENT_BUCKET).info(input.receiptPath);
    if (!receipt) throw new AuthHttpError(400, "Your screenshot wasn't found. Please upload it again.");
    const { data, error } = await service.rpc("submit_event_registration", {
      p_actor: user.id,
      p_event: input.eventId,
      p_team: input.teamName,
      p_members: input.members,
      p_receipt: input.receiptPath,
      p_reference: input.transactionReference,
      p_details: input.eventId === "fifa-addicts" ? (input.bgesDetails || {}) : {},
    });
    if (error) {
      if (error.message.includes("PROFILE_INCOMPLETE")) throw new AuthHttpError(400, "Complete your profile, college, course and ID card before registering.");
      if (error.message.includes("INVALID_BGES_DETAILS")) throw new AuthHttpError(400, "Enter Team Name, IGL Name, IGL Contact, IGL Email, IGL Game ID, and valid squad player emails.");
      if (error.message.includes("INVALID_REFERENCE")) throw new AuthHttpError(400, "Enter a valid 12-digit UPI UTR / transaction reference.");
      if (error.message.includes("REGISTRATIONS_CLOSED")) throw new AuthHttpError(409, "Registration for this event is currently closed.");
      if (error.message.includes("ALREADY_REGISTERED")) throw new AuthHttpError(409, "You have already submitted this event. Check My registrations for its status.");
      if (error.message.includes("EVENT_OVERLAP")) throw new AuthHttpError(409, "Prompt & Play (01:15 – 04:15 PM) and Battleground ENIGMA Series (02:15 – 04:00 PM) run at overlapping times. Cancel one before registering for the other.");
      if (error.message.includes("MAX_EVENTS_REACHED")) throw new AuthHttpError(409, "You can register for at most 3 events (two afternoon events run in overlapping slots).");
      const participantConflict = mapParticipantConflictRpcError(error.message, input.eventId);
      if (participantConflict) throw new AuthHttpError(409, participantConflict);
      if (error.code === "23505") throw new AuthHttpError(409, "This payment reference or receipt has already been used. Each entry needs its own payment.");
      throw new AuthHttpError(503, "Your registration couldn't be saved. Please try again. Don't make another payment.");
    }
    const emailResult = data ? await sendRegistrationReceivedEmail(data) : null;
    return authJson({ success: true, registration: data, emailSent: Boolean(emailResult?.sentCount) });
  });
}

export async function DELETE() { return authJson({ success: false, error: "Registrations cannot be deleted here." }, 403); }
