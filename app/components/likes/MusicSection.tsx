"use client";

import { useRef } from "react";
import Link from "next/link";
import type { MusicSnapshot } from "../../lib/music";
import { useHorizontalWheelScroll } from "../../hooks/useHorizontalWheelScroll";
import { localizePath } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";
import MusicCard from "./MusicCard";

export default function MusicSection({
  tracks,
  fallback = false,
}: MusicSnapshot & {
  /** Spotify 沒資料、改用手動整理的代表曲目時為 true：這些不是排行，不顯示名次 */
  fallback?: boolean;
}) {
  const locale = useLocale();
  const rowRef = useRef<HTMLDivElement>(null);
  useHorizontalWheelScroll(rowRef);

  return (
    <div className="like-category">
      <div className="like-cat-head">
        <div className="like-cat-head-text">
          <h2 className="like-cat-title">
            {locale === "en" ? "Music" : "音樂"}
          </h2>
        </div>
        <Link
          className="btn-ghost like-expand-btn"
          href={localizePath("/likes/music", locale)}
          style={{ textDecoration: "none" }}
        >
          {locale === "en" ? "See more" : "查看更多"}{" "}
          <span className="btn-arrow inset">→</span>
        </Link>
      </div>
      <div className="music-artist-row" ref={rowRef} data-lenis-prevent-wheel>
        {tracks.map((track, index) => (
          <MusicCard
            track={track}
            carousel
            priority={index < 2}
            showRank={!fallback}
            locale={locale}
            key={track.id}
          />
        ))}
      </div>
    </div>
  );
}
