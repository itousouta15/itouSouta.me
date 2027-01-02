import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, permanentRedirect } from "next/navigation";
// 文章列表與文章頁專用的樣式：只打包進這兩個路由，不再全站載入
import "katex/dist/katex.min.css";
import "../components/writing/writing.css";
import PageHead from "../components/PageHead";
import ArticleToc from "../components/writing/ArticleToc";
import BlogMarkdown from "../components/writing/BlogMarkdown";
import BlogPreviewImage from "../components/writing/BlogPreviewImage";
import WritingHub from "../components/writing/WritingHub";
import WritingPinIcon from "../components/writing/WritingPinIcon";
import GuestbookSection from "../components/guestbook/GuestbookSection";
import { localizePath, type Locale } from "../lib/i18n";
import {
  getAllPosts,
  getPostBySlug,
  getPostSummaries,
  hasEnglishTranslation,
} from "../lib/posts";
import { pageMetadata, SITE_URL } from "../lib/seo";
import { site } from "../template/config";
import { available } from "../template/availability";
import { getMergedThoughts } from "../lib/mergedThoughts";
import { getReactionCounts } from "../lib/kv";
import ThoughtsList from "../components/thoughts/ThoughtsList";

const TEXT = {
  zh: {
    title: "文章",
    description: `${site.author.name} 的文章與生活紀錄。`,
    lead: "寫下學到的，也留住生活裡的片段。",
    pinned: "置頂",
    words: (n: number) => `${n.toLocaleString("zh-TW")} 字`,
    minutes: (n: number) => `${n} 分鐘`,
    back: "返回文章列表",
    info: "文章資訊與目錄",
    published: "發布時間",
    reading: "閱讀",
    taxonomy: "分類與標籤",
    otherLanguages: "其他語言",
    adjacent: "上一篇與下一篇",
    previous: "上一篇",
    next: "下一篇",
    untranslated: "",
    original: "中文",
    english: "English",
  },
  en: {
    title: "Writing",
    description: `Articles and life notes by ${site.en.author.name}.`,
    lead: "What I learn, and the moments worth keeping.",
    pinned: "Pinned",
    words: (n: number) => `${n.toLocaleString("en-US")} words`,
    minutes: (n: number) => `${n} min read`,
    back: "Back to articles",
    info: "Article details and contents",
    published: "Published",
    reading: "Reading",
    taxonomy: "Categories and tags",
    otherLanguages: "Other languages",
    adjacent: "Previous and next articles",
    previous: "Previous",
    next: "Next",
    untranslated:
      "This article hasn't been translated into English yet. The original Chinese text is shown below.",
    original: "中文",
    english: "English",
  },
} as const;

const META_ICON = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function writingMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: TEXT[locale].title,
    description: TEXT[locale].description,
    path: localizePath("/writing", locale),
    locale,
  });
}

async function Updates({ locale }: { locale: Locale }) {
  const items = await getMergedThoughts();
  if (!items.length) return null;
  const counts = available.reactions
    ? await getReactionCounts().catch(() => null)
    : null;
  return (
    <section>
      <h2>{locale === "en" ? "Recent updates" : "近期動態"}</h2>
      <ThoughtsList items={items} reactionCounts={counts} fallback={[]} />
    </section>
  );
}

export function WritingView({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const posts = getPostSummaries(locale);
  return (
    <section>
      <PageHead title={t.title} />
      <Suspense
        fallback={
          <div className="writing-post-list">
            {posts.map((post) => (
              <Link
                className="writing-post-card writing-post-card--plain"
                href={post.path}
                prefetch={post.prefetch}
                key={post.slug}
              >
                <div className="writing-post-card-body">
                  <div className="writing-post-meta">
                    <time dateTime={post.dateISO}>{post.date}</time>
                    {post.pinned && <WritingPinIcon label={t.pinned} />}
                    <span>{t.words(post.wordCount)}</span>
                    <span>{t.minutes(post.readingMinutes)}</span>
                  </div>
                  <h2>{post.title}</h2>
                  <p>{post.description}</p>
                </div>
              </Link>
            ))}
          </div>
        }
      >
        <WritingHub posts={posts} />
      </Suspense>
      {(available.threads || available.liveThoughts || available.github) && (
        <Suspense fallback={null}>
          <Updates locale={locale} />
        </Suspense>
      )}
    </section>
  );
}

export function postMetadata(slug: string, locale: Locale): Metadata {
  const post = getPostBySlug(slug, locale);
  if (!post) notFound();
  const metadata = pageMetadata({
    title: post.title,
    description: post.description,
    path: post.path,
    locale: post.untranslated ? "zh" : locale,
  });
  const hasEnglish = hasEnglishTranslation(post.slug);
  const zhPath = `/writing/${post.slug}`;
  const hidden = post.unlisted || post.untranslated;
  return {
    ...metadata,
    ...(hidden ? { robots: { index: false, follow: false } } : {}),
    alternates: {
      canonical: post.untranslated ? zhPath : post.path,
      ...(!hidden && {
        languages: {
          "zh-TW": zhPath,
          ...(hasEnglish ? { en: `/en/writing/${post.slug}` } : {}),
          ...(Object.entries(post.translations).filter(
            ([code]) => !(code === "en" && hasEnglish)
          ).length
            ? Object.fromEntries(
                Object.entries(post.translations).filter(
                  ([code]) => !(code === "en" && hasEnglish)
                )
              )
            : {}),
        },
        types: {
          "application/rss+xml":
            locale === "en" ? "/en/writing/feed.xml" : "/writing/feed.xml",
        },
      }),
    },
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      ...(post.timestamp <= Date.now() ? { publishedTime: post.dateISO } : {}),
      authors: [SITE_URL],
      tags: post.tags,
      images: post.cover ? [{ url: post.cover, alt: post.title }] : undefined,
    },
    twitter: {
      ...metadata.twitter,
      images: post.cover ? [post.cover] : undefined,
    },
  };
}

export function PostView({ slug, locale }: { slug: string; locale: Locale }) {
  const t = TEXT[locale];
  const post = getPostBySlug(slug, locale);
  if (!post) notFound();
  if (post.slug !== slug) permanentRedirect(post.path);
  const posts = getAllPosts(false, locale);
  const index = posts.findIndex((item) => item.slug === post.slug);
  const previous = index >= 0 ? posts[index - 1] : undefined;
  const next = index >= 0 ? posts[index + 1] : undefined;
  const contentLang = post.untranslated || locale === "zh" ? "zh-Hant" : "en";
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: SITE_URL + post.path,
    mainEntityOfPage: SITE_URL + post.path,
    inLanguage: contentLang,
    author: { "@type": "Person", name: site.author.name, url: SITE_URL },
    ...(post.timestamp <= Date.now() ? { datePublished: post.dateISO } : {}),
    ...(post.updated ? { dateModified: post.updated } : {}),
    image: post.cover ? SITE_URL + post.cover : undefined,
    wordCount: post.wordCount,
  };
  return (
    <article className="blog-article" lang={contentLang}>
      {!post.unlisted && !post.untranslated && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(article).replace(/</g, "\\u003c"),
          }}
        />
      )}
      {/* 返回鍵在導覽列左邊的水滴裡（components/chrome/Header.tsx） */}
      <header className="blog-article-header">
        <div className="writing-card-tags blog-article-tags">
          {post.categories.map((item) => (
            <span key={item}>{item}</span>
          ))}
          {post.tags.map((item) => (
            <Link
              href={`${localizePath("/writing", locale)}?tag=${encodeURIComponent(item)}`}
              key={item}
            >
              #{item}
            </Link>
          ))}
        </div>
        <div className="blog-article-title">
          <h1>{post.title}</h1>
        </div>
        {post.explicitDescription && <p>{post.description}</p>}
        <ul className="blog-article-info" aria-label={t.info}>
          <li>
            <svg {...META_ICON} role="img" aria-label={t.published}>
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
            <time dateTime={post.dateISO}>{post.date}</time>
            {post.pinned && <WritingPinIcon label={t.pinned} />}
          </li>
          <li>
            <svg {...META_ICON} aria-hidden="true">
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M9 13h6M9 17h6" />
            </svg>
            {t.words(post.wordCount)}
          </li>
          <li>
            <svg {...META_ICON} role="img" aria-label={t.reading}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {t.minutes(post.readingMinutes)}
          </li>
        </ul>
        {post.untranslated && (
          <p className="blog-untranslated" lang="en" role="note">
            {t.untranslated}{" "}
            <Link href={`/writing/${post.slug}`} hrefLang="zh-TW">
              中文原文 →
            </Link>
          </p>
        )}
        {post.cover && (
          <div className="blog-article-cover-frame">
            <BlogPreviewImage
              className="blog-article-cover"
              src={post.cover}
              alt=""
              width={post.coverWidth ?? 960}
              height={post.coverHeight ?? 540}
              loading="eager"
              srcSet={post.coverSrcSet}
              sizes="(max-width: 760px) calc(100vw - 40px), 1200px"
            />
          </div>
        )}
      </header>
      <div className="blog-article-layout">
        <div className="blog-article-content">
          <BlogMarkdown
            content={post.content}
            deferredHighlight={post.deferredHighlight}
            locale={locale}
          />
          <nav className="blog-adjacent" aria-label={t.adjacent}>
            {previous ? (
              <Link href={previous.path}>
                <small>{t.previous}</small>
                <strong>← {previous.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={next.path}>
                <small>{t.next}</small>
                <strong>{next.title} →</strong>
              </Link>
            )}
          </nav>
        </div>
        <aside className="blog-article-sidebar" data-lenis-prevent>
          <ArticleToc headings={post.headings} />
        </aside>
      </div>
      {available.guestbook && <GuestbookSection pagePath={post.path} />}
    </article>
  );
}
