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
        {showRank && (
          <span
            className="music-rank"
            title={locale === "en" ? "Spotify top tracks" : "Spotify 常聽排行"}
          >
            #{track.rank}
          </span>
        )}
      </div>
      <div className="like-body">
        <h3 className="like-title" title={track.title}>
          {track.title}
        </h3>
        <div className="like-sub" title={track.artist}>
          {track.artist}
        </div>
      </div>
    </a>
  );
}
