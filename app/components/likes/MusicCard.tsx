import type { MusicTrack } from "../../lib/music";
import { likeCircleThumb } from "../../lib/imageThumb";
import type { Locale } from "../../lib/i18n";

export default function MusicCard({
  track,
  carousel = false,
  priority = false,
  showRank = true,
  locale = "zh",
}: {
  track: MusicTrack;
  carousel?: boolean;
  priority?: boolean;
  showRank?: boolean;
  locale?: Locale;
}) {
  return (
    <a
      className={`like-card like-card--square music-card${carousel ? " like-card--carousel" : ""}`}
      href={track.href || `https://open.spotify.com/track/${track.id}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="like-thumb">
        <img
          className="like-thumb-img"
          src={likeCircleThumb(track.cover)}
          alt=""
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
        {/* 底部毛玻璃：同一張封面模糊後疊上去，再用遮罩漸層淡出到上方的清晰封面 */}
        <img
          className="music-blur"
          src={likeCircleThumb(track.cover)}
          alt=""
          aria-hidden="true"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
        {showRank && (
          <span
            className="music-rank"
            title={locale === "en" ? "Spotify top tracks" : "Spotify 常聽排行"}
          >
            #{track.rank}
          </span>
        )}
        {/* hover 時從右側翻進來、在封面中央旋轉的 CD（純裝飾） */}
        <span className="music-disc-pos" aria-hidden="true">
          <span className="music-disc">
            <img
              className="music-disc-face"
              src={likeCircleThumb(track.cover)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </span>
        </span>
        {/* 歌名與歌手直接疊在封面底部，不另外做卡片內文區 */}
        <div className="music-info">
          <h3 className="like-title" title={track.title}>
            {track.title}
          </h3>
          <div className="like-sub" title={track.artist}>
            {track.artist}
          </div>
        </div>
      </div>
    </a>
  );
}
