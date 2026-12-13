import ExperienceView, {
  experienceMetadata,
} from "../../../views/ExperienceView";

export const metadata = experienceMetadata("en");

export default function EnglishExperiencePage() {
  return <ExperienceView locale="en" />;
}
