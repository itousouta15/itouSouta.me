import ExperienceView, { experienceMetadata } from "../../views/ExperienceView";

export const metadata = experienceMetadata("zh");

export default function ExperiencePage() {
  return <ExperienceView locale="zh" />;
}
