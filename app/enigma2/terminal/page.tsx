import { permanentRedirect } from "next/navigation";

export default function LegacyTerminalPage() {
  permanentRedirect("/terminal");
}
