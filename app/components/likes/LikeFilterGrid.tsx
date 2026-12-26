"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Like } from "../../data";
import { sortLikesByRating } from "../../lib/sortLikes";
import { useVtuberLiveStatus } from "../../hooks/useVtuberLiveStatus";
import { useLocale } from "../../lib/useLocale";
import LikeCard from "./LikeCard";
import LikeBookModal from "./LikeBookModal";
import LikeModalShell from "./LikeModalShell";

type Selected = { like: Like; origin: HTMLElement | null };

const TEXT = {
  zh: { search: "搜尋名稱...", all: "全部", empty: "沒有符合條件的項目" },
  en: { search: "Search by name…", all: "All", empty: "No matching items" },
};

/**
 * ?like=<index>（例如從全站搜尋導過來）時自動打開對應 modal。
 * useSearchParams 獨立成這個不渲染任何東西的子元件並包自己的 Suspense：
 * 靜態預渲染時只有它退回 client render，卡片列表仍然完整輸出在 HTML 裡。
 */
function LikeQueryOpener({
  items,
  onOpen,
}: {
  items: Like[];
  onOpen: (like: Like) => void;
}) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const idx = searchParams.get("like");
    if (idx == null) return;
    const item = items[Number(idx)];
    if (item) onOpen(item);
  }, [searchParams, items, onOpen]);
  return null;
}

export default function LikeFilterGrid({
  items,
  layout,
}: {
  items: Like[];
  layout?: "circle" | "square" | "book";
}) {
  const text = TEXT[useLocale()];
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [selected, setSelected] = useState<Selected | null>(null);
  const openFromQuery = useCallback(
    (like: Like) => setSelected({ like, origin: null }),
    []
  );
  const useModal = layout !== "circle";
  const router = useRouter();
  const pathname = usePathname();
  // circle layout 目前只有 vtuber 分類在用，開台偵測跟著這個條件掛載即可
  const liveMap = useVtuberLiveStatus(layout === "circle");

  const closeModal = () => {
    setSelected(null);
    if (new URLSearchParams(window.location.search).has("like"))
      router.replace(pathname, { scroll: false });
  };

  const tags = useMemo(() => {
    const set = new Set<string>();
    items.forEach((l) => l.tags?.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = items.filter((l) => {
      if (activeTag && !l.tags?.includes(activeTag)) return false;
      if (
        q &&
        !l.title.toLowerCase().includes(q) &&
        !l.sub?.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
    return sortLikesByRating(
      result,
      "desc",
      (l) => !!(l.href && liveMap[l.href]?.live)
    );
  }, [items, query, activeTag, liveMap]);

  return (
    <>
      <div className="likes-toolbar">
        <input
          className="likes-search"
          type="text"
          inputMode="search"
          placeholder={text.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {tags.length > 0 && (
          <div className="likes-tag-row">
            <button
              type="button"
              className={`likes-tag-chip ${activeTag === null ? "active" : ""}`}
              onClick={() => setActiveTag(null)}
            >
              {text.all}
            </button>
            {tags.map((t) => (
              <button
                type="button"
                key={t}
                className={`likes-tag-chip ${activeTag === t ? "active" : ""}`}
                onClick={() => setActiveTag((cur) => (cur === t ? null : t))}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>
      {filtered.length > 0 ? (
        <div
          className={`likes-grid ${layout === "circle" ? "likes-grid--circle" : ""}`}
        >
          {filtered.map((l, i) => (
            <LikeCard
              l={l}
              layout={layout}
              priority={i < 2}
              key={l.href ?? l.title}
              onClick={
                useModal
                  ? (e) =>
                      setSelected({
                        like: l,
                        origin:
                          e.currentTarget.querySelector<HTMLElement>(
                            "[data-like-book]"
                          ),
                      })
                  : undefined
              }
              live={l.href ? liveMap[l.href] : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="likes-empty">{text.empty}</div>
      )}
      {useModal &&
        selected &&
        (layout === "book" ? (
          <LikeBookModal
            like={selected.like}
            origin={selected.origin}
            onClose={closeModal}
          />
        ) : (
          <LikeModalShell like={selected.like} onClose={closeModal} />
        ))}
      {useModal && (
        <Suspense fallback={null}>
          <LikeQueryOpener items={items} onOpen={openFromQuery} />
        </Suspense>
      )}
    </>
  );
}
