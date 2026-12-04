import { permanentRedirect } from "next/navigation";

export default function LegacyPassesPage() {
  permanentRedirect("/passes");
}
