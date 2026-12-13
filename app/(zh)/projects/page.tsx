import { ProjectsView, projectsMetadata } from "../../views/ProjectsView";

export const revalidate = 3600;

export const metadata = projectsMetadata("zh");

export default function ProjectsPage({
  searchParams,
}: {
  searchParams: {
    project?: string | string[];
    q?: string | string[];
    view?: string | string[];
  };
}) {
  return <ProjectsView locale="zh" searchParams={searchParams} />;
}
