import "../../../../components/writing/writing.css";
import { PROJECTS } from "../../../../data/projects";
import {
  ProjectDetailView,
  projectDetailMetadata,
} from "../../../../views/ProjectsView";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  return projectDetailMetadata(params.slug, "en");
}

export default function EnglishProjectPage({
  params,
}: {
  params: { slug: string };
}) {
  return <ProjectDetailView slug={params.slug} locale="en" />;
}
