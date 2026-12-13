"use client";

import { useMemo, useState } from "react";
import type { MusicTrack } from "../../lib/music";
import { useLocale } from "../../lib/useLocale";
import MusicCard from "./MusicCard";

const TEXT = {
  zh: {
    label: "搜尋歌曲或歌手",
    placeholder: "搜尋歌曲或歌手…",
    source: "Spotify 常聽排行",
    fallbackSource: "精選歌曲",
    none: "沒有符合條件的歌曲",
    unavailable: "目前無法取得常聽歌曲",
  },
  en: {
    label: "Search songs or artists",
    placeholder: "Search songs or artists…",
    source: "Spotify top tracks",
    fallbackSource: "Selected songs",
    none: "No matching songs",
    unavailable: "Top tracks are unavailable right now",
  },
};

export default function MusicGrid({
  tracks,
  fallback = false,
}: {
  tracks: MusicTrack[];
  fallback?: boolean;
}) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const text = query.trim().toLocaleLowerCase();
    const items = tracks.filter(
      (track) =>
        !text ||
        `${track.title} ${track.artist}`.toLocaleLowerCase().includes(text)
    );
    return items.sort((a, b) => a.rank - b.rank);
  }, [tracks, query]);

  return (
    <>
      <div className="likes-toolbar music-toolbar">
        <label className="sr-only" htmlFor="music-search">
          {t.label}
        </label>
        <input
          id="music-search"
          className="likes-search"
          type="search"
          placeholder={t.placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span className="music-source">
          {fallback ? t.fallbackSource : t.source}
        </span>
      </div>
      {filtered.length ? (
        <div className="likes-grid music-grid">
          {filtered.map((track, index) => (
            <MusicCard
              key={track.id}
              track={track}
              priority={index < 2}
              showRank={!fallback}
              locale={locale}
            />
          ))}
        </div>
      ) : (
        <p className="likes-empty">{tracks.length ? t.none : t.unavailable}</p>
      )}
    </>
  );
}
