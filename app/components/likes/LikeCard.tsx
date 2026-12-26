import { Like } from "../../data";
import { likeThumb, likeCircleThumb } from "../../lib/imageThumb";
import type { LiveInfo } from "../../hooks/useVtuberLiveStatus";

export default function LikeCard({
  l,
  carousel,
  layout,
  onClick,
  live,
  priority,
}: {
  l: Like;
  carousel?: boolean;
  layout?: "circle" | "square" | "book";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  live?: LiveInfo;
  priority?: boolean;
}) {
  // book 版型（小說／漫畫）的封面畫成一本立體的書，點開時 LikeBookModal
  // 會從 [data-like-book] 的位置把書「拿起來」翻開
  const book = layout === "book";
  const className = [
    "like-card",
    carousel && "like-card--carousel",
    layout === "circle" && "like-card--circle",
    layout === "square" && "like-card--square",
    book && "like-card--book",
    onClick && "like-card--clickable",
    live?.live && "like-card--live",
  ]
    .filter(Boolean)
    .join(" ");
  const thumb = book ? (
    <div className="like-thumb like-book">
      <div className="lb-book" data-like-book>
        <div className="lb-pages" />
        <div className="lb-cover">
          {l.cover ? (
            <img
              className="lb-cover-img"
              src={likeThumb(l.cover)}
              alt={l.title}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : undefined}
              decoding="async"
            />
          ) : (
            <span className="lb-cover-empty">IMAGE</span>
          )}
          {/* hover 時疊在封面上的書名；螢幕報讀器讀下面的 .like-body 就好 */}
          <span className="lb-caption" aria-hidden>
            <span className="lb-caption-title">{l.title}</span>
            {l.sub && <span className="lb-caption-sub">{l.sub}</span>}
          </span>
        </div>
      </div>
    </div>
  ) : null;
  const body = (
    <>
      {thumb ?? (
        <div className="like-thumb">
          <div className="like-thumb-clip">
            {l.cover ? (
              <img
                className="like-thumb-img"
                src={layout ? likeCircleThumb(l.cover) : likeThumb(l.cover)}
                alt={l.title}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : undefined}
                decoding="async"
              />
            ) : (
              <span>IMAGE</span>
            )}
          </div>
          {live?.live && <span className="like-live-badge">LIVE</span>}
        </div>
      )}
      <div className="like-body">
        <div className="like-title-row">
          <div className="like-title">{l.title}</div>
        </div>
        {layout !== "circle" && <div className="like-sub">{l.sub || " "}</div>}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {body}
      </button>
    );
  }

  // 開台時點下去直接跳直播間，沒開台就照舊連去頻道頁
  const href = (live?.live && live.url) || l.href;

  return href ? (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}
