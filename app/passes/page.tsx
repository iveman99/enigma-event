import ExperienceFrame from "@/components/enigma2/ExperienceFrame";
import PassExperience from "@/components/enigma2/PassExperience";

export const metadata = {
  title: "My account | Enigma 2.0",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://www.enigmaudcs.in/passes" },
};

export default function PassesPage() {
  return (
    <ExperienceFrame>
      <PassExperience />
    </ExperienceFrame>
  );
}
