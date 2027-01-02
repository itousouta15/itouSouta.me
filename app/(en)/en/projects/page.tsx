import { ProjectsView, projectsMetadata } from "../../../views/ProjectsView";

export const revalidate = 3600;

export const metadata = projectsMetadata("en");

export default function EnglishProjectsPage() {
  return <ProjectsView locale="en" />;
}
