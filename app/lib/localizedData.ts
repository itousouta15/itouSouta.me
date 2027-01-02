import type { Locale } from "./i18n";
import { EXPERIENCE_SECTIONS, type ExperienceItem } from "../data/experience";
import { LIKE_CATEGORIES, type LikeCategory } from "../data/likes";
import { LINKS, type LinkItem } from "../data/links";
import { PROJECTS, type Project } from "../data/projects";
import { PROJECTS_EN_A } from "../data/en/projects-a";
import { PROJECTS_EN_B } from "../data/en/projects-b";
import { LIKES_EN } from "../data/en/likes";
import { LIKE_SUBS_EN, LIKE_TITLES_EN } from "../data/en/likeTitles";
import {
  EXPERIENCE_EN,
  EXPERIENCE_SECTIONS_EN,
  LINKS_EN,
} from "../data/en/misc";

const PROJECTS_EN = { ...PROJECTS_EN_A, ...PROJECTS_EN_B };

const PROJECT_TAGS_EN: Record<string, string> = {};

export function localizeProject(project: Project, locale: Locale): Project {
  if (locale === "zh") return project;
  const copy = PROJECTS_EN[project.slug];
  if (!copy) return project;
  return {
    ...project,
    title: copy.title,
    desc: copy.desc,
    tags: project.tags.map((tag) => PROJECT_TAGS_EN[tag] ?? tag),
    content: copy.content ?? project.content,
    screenshots: project.screenshots?.map((shot, index) => ({
      ...shot,
      alt: copy.screenshots?.[index]?.alt ?? shot.alt,
      caption: copy.screenshots?.[index]?.caption ?? shot.caption,
    })),
  };
}

export function projectsFor(locale: Locale): Project[] {
  return locale === "zh"
    ? PROJECTS
    : PROJECTS.map((project) => localizeProject(project, locale));
}

export function localizeLikeCategory(
  category: LikeCategory,
  locale: Locale
): LikeCategory {
  if (locale === "zh") return category;
  const copy = LIKES_EN[category.key];
  if (!copy) return category;
  return {
    ...category,
    label: copy.label,
    items: category.items.map((item) => {
      const text = copy.items[item.title];
      const title = text?.title ?? LIKE_TITLES_EN[item.title] ?? item.title;
      return text || title !== item.title
        ? {
            ...item,
            title,
            sub: text?.sub ?? (item.sub && LIKE_SUBS_EN[item.sub]) ?? item.sub,
            note: text?.note ?? item.note,
            tags: text?.tags ?? item.tags,
          }
        : item;
    }),
  };
}

export function likeCategoriesFor(locale: Locale): LikeCategory[] {
  return locale === "zh"
    ? LIKE_CATEGORIES
    : LIKE_CATEGORIES.map((category) => localizeLikeCategory(category, locale));
}

export function linksFor(locale: Locale): LinkItem[] {
  return locale === "zh"
    ? LINKS
    : LINKS.map((link) => ({
        ...link,
        name: LINKS_EN[link.href]?.name ?? link.name,
        desc: LINKS_EN[link.href]?.desc ?? link.desc,
      }));
}

export function experienceKey(item: Pick<ExperienceItem, "title" | "org">) {
  return `${item.title}|${item.org ?? ""}`;
}

export function localizeExperience(
  item: ExperienceItem,
  locale: Locale
): ExperienceItem {
  if (locale === "zh") return item;
  const copy = EXPERIENCE_EN[experienceKey(item)];
  return copy
    ? {
        ...item,
        title: copy.title,
        org: copy.org ?? item.org,
        desc: copy.desc ?? item.desc,
      }
    : item;
}

export function experienceSectionTitle(
  title: (typeof EXPERIENCE_SECTIONS)[number]["title"],
  locale: Locale
): string {
  return locale === "zh" ? title : (EXPERIENCE_SECTIONS_EN[title] ?? title);
}
