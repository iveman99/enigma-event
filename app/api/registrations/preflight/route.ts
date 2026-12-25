import { z } from "zod";
import { authJson, authRoute, readAuthBody } from "@/lib/auth/http";
import { requireVerifiedSession } from "@/lib/auth/profile";
import {
  findParticipantEmailConflict,
  type ActiveRegistrationSummary,
} from "@/lib/registration";
import { serviceClient } from "@/lib/registration-server";

const preflightSchema = z
  .object({
    eventId: z.enum(["compile-vibes", "blind-dates", "decode-hunt", "fifa-addicts"]),
    emails: z
      .array(z.email().max(254).transform((v) => v.toLowerCase()))
      .max(4),
  })
  .strict();

export async function POST(request: Request) {
  return authRoute(async () => {
    const input = await readAuthBody(request, preflightSchema);
    const { user } = await requireVerifiedSession();
    const allEmails = Array.from(
      new Set([
        ...(user.email ? [user.email.toLowerCase()] : []),
        ...input.emails,
      ])
    );

    const { data, error } = await serviceClient()
      .from("event_registrations")
      .select("id,user_id,event_id,status,participant,members,details")
      .in("status", ["pending", "approved"])
      .limit(2000);

    if (error) {
      return authJson({ success: true, warning: "eligibility_check_deferred" });
    }

    const conflict = findParticipantEmailConflict({
      eventId: input.eventId,
      emails: allEmails,
      registrations: (data || []) as ActiveRegistrationSummary[],
    });

    if (conflict) {
      return authJson({ success: false, error: conflict.message, kind: conflict.kind }, 409);
    }

    return authJson({ success: true });
  });
}
