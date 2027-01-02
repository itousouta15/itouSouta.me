import type { Project } from "../../data";
import { sourceHostLabel } from "../../lib/repoHost";
import { getProjectScreenshots } from "../../lib/projectGallery";
import type { Locale } from "../../lib/i18n";
import ProjectGallery from "./ProjectGallery";
import ProjectMarkdown, { projectHeadings } from "./ProjectMarkdown";
import ArticleToc from "../writing/ArticleToc";

const TEXT = {
  zh: {
    intro: "專案介紹",
    aside: "專案技術與連結",
    tech: "使用技術",
    source: "原始碼",
    site: "網站",
    figma: "Figma 設計稿",
  },
  en: {
    intro: "About the project",
    aside: "Project tech and links",
    tech: "Built with",
    source: "Source code",
    site: "Website",
    figma: "Figma design",
  },
};

export default function ProjectDetailBody({
  project,
  locale = "zh",
}: {
  project: Project;
  locale?: Locale;
}) {
  const t = TEXT[locale];
  const headings = project.content ? projectHeadings(project.content) : [];
  const sourceLabel = (href: string) => {
    const label = sourceHostLabel(href);
    return label === "原始碼" ? t.source : label;
  };
  return (
    <>
      <ProjectGallery
        title={project.title}
        images={getProjectScreenshots(project)}
      />
      <div className="project-detail-layout">
        <div className="project-detail-story">
          {project.content?.trim() ? (
            <ProjectMarkdown content={project.content} locale={locale} />
          ) : (
            <section className="project-story-section">
              <h2>{t.intro}</h2>
              <p className="about-p">{project.desc}</p>
            </section>
          )}
        </div>
        <div className="project-detail-stack" data-lenis-prevent-wheel>
          {headings.length > 1 && <ArticleToc headings={headings} />}
          <aside className="project-detail-sidebar" aria-label={t.aside}>
            <h2 className="project-tech-title">{t.tech}</h2>
            <div className="proj-tags">
              {project.tags.map((tag) => (
                <span className="proj-tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <div className="proj-detail-actions">
              {project.href && (
                <a
                  className="btn-primary"
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {sourceLabel(project.href)}
                  <span className="btn-arrow dark" aria-hidden="true">
                    →
                  </span>
                </a>
              )}
              {project.siteUrl && (
                <a
                  className="btn-ghost"
                  href={project.siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.site}
                  <span className="btn-arrow inset" aria-hidden="true">
                    →
                  </span>
                </a>
              )}
              {project.demoUrl && (
                <a
                  className="btn-ghost"
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Demo
                  <span className="btn-arrow inset" aria-hidden="true">
                    →
                  </span>
                </a>
              )}
              {project.figmaUrl && (
                <a
                  className={project.href ? "btn-ghost" : "btn-primary"}
                  href={project.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.figma}
                  <span
                    className={`btn-arrow ${project.href ? "inset" : "dark"}`}
                    aria-hidden="true"
                  >
                    →
                  </span>
                </a>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
