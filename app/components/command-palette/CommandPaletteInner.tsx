"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EXPERIENCE } from "../../data";
import { projectPath } from "../../lib/projectUrls";
import { features } from "../../template/config";
import { localizePath } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";
import {
  likeCategoriesFor,
  linksFor,
  localizeExperience,
  projectsFor,
} from "../../lib/localizedData";

interface SearchItem {
  id: string;
  title: string;
  sub?: string;
  href: string;
  external?: boolean;
  category: string;
  keywords?: string;
  likeCategory?: string;
  likeIndex?: number;
}

const TEXT = {
  zh: {
    page: "頁面",
    project: "專案",
    like: "收藏",
    links: "友鏈",
    experience: "經歷",
    pages: {
      about: "關於我",
      projects: "一些專案們",
      likes: "喜歡的東西",
      writing: "文章",
      api: "端點",
      links: "友鏈",
      experience: "經歷",
    },
    dialog: "全站搜尋",
    close: "關閉搜尋",
    placeholder: "搜尋...",
    hint: "↑↓ 選擇 · ↵ 前往 · ESC 關閉",
    empty: "沒有符合的結果",
  },
  en: {
    page: "Pages",
    project: "Projects",
    like: "Favorites",
    links: "Links",
    experience: "Experience",
    pages: {
      about: "About me",
      projects: "Projects",
      likes: "Favorites",
      writing: "Writing",
      api: "API",
      links: "Links",
      experience: "Experience",
    },
    dialog: "Site search",
    close: "Close search",
    placeholder: "Search...",
    hint: "↑↓ select · ↵ open · ESC close",
    empty: "No results",
  },
};

const ALL_PAGE_KEYS = [
  ["about", "/about"],
  ["projects", "/projects"],
  ["likes", "/likes"],
  ["writing", "/writing"],
  ["api", "/api"],
  ["links", "/links"],
  ["experience", "/experience"],
] as const;

const PAGE_KEYS = ALL_PAGE_KEYS.filter(
  ([key]) => key !== "api" || features.publicApi
);

const MAX_RESULTS = 40;

function groupResults(items: SearchItem[]) {
  const groups: { category: string; items: SearchItem[] }[] = [];
  const index = new Map<string, number>();
  for (const item of items) {
    let gi = index.get(item.category);
    if (gi === undefined) {
      gi = groups.length;
      index.set(item.category, gi);
      groups.push({ category: item.category, items: [] });
    }
    groups[gi].items.push(item);
  }
  return groups;
}

export default function CommandPaletteInner({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [remote, setRemote] = useState<SearchItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const baseItems = useMemo<SearchItem[]>(() => {
    const pages: SearchItem[] = PAGE_KEYS.map(([key, href]) => ({
      id: `page-${key}`,
      title: t.pages[key],
      href: localizePath(href, locale),
      category: t.page,
    }));
    const projects: SearchItem[] = projectsFor(locale).map((p) => ({
      id: `project-${p.slug}`,
      title: p.title,
      sub: p.desc,
      href: localizePath(projectPath(p), locale),
      category: t.project,
    }));
    const likes: SearchItem[] = likeCategoriesFor(locale).flatMap((cat) =>
      cat.items.map((item, i) => ({
        id: `like-${cat.key}-${i}`,
        title: item.title,
        sub: item.sub,
        href: localizePath(`/likes/${cat.key}?like=${i}`, locale),
        category: `${t.like}・${cat.label}`,
        likeCategory: cat.key,
        likeIndex: i,
      }))
    );
    const links: SearchItem[] = linksFor(locale).map((l, i) => ({
      id: `link-${i}`,
      title: l.name,
      sub: l.desc,
      href: l.href,
      external: true,
      category: t.links,
    }));
    const experience: SearchItem[] = EXPERIENCE.map((e, i) => {
      const item = localizeExperience(e, locale);
      return {
        id: `exp-${i}`,
        title: item.title,
        sub: item.org,
        href: localizePath("/experience", locale),
        category: t.experience,
      };
    });
    return [...pages, ...projects, ...likes, ...links, ...experience];
  }, [locale, t]);

  // 頁面讓位（html.search-open → .root 的 padding transition）要跟面板自己的
  // 進場／退場動畫在同一幀開始：面板是動態載入的，第一次打開時要等 chunk 下載完
  // 才渲染，若由外層在按下當下就加 class，頁面會先縮、面板晚一拍才出現。
  // 所以改在面板這裡切換，並用 layout effect 讓 class 跟 is-closing 同一次繪製生效。
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("search-open", open);
  }, [open]);
  useLayoutEffect(
    () => () => document.documentElement.classList.remove("search-open"),
    []
  );

  // On desktop the panel pushes the page aside and the page stays usable;
  // only on narrow screens, where the panel covers it, is scrolling locked.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    if (!window.matchMedia("(max-width: 960px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // 開啟搜尋面板時才載入文章的全文索引，靜態結果可以先顯示。
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/search-index?lang=${locale}`)
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((json) => {
        if (!cancelled) setRemote(json.items ?? []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const allItems = useMemo(
    () => [
      ...baseItems,
      ...remote.map((item) =>
        item.external
          ? item
          : { ...item, href: localizePath(item.href, locale) }
      ),
    ],
    [baseItems, remote, locale]
  );

  // 彩蛋：輸入 "67" 按下 Enter，關閉搜尋回到首頁後讓整個頁面輕輕左右擺動幾下
  // （致敬 Google 搜尋列的 67 彩蛋）。搖晃動畫掛在 body 上，setTimeout 是原生
  // 計時器，不受這個元件即將 unmount 影響，所以擺動能撐到動畫播完。
  const goHome67 = () => {
    onClose();
    const home = localizePath("/", locale);
    if (window.location.pathname !== home) router.push(home);
    const body = document.body;
    body.classList.remove("shake-67");
    void body.offsetWidth; // 強制 reflow，確保重新播放動畫
    body.classList.add("shake-67");
    setTimeout(() => body.classList.remove("shake-67"), 1400);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, MAX_RESULTS);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.sub?.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.keywords?.toLowerCase().includes(q)
      )
      .slice(0, MAX_RESULTS);
  }, [query, allItems]);

  const groups = useMemo(() => groupResults(results), [results]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // 遠端項目補進來時結果會變長（都接在後面），保險起見夾住索引不要指到界外
  useEffect(() => {
    setActiveIndex((i) => Math.min(i, Math.max(0, results.length - 1)));
  }, [results.length]);

  // 鍵盤上下移動時讓選中的項目保持在可視範圍內
  useEffect(() => {
    listRef.current
      ?.querySelector(".search-item.is-active")
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const goTo = (item: SearchItem) => {
    onClose();
    if (item.likeCategory != null && item.likeIndex != null) {
      // 導到收藏分類頁，由該頁讀 ?like= 觸發對應的 client-side modal
      router.push(
        localizePath(
          `/likes/${item.likeCategory}?like=${item.likeIndex}`,
          locale
        )
      );
    } else if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.href);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (query.trim() === "67") {
        goHome67();
        return;
      }
      if (query.trim() === "114514") {
        onClose();
        // 等搜尋面板播完收合動畫、unmount 之後，再啟動 Google Gravity 彩蛋
        setTimeout(
          () => window.dispatchEvent(new Event("gravity:activate")),
          450
        );
        return;
      }
      const item = results[activeIndex];
      if (item) goTo(item);
    }
  };

  return (
    <aside
      className={`search-panel${open ? "" : " is-closing"}`}
      role="dialog"
      aria-modal="false"
      aria-label={t.dialog}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="search-panel-head">
        <label className="search-field">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder={t.placeholder}
            aria-label={t.dialog}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </label>
        <button
          type="button"
          className="search-close"
          onClick={onClose}
          aria-label={t.close}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div className="search-hint">{t.hint}</div>
      {/* 電腦版 Lenis 不攔截搜尋結果內部的捲動。 */}
      <div className="search-results" ref={listRef} data-lenis-prevent>
        {/* Keyed by the query so every new search replays the cascade. */}
        <div className="search-results-inner" key={query}>
          {results.length === 0 && (
            <div className="search-empty">{t.empty}</div>
          )}
          {groups.map((group) => (
            <section className="search-group" key={group.category}>
              <div className="search-group-head">{group.category}</div>
              {group.items.map((item) => {
                const flatIndex = results.indexOf(item);
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={`search-item${flatIndex === activeIndex ? " is-active" : ""}`}
                    style={{ "--i": flatIndex } as React.CSSProperties}
                    onMouseEnter={() => setActiveIndex(flatIndex)}
                    onClick={() => goTo(item)}
                  >
                    <span className="search-item-title">{item.title}</span>
                    {item.sub && (
                      <span className="search-item-sub">{item.sub}</span>
                    )}
                    <span className="search-item-arrow" aria-hidden="true">
                      {item.external ? "↗" : "→"}
                    </span>
                  </button>
                );
              })}
            </section>
          ))}
        </div>
      </div>
    </aside>
  );
}
