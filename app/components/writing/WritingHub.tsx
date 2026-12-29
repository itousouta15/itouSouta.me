"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLenis } from "lenis/react";
import type { PostSummary } from "../../lib/postTypes";
import BlogPreviewImage from "./BlogPreviewImage";
import WritingPinIcon from "./WritingPinIcon";
import { localizePath } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";

const TEXT = {
  zh: {
    filters: "文章篩選",
    search: "搜尋文章",
    placeholder: "標題、內文、標籤…",
    timeline: "時間軸",
    yearLabel: (year: string, count: number) => `${year} 年，${count} 篇文章`,
    tags: "標籤",
    clear: "清除篩選",
    pinned: "置頂",
    empty: "沒有符合條件的文章，試試其他關鍵字或清除篩選。",
    monthLabel: (year: string, month: number, count: number) =>
      `${year} 年 ${month} 月，${count} 篇文章`,
    monthShort: (month: number) => `${month} 月`,
    result: (shown: number, total: number, active: boolean) =>
      `${shown} 篇文章${active ? `／共 ${total} 篇` : ""}`,
    words: (n: number) => `${n.toLocaleString("zh-TW")} 字`,
    minutes: (n: number) => `${n} 分鐘`,
  },
  en: {
    filters: "Post filters",
    search: "Search posts",
    placeholder: "Title, content, tags…",
    timeline: "Timeline",
    yearLabel: (year: string, count: number) =>
      `${year}, ${count} ${count === 1 ? "post" : "posts"}`,
    tags: "Tags",
    clear: "Clear filters",
    pinned: "Pinned",
    empty: "No posts match. Try other keywords or clear the filters.",
    monthLabel: (year: string, month: number, count: number) =>
      `${monthName(Number(year), month, "long")} ${year}, ${count} ${count === 1 ? "post" : "posts"}`,
    monthShort: (month: number) => monthName(2000, month, "short"),
    result: (shown: number, total: number, active: boolean) =>
      `${shown} ${shown === 1 ? "article" : "articles"}${active ? ` of ${total}` : ""}`,
    words: (n: number) =>
      `${n.toLocaleString("en-US")} ${n === 1 ? "word" : "words"}`,
    minutes: (n: number) => `${n} min read`,
  },
};

// React 18 drops a boolean `inert`; an empty string renders the attribute.
const inertWhen = (on: boolean) =>
  on ? ({ inert: "" } as unknown as { inert: boolean }) : {};

function monthName(year: number, month: number, style: "long" | "short") {
  return new Intl.DateTimeFormat("en", {
    month: style,
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export default function WritingHub({ posts }: { posts: PostSummary[] }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const params = new URLSearchParams(useSearchParams());
  params.delete("view");
  const query = params.get("q") ?? "";
  const tag = params.get("tag") ?? "";
  const month = params.get("month") ?? "";
  const previousMonth = useRef(month);
  const postsRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  // The timeline shows years first; a year's months open on demand. A year
  // holding the selected month (e.g. from a ?month= link) starts open.
  const [openYears, setOpenYears] = useState<Set<string>>(
    () => new Set(month ? [month.slice(0, 4)] : [])
  );
  useEffect(() => {
    if (!month) return;
    const year = month.slice(0, 4);
    setOpenYears((current) =>
      current.has(year) ? current : new Set(current).add(year)
    );
  }, [month]);
  const toggleYear = (year: string) =>
    setOpenYears((current) => {
      const next = new Set(current);
      if (!next.delete(year)) next.add(year);
      return next;
    });

  useLayoutEffect(() => {
    if (previousMonth.current === month) return;
    previousMonth.current = month;

    // Animate back to the top after the filtered list has rendered. Respect
    // reduced-motion and use the same smooth scroller as the rest of the site.
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const releaseHeight = () =>
      postsRef.current?.style.removeProperty("min-height");
    if (lenis && !reducedMotion) {
      // Discard Lenis's position from before the filtered list changed.
      lenis.stop();
      lenis.start();
      lenis.scrollTo(0, { lock: true, onComplete: releaseHeight });
    } else {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: reducedMotion ? "instant" : "smooth",
      });
      if (reducedMotion) releaseHeight();
    }

    // Native smooth scrolling has no Lenis completion callback. Keep the old
    // height until we reach the top so the browser cannot clamp mid-animation.
    if (lenis && !reducedMotion) return;
    let frame = 0;
    const deadline = performance.now() + 2000;
    const check = () => {
      if (window.scrollY <= 1 || performance.now() >= deadline) {
        releaseHeight();
      } else {
        frame = window.requestAnimationFrame(check);
      }
    };
    if (!reducedMotion) frame = window.requestAnimationFrame(check);
    return () => window.cancelAnimationFrame(frame);
  }, [month, lenis]);

  const tags = [...new Set(posts.flatMap((post) => post.tags))];
  const months = [
    ...new Set(
      posts
        .filter((post) => post.timestamp <= Date.now())
        .map((post) => post.date.slice(0, 7).replace("/", "-"))
    ),
  ]
    .sort()
    .reverse();
  const years = [...new Set(months.map((value) => value.slice(0, 4)))];
  const filtered = useMemo(() => {
    const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    return posts.filter(
      (post) =>
        (!tag || post.tags.includes(tag)) &&
        (!month || post.date.startsWith(month.replace("-", "/"))) &&
        terms.every((term) =>
          [
            post.title,
            post.description,
            post.searchText,
            ...post.categories,
            ...post.tags,
          ]
            .join(" ")
            .toLocaleLowerCase()
            .includes(term)
        )
    );
  }, [posts, query, tag, month]);
  const change = (key: string, value: string) => {
    if (
      key === "month" &&
      window.scrollY > 0 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      // Preserve the scrollable height while a short month replaces the full
      // list; otherwise the browser snaps to the new bottom before we animate.
      const container = postsRef.current;
      if (container) container.style.minHeight = `${container.offsetHeight}px`;
    }
    const next = new URLSearchParams(params);
    next.delete("category");
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(
      null,
      "",
      localizePath("/writing", locale) + (next.size ? `?${next}` : "")
    );
  };
  const active = Boolean(query || tag || month);
  return (
    <div className="writing-layout">
      <aside
        className="writing-filters"
        aria-label={t.filters}
        data-lenis-prevent
      >
        <label htmlFor="post-search">{t.search}</label>
        <input
          id="post-search"
          type="search"
          className="likes-search"
          placeholder={t.placeholder}
          value={query}
          onChange={(event) => change("q", event.target.value)}
        />
        <div className="writing-filter-label" id="writing-timeline-label">
          {t.timeline}
        </div>
        <nav
          className="writing-timeline"
          aria-labelledby="writing-timeline-label"
        >
          {years.map((year) => {
            const yearMonths = months.filter((value) =>
              value.startsWith(year + "-")
            );
            const counts = new Map(
              yearMonths.map((value) => [
                value,
                posts.filter((post) =>
                  post.date.startsWith(value.replace("-", "/"))
                ).length,
              ])
            );
            const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
            const expanded = openYears.has(year);
            const panelId = `writing-year-${year}`;
            return (
              <div
                className={`writing-timeline-year${expanded ? " is-open" : ""}`}
                key={year}
              >
                <h3>
                  <button
                    type="button"
                    className="writing-year-button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    aria-label={t.yearLabel(year, total)}
                    data-active={month.startsWith(year + "-") || undefined}
                    onClick={() => toggleYear(year)}
                  >
                    <svg
                      className="writing-year-chevron"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                    <span className="writing-year-label" aria-hidden="true">
                      {year}
                    </span>
                    <span className="writing-year-count" aria-hidden="true">
                      {total}
                    </span>
                  </button>
                </h3>
                <div
                  className="writing-year-panel"
                  id={panelId}
                  {...inertWhen(!expanded)}
                >
                  <div className="writing-year-clip">
                    <ol className="writing-timeline-months">
                      {yearMonths.map((value) => {
                        const count = counts.get(value) ?? 0;
                        return (
                          <li key={value}>
                            <button
                              type="button"
                              className="writing-month-button"
                              data-month={value}
                              aria-pressed={month === value}
                              aria-label={t.monthLabel(
                                year,
                                Number(value.slice(5)),
                                count
                              )}
                              onClick={() =>
                                change("month", month === value ? "" : value)
                              }
                            >
                              <span>
                                {t.monthShort(Number(value.slice(5)))}
                              </span>
                              <span aria-hidden="true">{count}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
        <div className="writing-filter-label">{t.tags}</div>
        <div className="writing-tag-list">
          {tags.map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={tag === item}
              onClick={() => change("tag", tag === item ? "" : item)}
            >
              #{item}
            </button>
          ))}
        </div>
        {active && (
          <button
            className="writing-clear"
            type="button"
            onClick={() => {
              const next = new URLSearchParams(params);
              for (const key of ["q", "category", "tag", "month"])
                next.delete(key);
              window.history.replaceState(
                null,
                "",
                localizePath("/writing", locale) + (next.size ? `?${next}` : "")
              );
            }}
          >
            {t.clear}
          </button>
        )}
      </aside>
      <div className="writing-posts" ref={postsRef}>
        <p className="writing-result" role="status">
          {t.result(filtered.length, posts.length, active)}
        </p>
        {filtered.length ? (
          <div className="writing-post-list">
            {filtered.map((post) => (
              <Link
                key={post.slug}
                className={`writing-post-card${post.cover ? "" : " writing-post-card--plain"}`}
                href={
                  localizePath(post.path, locale) +
                  (params.size ? `?${params}` : "")
                }
                prefetch={post.prefetch}
              >
                {post.cover && (
                  <div className="writing-post-cover-frame">
                    <BlogPreviewImage
                      className="writing-post-cover"
                      src={post.cover}
                      srcSet={post.coverSrcSet}
                      sizes="auto, (max-width: 760px) 100vw, 520px"
                      alt=""
                      width={post.coverWidth}
                      height={post.coverHeight}
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="writing-post-card-body">
                  <div className="writing-post-meta">
                    <time dateTime={post.dateISO}>{post.date}</time>
                    {post.pinned && <WritingPinIcon label={t.pinned} />}
                    <span>{t.words(post.wordCount)}</span>
                    <span>{t.minutes(post.readingMinutes)}</span>
                  </div>
                  <h2>{post.title}</h2>
                  <p>{post.description}</p>
                  <div className="writing-card-tags">
                    {post.categories.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                    {post.tags.map((item) => (
                      <span key={item}>#{item}</span>
                    ))}
                  </div>
                </div>
                <span
                  className="corner-notch corner-notch--compact"
                  aria-hidden="true"
                >
                  <span className="notch-arrow">↗</span>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="likes-empty">{t.empty}</p>
        )}
      </div>
    </div>
  );
}
