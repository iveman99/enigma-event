import { permanentRedirect } from "next/navigation";

export default function EventsRedirectPage() {
  permanentRedirect("/#events");
}
