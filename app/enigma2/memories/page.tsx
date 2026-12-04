import { permanentRedirect } from "next/navigation";

export default function LegacyMemoriesPage() {
  permanentRedirect("/memories");
}
