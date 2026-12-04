import { permanentRedirect } from "next/navigation";
import { eventPath, resolveEventId } from "@/lib/registration";

export default async function LegacyEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const resolved = resolveEventId(eventId);
  permanentRedirect(resolved ? eventPath(resolved) : "/#events");
}
