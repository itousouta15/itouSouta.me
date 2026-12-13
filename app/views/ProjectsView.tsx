import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import PageHead from "../components/PageHead";
import ProjectBackLink from "../components/projects/ProjectBackLink";
import ProjectDetailBody from "../components/projects/ProjectDetailBody";
import ProjectFilterGrid from "../components/projects/ProjectFilterGrid";
import { PROJECTS } from "../data";
import { getAllRepoInfo } from "../lib/github";
import { localizePath, type Locale } from "../lib/i18n";
import { projectsFor } from "../lib/localizedData";
import { findProject, projectPath } from "../lib/projectRoutes";
import { pageMetadata } from "../lib/seo";
import { site } from "../template/config";
import { available } from "../template/availability";

const TEXT = {
  zh: {
    title: "一些專案們",
    description: `${site.author.name} 做過的專案。`,
    back: "返回上一頁",
    cover: (title: string) => `${title} 專案封面`,
  },
  en: {
    title: "Projects",
    description: `Projects built by ${site.en.author.name}.`,
    back: "Back",
    cover: (title: string) => `${title} project cover`,
  },
} as const;

export function projectsMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: TEXT[locale].title,
    description: TEXT[locale].description,
    path: localizePath("/projects", locale),
    locale,
  });
}

export async function ProjectsView({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: {
    project?: string | string[];
    q?: string | string[];
    view?: string | string[];
  };
}) {
  const legacySlug =
    typeof searchParams.project === "string" ? searchParams.project : "";
  const legacyProject = findProject(legacySlug);
  if (legacyProject) {
    const query = typeof searchParams.q === "string" ? searchParams.q : "";
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (searchParams.view === "design") params.set("view", "design");
    permanentRedirect(
      localizePath(projectPath(legacyProject), locale) +
        (params.size ? `?${params}` : "")
    );
  }
  // GitHub 資料用原始專案（slug 相同）查詢，顯示文字再換成對應語言。
  const repoInfoBySlug = available.github ? await getAllRepoInfo(PROJECTS) : {};

  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={TEXT[locale].title} locale={locale} />
      <Suspense fallback={null}>
        <ProjectFilterGrid
          items={projectsFor(locale)}
          repoInfoBySlug={repoInfoBySlug}
        />
      </Suspense>
    </section>
  );
}

export function projectDetailMetadata(slug: string, locale: Locale): Metadata {
  const original = findProject(slug);
  if (!original) notFound();
  const project = projectsFor(locale).find(
    (item) => item.slug === original.slug
  )!;
  const metadata = pageMetadata({
    title: project.title,
    description: project.desc,
    path: localizePath(projectPath(project), locale),
    locale,
  });
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: [{ url: project.cover, alt: TEXT[locale].cover(project.title) }],
    },
    twitter: {
      ...metadata.twitter,
      images: [project.cover],
    },
  };
}

export function ProjectDetailView({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  const original = findProject(slug);
  if (!original) notFound();
  if (slug !== original.slug)
    permanentRedirect(localizePath(projectPath(original), locale));
  const project = projectsFor(locale).find(
    (item) => item.slug === original.slug
  )!;

  return (
    <article className="project-detail-page">
      <Suspense
        fallback={
          <Link
            href={localizePath("/projects", locale)}
            className="back-link"
            aria-label={TEXT[locale].back}
            title={TEXT[locale].back}
            style={{ textDecoration: "none" }}
          >
            <span className="back-btn">←</span>
            <span className="back-label">{TEXT[locale].back}</span>
          </Link>
        }
      >
        <ProjectBackLink />
      </Suspense>
      <header className="project-detail-heading">
        <h1 className="page-title">{project.title}</h1>
        <p>{project.desc}</p>
      </header>
      <ProjectDetailBody project={project} locale={locale} />
    </article>
  );
}
