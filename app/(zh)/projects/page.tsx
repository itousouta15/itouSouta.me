import { ProjectsView, projectsMetadata } from "../../views/ProjectsView";

export const revalidate = 3600;

export const metadata = projectsMetadata("zh");

export default function ProjectsPage() {
  return <ProjectsView locale="zh" />;
}
