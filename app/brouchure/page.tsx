import { permanentRedirect } from "next/navigation";

export default function BrochureTypoRedirectPage() {
  permanentRedirect("/enigma-2.0-brochure.pdf");
}
