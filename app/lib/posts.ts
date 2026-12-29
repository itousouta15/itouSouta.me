import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import importedImages from "../../content/blog/images.json";
import localImages from "../../content/blog/local-images.json";
import { inspectMarkdown } from "./blogMarkdown";
import { formatDate, type Locale } from "./i18n";
import type { BlogPost, PostSummary } from "./postTypes";

const directory = path.join(process.cwd(), "content/blog");
const SLUG = /^[A-Za-z0-9_-]+$/;
const list = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value ? [value] : []).filter(
    (item): item is string => typeof item === "string"
  );

export interface BlogImageData {
  width: number;
  height: number;
  variants: { src: string; width: number }[];
}
// import-blog 會重建 images.json，後續新增文章的縮圖另存。
const images: Record<string, BlogImageData> = {
  ...importedImages,
  ...localImages,
};
export function blogImage(src: string): BlogImageData | undefined {
  let key = src;
  try {
    key = decodeURI(src);
  } catch {
    /* An external URL need not be decoded. */
  }
  return images[key];
}
export function blogImagePreview(src: string, width = 960): string {
  const variants = blogImage(src)?.variants ?? [];
  return (
    variants.find((item) => item.width >= width)?.src ??
    variants.at(-1)?.src ??
    src
  );
}

interface PostTranslation {
  title: string;
  description?: string;
  categories?: string[];
  tags?: string[];
  content: string;
}

/** 英文譯文放在 content/blog/en/<同名>.md，只覆寫文字欄位，其餘中繼資料沿用中文原文。 */
function readTranslation(filename: string): PostTranslation | undefined {
  const file = path.join(directory, "en", filename);
  if (!existsSync(file)) return undefined;
  const { data, content } = matter(readFileSync(file, "utf8"));
  if (typeof data.title !== "string" || !data.title.trim())
    throw new Error(`Missing translated article title: ${filename}`);
  return {
    title: data.title.trim(),
    description:
      typeof data.description === "string" ? data.description : undefined,
    categories: data.categories ? list(data.categories) : undefined,
    tags: data.tags ? list(data.tags) : undefined,
    content,
  };
}

export function hasEnglishTranslation(slug: string): boolean {
  const post = getPostBySlug(slug);
  return Boolean(
    post && existsSync(path.join(directory, "en", `${post.slug}.md`))
  );
}

/* 建置／正式環境的內容不會變動：快取檔案清單與解析結果，
   避免每篇文章渲染時都重新解析全部文章（O(N²)）。開發環境不快取，才能即時看到修改。 */
const CACHE = process.env.NODE_ENV === "production";
let fileCache: string[] | undefined;
const postCache = new Map<string, BlogPost | undefined>();
const listFiles = () =>
  CACHE ? (fileCache ??= readdirSync(directory)) : readdirSync(directory);

export function getPostBySlug(
  slug: string,
  locale: Locale = "zh"
): BlogPost | undefined {
  if (!CACHE) return loadPost(slug, locale);
  const key = `${locale}:${slug.toLowerCase()}`;
  if (!postCache.has(key)) postCache.set(key, loadPost(slug, locale));
  return postCache.get(key);
}

function loadPost(slug: string, locale: Locale): BlogPost | undefined {
  if (!SLUG.test(slug)) return undefined;
  const filename = listFiles().find(
    (file) =>
      file.endsWith(".md") &&
      file.slice(0, -3).toLowerCase() === slug.toLowerCase()
  );
  if (!filename) return undefined;
  const { data, content } = matter(
    readFileSync(path.join(directory, filename), "utf8")
  );
  const canonical = filename.slice(0, -3);
  if (data.draft === true) return undefined;
  if (typeof data.title !== "string" || !data.title.trim())
    throw new Error(`Missing article title: ${filename}`);
  const rawDate =
    data.date instanceof Date
      ? data.date.toISOString()
      : String(data.date ?? "");
  const dateISO = /^\d{4}-\d\d-\d\d$/.test(rawDate)
    ? rawDate + "T00:00:00+08:00"
    : rawDate;
  const timestamp = Date.parse(dateISO);
  if (!Number.isFinite(timestamp))
    throw new Error(`Invalid article date: ${filename}`);
  const translation = locale === "en" ? readTranslation(filename) : undefined;
  const body = translation?.content ?? content;
  const inspected = inspectMarkdown(body);
  const originalCover = typeof data.cover === "string" ? data.cover : "";
  const cover = blogImage(originalCover);
  // 卡片轉場會放大封面，從 960px 起選圖；最大尺寸直接用原檔，避免再壓縮。
  const coverSources = cover?.variants
    .filter(({ width }) => width >= 960 && width < cover.width)
    .map(({ src, width }) => `${src} ${width}w`);
  if (cover) coverSources?.push(`${originalCover} ${cover.width}w`);
  return {
    slug: canonical,
    path:
      locale === "en" ? `/en/writing/${canonical}` : `/writing/${canonical}`,
    untranslated: locale === "en" && !translation,
    title: translation?.title ?? data.title.trim(),
    date: formatDate(timestamp, locale),
    dateISO,
    timestamp,
    updated:
      typeof data.updated === "string" &&
      Number.isFinite(Date.parse(data.updated))
        ? data.updated
        : undefined,
    categories:
      translation?.categories ?? list(data.categories ?? data.category),
    tags: translation?.tags ?? list(data.tags),
    description:
      translation?.description ??
      (translation === undefined && typeof data.description === "string"
        ? data.description
        : inspected.description),
    explicitDescription:
      translation?.description !== undefined ||
      (translation === undefined && typeof data.description === "string"),
    cover: blogImagePreview(originalCover),
    coverSrcSet: coverSources?.join(", "),
    coverWidth: cover?.width,
    coverHeight: cover?.height,
    originalCover,
    pinned: data.pinned === true,
    unlisted: data.unlisted === true,
    wordCount: inspected.wordCount,
    readingMinutes: inspected.readingMinutes,
    searchText:
      data.searchCode === false ? inspected.plainText : inspected.searchText,
    prefetch: data.prefetch === false ? false : undefined,
    headings: inspected.headings,
    translations: Object.fromEntries(
      Object.entries(data.translations ?? {}).filter(
        ([locale, url]) =>
          ["en", "ja"].includes(locale) &&
          typeof url === "string" &&
          /^https:\/\/blog\.itousouta\.me\/(en|ja)\//.test(url)
      )
    ),
    legacyPath:
      typeof data.legacyPath === "string" ? data.legacyPath : undefined,
    deferredHighlight: data.deferredHighlight === true,
    content: body,
  };
}

export function getAllPosts(
  includeUnlisted = false,
  locale: Locale = "zh"
): BlogPost[] {
  return listFiles()
    .filter((file) => file.endsWith(".md"))
    .flatMap((file) => {
      const post = getPostBySlug(file.slice(0, -3), locale);
      return post && (includeUnlisted || !post.unlisted) ? [post] : [];
    })
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) ||
        b.timestamp - a.timestamp ||
        a.slug.localeCompare(b.slug)
    );
}

export function getPostSummaries(locale: Locale = "zh"): PostSummary[] {
  return getAllPosts(false, locale).map(
    ({
      content: _content,
      headings: _headings,
      originalCover: _originalCover,
      deferredHighlight: _deferredHighlight,
      ...summary
    }) => summary
  );
}

/** A future-dated post does not become the latest RSS date. */
export function getPublishedPosts(locale: Locale = "zh"): BlogPost[] {
  return getAllPosts(false, locale)
    .filter((post) => post.timestamp <= Date.now())
    .sort((a, b) => b.timestamp - a.timestamp);
}
