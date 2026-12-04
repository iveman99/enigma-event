import { permanentRedirect } from "next/navigation";

export default function LegacyAfterEventPage() {
  permanentRedirect("/after-event");
}
