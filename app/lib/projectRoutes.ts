import { PROJECTS, type Project } from "../data/projects";

export { matchesProject, projectPath, projectSearchPath } from "./projectUrls";
/** Optional aliases for URLs imported from an older site. */
const LEGACY_SLUGS: Record<string, string> = {};

export function findProject(slug: string): Project | undefined {
  const normalized = slug.toLowerCase();
  return PROJECTS.find(
    (p) => p.slug === (LEGACY_SLUGS[normalized] ?? normalized)
  );
}
