import { ProjectsView, projectsMetadata } from "../../../views/ProjectsView";

export const revalidate = 3600;

export const metadata = projectsMetadata("en");

export default function EnglishProjectsPage({
  searchParams,
}: {
  searchParams: {
    project?: string | string[];
    q?: string | string[];
    view?: string | string[];
  };
}) {
  return <ProjectsView locale="en" searchParams={searchParams} />;
}
