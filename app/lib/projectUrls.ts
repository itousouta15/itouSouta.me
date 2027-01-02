import type { Project } from "../data/projects";

// 不 import PROJECTS 資料本體：client component（專案列表、返回鍵、首頁 bento、
// 指令面板）只需要這些純函式，從 projectRoutes 引入會把整包專案資料打進 bundle。

export function projectPath(project: Pick<Project, "slug">): string {
  return `/projects/${encodeURIComponent(project.slug)}`;
}

export function projectSearchPath(query: string, view?: "design"): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (view) params.set("view", view);
  return `/projects${params.size ? `?${params}` : ""}`;
}

export type SearchableProject = Pick<
  Project,
  "title" | "desc" | "content" | "kicker" | "tags"
>;

export function matchesProject(
  project: SearchableProject,
  query: string
): boolean {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const text = [
    project.title,
    project.desc,
    project.content,
    project.kicker,
    ...project.tags,
  ]
    .join(" ")
    .toLocaleLowerCase();
  return terms.every((term) => text.includes(term));
}
