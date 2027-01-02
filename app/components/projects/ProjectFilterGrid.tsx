"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Project } from "../../data";
import type { GithubRepoInfo } from "../../lib/github";
import {
  matchesProject,
  projectPath,
  projectSearchPath,
} from "../../lib/projectUrls";
import { projectCoverThumb } from "../../lib/imageThumb";
import { localizePath, type Locale } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";

const TEXT = {
  zh: {
    preview: (title: string) => `${title} 預覽圖`,
    stars: (n: number) => `${n} 顆 GitHub 星星`,
    categories: "專案分類",
    development: "開發",
    design: "設計",
    searchLabel: "搜尋專案名稱、介紹或技術",
    placeholder: "搜尋名稱、介紹或技術…",
    clearSearch: "清除搜尋",
    count: (n: number) => `${n} 個專案`,
    filteredCount: (shown: number, total: number) =>
      `${shown} / ${total} 個專案`,
    noMatch: (query: string) => `沒有符合「${query}」的專案`,
  },
  en: {
    preview: (title: string) => `${title} preview`,
    stars: (n: number) => `${n} GitHub ${n === 1 ? "star" : "stars"}`,
    categories: "Project categories",
    development: "Development",
    design: "Design",
    searchLabel: "Search projects by name, description or tech",
    placeholder: "Search name, description or tech…",
    clearSearch: "Clear search",
    count: (n: number) => `${n} ${n === 1 ? "project" : "projects"}`,
    filteredCount: (shown: number, total: number) =>
      `${shown} / ${total} ${total === 1 ? "project" : "projects"}`,
    noMatch: (query: string) => `No projects match "${query}"`,
  },
};

/** 列表卡片與搜尋需要的欄位；其餘（截圖、連結、icon…）只有詳細頁會用到，不送到 client。 */
export type ProjectCardItem = Pick<
  Project,
  | "slug"
  | "category"
  | "title"
  | "desc"
  | "cover"
  | "content"
  | "kicker"
  | "tags"
>;

type RepoInfoMap = Record<string, GithubRepoInfo | null>;

// 首屏大約看得到前幾張卡片，封面先載、提高優先權改善 LCP；其餘維持 lazy。
const PRIORITY_COVERS = 3;

function ProjectCards({
  projects,
  query,
  view,
  repoInfoBySlug,
  locale,
  active,
}: {
  projects: ProjectCardItem[];
  query: string;
  view?: "design";
  repoInfoBySlug: RepoInfoMap;
  locale: Locale;
  active: boolean;
}) {
  const t = TEXT[locale];
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (view) params.set("view", view);
  return (
    <div className="proj-grid">
      {projects.map((p, i) => {
        const priority = active && i < PRIORITY_COVERS;
        const stars = repoInfoBySlug[p.slug]?.stars;
        const href =
          localizePath(projectPath(p), locale) +
          (params.size ? `?${params}` : "");
        return (
          <Link className="proj-card" key={p.slug} href={href}>
            <div className="proj-cover-wrap">
              <img
                className="proj-cover"
                src={projectCoverThumb(p.cover)}
                alt={t.preview(p.title)}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : undefined}
                decoding="async"
              />
            </div>
            <div className="project-card-heading">
              <h2 className="proj-title">{p.title}</h2>
            </div>
            <p className="proj-desc">{p.desc}</p>
            {stars != null && stars > 0 && (
              <span className="proj-stars" aria-label={t.stars(stars)}>
                <span aria-hidden="true">★</span>
                {stars}
              </span>
            )}
            <span
              className="corner-notch corner-notch--compact"
              aria-hidden="true"
            >
              <span className="notch-arrow">↗</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

type GridProps = { items: ProjectCardItem[]; repoInfoBySlug: RepoInfoMap };

/**
 * /projects 是靜態頁（ISR），build 時沒有 query string。useSearchParams 在靜態
 * 預渲染時會往上找最近的 Suspense 改成 client render，所以 fallback 直接用預設
 * 狀態（開發分頁、無搜尋）把整個列表渲染進 HTML；hydrate 後再換成讀網址的版本。
 */
export default function ProjectFilterGrid(props: GridProps) {
  return (
    <Suspense
      fallback={
        <ProjectFilterGridView {...props} query="" designView={false} />
      }
    >
      <ProjectFilterGridWithParams {...props} />
    </Suspense>
  );
}

function ProjectFilterGridWithParams(props: GridProps) {
  const searchParams = useSearchParams();
  return (
    <ProjectFilterGridView
      {...props}
      query={searchParams.get("q") ?? ""}
      designView={searchParams.get("view") === "design"}
    />
  );
}

function ProjectFilterGridView({
  items,
  repoInfoBySlug,
  query,
  designView,
}: GridProps & { query: string; designView: boolean }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const filtered = useMemo(
    () =>
      items
        .filter((p) => matchesProject(p, query))
        .sort((a, b) => {
          const sa = repoInfoBySlug[a.slug]?.stars;
          const sb = repoInfoBySlug[b.slug]?.stars;
          if (sa == null && sb == null) return 0;
          if (sa == null) return 1;
          if (sb == null) return -1;
          return sb - sa;
        }),
    [items, query, repoInfoBySlug]
  );
  const inCategory = (
    p: ProjectCardItem,
    category: "development" | "design"
  ) =>
    Array.isArray(p.category)
      ? p.category.includes(category)
      : p.category === category;
  const development = filtered.filter((p) => inCategory(p, "development"));
  const designProjects = filtered.filter((p) => inCategory(p, "design"));
  const developmentCount = items.filter((p) =>
    inCategory(p, "development")
  ).length;
  const designCount = items.filter((p) => inCategory(p, "design")).length;

  const search = (value: string) => {
    // Next's native History API integration updates useSearchParams without
    // refetching the server page on every keystroke. Back restores the query.
    window.history.replaceState(
      null,
      "",
      localizePath(
        projectSearchPath(value, designView ? "design" : undefined),
        locale
      )
    );
  };

  const changeView = (view?: "design") => {
    window.history.replaceState(
      null,
      "",
      localizePath(projectSearchPath(query, view), locale)
    );
  };

  return (
    <>
      <div className="project-tabs" role="tablist" aria-label={t.categories}>
        <button
          type="button"
          role="tab"
          id="project-development-tab"
          aria-selected={!designView}
          aria-controls="project-development-panel"
          tabIndex={designView ? -1 : 0}
          onClick={() => changeView()}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              changeView("design");
              document.getElementById("project-design-tab")?.focus();
            }
          }}
        >
          {t.development} <span>{developmentCount}</span>
        </button>
        <button
          type="button"
          role="tab"
          id="project-design-tab"
          aria-selected={designView}
          aria-controls="project-design-panel"
          tabIndex={designView ? 0 : -1}
          onClick={() => changeView("design")}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              changeView();
              document.getElementById("project-development-tab")?.focus();
            }
          }}
        >
          {t.design} <span>{designCount}</span>
        </button>
      </div>
      <div className="project-toolbar">
        <div className="project-search-wrap">
          <label htmlFor="project-search" className="sr-only">
            {t.searchLabel}
          </label>
          <input
            id="project-search"
            className="likes-search"
            type="search"
            placeholder={t.placeholder}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="project-search-clear"
              onClick={() => search("")}
              aria-label={t.clearSearch}
            >
              ✕
            </button>
          )}
        </div>
        <span className="project-result-count" role="status">
          {designView
            ? query.trim()
              ? t.filteredCount(designProjects.length, designCount)
              : t.count(designCount)
            : query.trim()
              ? t.filteredCount(development.length, developmentCount)
              : t.count(developmentCount)}
        </span>
      </div>
      <div
        id="project-development-panel"
        role="tabpanel"
        aria-labelledby="project-development-tab"
        hidden={designView}
      >
        {development.length ? (
          <ProjectCards
            projects={development}
            query={query}
            repoInfoBySlug={repoInfoBySlug}
            locale={locale}
            active={!designView}
          />
        ) : (
          <div className="likes-empty">
            <p>{t.noMatch(query)}</p>
            <button
              className="btn-ghost"
              type="button"
              onClick={() => search("")}
            >
              {t.clearSearch}
            </button>
          </div>
        )}
      </div>
      <div
        id="project-design-panel"
        role="tabpanel"
        aria-labelledby="project-design-tab"
        hidden={!designView}
      >
        {designProjects.length ? (
          <ProjectCards
            projects={designProjects}
            query={query}
            view="design"
            repoInfoBySlug={repoInfoBySlug}
            locale={locale}
            active={designView}
          />
        ) : (
          <div className="likes-empty">
            <p>{t.noMatch(query)}</p>
            <button
              className="btn-ghost"
              type="button"
              onClick={() => search("")}
            >
              {t.clearSearch}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
