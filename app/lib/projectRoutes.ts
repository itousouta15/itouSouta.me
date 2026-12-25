import { PROJECTS, type Project } from "../data/projects";

export { matchesProject, projectPath, projectSearchPath } from "./projectUrls";

const LEGACY_SLUGS: Record<string, string> = {
  "https://west.nchusdsc.org/": "west-link-tree",
  "thjcc website": "thjcc-website",
  "itouoj 收件程式": "itouoj-submitter",
};

export function findProject(slug: string): Project | undefined {
  const normalized = slug.toLowerCase();
  return PROJECTS.find(
    (p) => p.slug === (LEGACY_SLUGS[normalized] ?? normalized)
  );
}
