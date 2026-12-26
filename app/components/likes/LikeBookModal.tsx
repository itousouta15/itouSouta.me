"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { Like } from "../../data";
import { likeThumb } from "../../lib/imageThumb";
import { StarRating } from "../../lib/ratingStars";
import { useLocale } from "../../lib/useLocale";

/*
 * 書本 modal：點卡片後，書從卡片原本的位置飛到畫面中央（FLIP），接著封面沿書脊
 * 翻開。寬螢幕翻成左右跨頁（封面內頁放基本資料、右頁放心得）；窄螢幕放不下
 * 跨頁，封面翻開時直接淡出，只留右頁。關閉時整段倒著播回卡片上。
 *
 * 飛出去和翻頁用 CSS transition 驅動，這裡只負責切換 phase（飛回卡片那段例外，
 * 見 requestClose 裡的 flyBack）：
 *   from   → 書疊在來源卡片上（transform = FLIP），背景透明
 *   center → 書飛到畫面中央，還沒翻開
 *   open   → 封面翻開
 * 下面幾個時長要跟 globals.css 的 .bm-* transition 搭配（翻頁時長經由 --open-ms 傳進去）。
 */
const FLY_MS = 560;
const OPEN_MS = 900;
const CLOSE_FLIP_MS = 620;
const FLY_BACK_MS = 460;
const SPREAD_MIN_WIDTH = 760;

const TEXT = {
  zh: {
    close: "關閉",
    rating: "評分",
    details: "查看詳情",
    note: "心得",
    noNote: "這本還沒寫心得 owo",
  },
  en: {
    close: "Close",
    rating: "Rating",
    details: "View details",
    note: "Notes",
    noNote: "No notes on this one yet.",
  },
};

type Phase = "from" | "center" | "open";

interface Geo {
  spread: boolean;
  w: number;
  h: number;
  left: number;
  top: number;
}

/*
 * 桌面版 <html> 有 `zoom: var(--site-zoom)`（1.15～1.9）。innerWidth 和
 * getBoundingClientRect 回傳的是實際螢幕像素，但寫進 inline style 的 px 會再被
 * zoom 放大一次——所以量到的值一律先除以 zoom，換成「樣式座標」再用。
 */
function siteZoom() {
  return parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
}

function computeGeo(): Geo {
  const z = siteZoom();
  const vw = window.innerWidth / z;
  const vh = window.innerHeight / z;
  // 斷點跟 CSS media query 一樣用實際螢幕寬度判斷
  const spread = window.innerWidth >= SPREAD_MIN_WIDTH;
  let w: number;
  let h: number;
  if (spread) {
    h = Math.min(vh * 0.66, 500);
    w = h * 0.7;
    const maxW = (vw - 120) / 2;
    if (w > maxW) w = maxW;
  } else {
    w = Math.min(vw - 48, 380);
    h = Math.min(vh * 0.74, w * 1.45);
  }
  w = Math.round(w);
  h = Math.round(h);
  return {
    spread,
    w,
    h,
    left: Math.round((vw - w) / 2),
    top: Math.round((vh - h) / 2),
  };
}

interface Flip {
  x: number;
  y: number;
  sx: number;
  sy: number;
}

/** 把置中的書壓回來源卡片位置需要的位移／縮放；來源不在畫面上時回傳 null（改用淡入淡出）。 */
function flipFrom(origin: HTMLElement | null, geo: Geo): Flip | null {
  if (!origin || !origin.isConnected) return null;
  const r = origin.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  if (r.bottom < 0 || r.top > window.innerHeight) return null;
  if (r.right < 0 || r.left > window.innerWidth) return null;
  const z = siteZoom();
  return {
    x: r.left / z - geo.left,
    y: r.top / z - geo.top,
    sx: r.width / z / geo.w,
    sy: r.height / z / geo.h,
  };
}

const flipCss = (f: Flip) =>
  `translate(${f.x}px, ${f.y}px) scale(${f.sx}, ${f.sy})`;

const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

function Meta({
  like,
  t,
  className,
}: {
  like: Like;
  t: (typeof TEXT)["zh"];
  className: string;
}) {
  return (
    <div className={className}>
      <h2 className="bm-title">{like.title}</h2>
      {like.sub && <div className="bm-sub">{like.sub}</div>}
      {like.tags && like.tags.length > 0 && (
        <div className="bm-tags">
          {like.tags.map((tag) => (
            <span key={tag} className="bm-tag">
              {tag}
            </span>
          ))}
        </div>
      )}
      {like.personRating != null && (
        <div className="bm-rating">
          <span className="bm-label">{t.rating}</span>
          <StarRating rating={like.personRating} />
        </div>
      )}
      {like.href && (
        <a
          href={like.href}
          target="_blank"
          rel="noopener noreferrer"
          className="bm-link"
        >
          {t.details} <span aria-hidden>→</span>
        </a>
      )}
    </div>
  );
}

export default function LikeBookModal({
  like,
  origin,
  onClose,
}: {
  like: Like;
  /** 卡片上的書本元素（[data-like-book]）；從搜尋直接打開時沒有來源 */
  origin: HTMLElement | null;
  onClose: () => void;
}) {
  const t = TEXT[useLocale()];
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const k = reduced ? 0 : 1;
  const [geo, setGeo] = useState(computeGeo);
  const [phase, setPhase] = useState<Phase>("from");
  const [flip] = useState(() => {
    const f = flipFrom(origin, computeGeo());
    return f && flipCss(f);
  });
  const [openMs, setOpenMs] = useState(OPEN_MS);
  // 飛回卡片那段改由 rAF 直接寫 stage 的 style，React 不再管 transform/opacity
  const [manualFly, setManualFly] = useState(false);
  const closingRef = useRef(false);
  const phaseRef = useRef<Phase>("from");
  const timers = useRef<number[]>([]);
  const rafRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  phaseRef.current = phase;
  // 外層的 onClose 每次 render 都是新函式，用 ref 接住，requestClose 才能維持穩定
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  // 卡片上那本書在 modal 開著的期間先藏起來，看起來才像是「被拿起來」
  useLayoutEffect(() => {
    if (!origin) return;
    const prev = origin.style.visibility;
    origin.style.visibility = "hidden";
    return () => {
      origin.style.visibility = prev;
    };
  }, [origin]);

  // 開場：先讓 "from" 畫出一幀，再切到 center 觸發 transition
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setPhase("center");
        later(() => {
          if (!closingRef.current) setPhase("open");
        }, FLY_MS * k);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cancelAnimationFrame(rafRef.current);
      // requestClose 會換掉 timers.current，所以卸載時讀當下最新的那份
      // eslint-disable-next-line react-hooks/exhaustive-deps
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "open") closeBtnRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // 桌面版的 Lenis 不吃 body overflow:hidden，在背景上滾滾輪頁面照樣會動；
  // modal 開著的期間整個停掉（也順便煞住點下去那一刻還沒停的慣性捲動）
  useEffect(() => {
    if (!lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [lenis]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];

    /*
     * 飛回去時每一幀都重新量卡片位置再內插，而不是關閉當下量一次就交給 CSS
     * transition：頁面要是還在動（平滑捲動的慣性、手機原生捲動），只量一次
     * 會飛到卡片「剛才」的位置。CSS transition 中途改目標又會重新計時，所以這段用 rAF。
     */
    const flyBack = () => {
      const g = computeGeo();
      const dur = FLY_BACK_MS * k;
      let last = flipFrom(origin, g);
      const fade = !last;
      setManualFly(true);
      setPhase("from");
      const t0 = performance.now();
      const step = (now: number) => {
        const stage = stageRef.current;
        const p = dur ? Math.min(1, (now - t0) / dur) : 1;
        const e = easeInOutCubic(p);
        if (stage) {
          if (fade) {
            stage.style.transform = `translateY(${28 * e}px) scale(${1 - 0.18 * e})`;
            stage.style.opacity = String(1 - e);
          } else {
            last = flipFrom(origin, g) ?? last;
            const f = last!;
            stage.style.transform = flipCss({
              x: f.x * e,
              y: f.y * e,
              sx: 1 + (f.sx - 1) * e,
              sy: 1 + (f.sy - 1) * e,
            });
          }
        }
        if (p < 1) rafRef.current = requestAnimationFrame(step);
        else onCloseRef.current();
      };
      rafRef.current = requestAnimationFrame(step);
    };

    if (phaseRef.current === "open") {
      setOpenMs(CLOSE_FLIP_MS);
      setPhase("center");
      later(flyBack, CLOSE_FLIP_MS * k);
    } else {
      flyBack();
    }
  }, [k, later, origin]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    const onResize = () => setGeo(computeGeo());
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.body.style.overflow = "hidden";
    const returnFocus = origin?.closest("button");
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = "";
      returnFocus?.focus({ preventScroll: true });
    };
  }, [requestClose, origin]);

  const atOrigin = phase === "from";
  const stageStyle: CSSProperties = manualFly
    ? {
        left: geo.left,
        top: geo.top,
        width: geo.w,
        height: geo.h,
        transition: "none",
      }
    : {
        left: geo.left,
        top: geo.top,
        width: geo.w,
        height: geo.h,
        transform: atOrigin ? (flip ?? "translateY(28px) scale(0.82)") : "none",
        opacity: atOrigin && !flip ? 0 : 1,
        transition: reduced
          ? "none"
          : `transform ${FLY_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${FLY_MS}ms ease`,
      };

  return createPortal(
    <div
      className={`bm ${geo.spread ? "is-spread" : "is-single"}`}
      data-phase={phase}
      data-visible={!atOrigin}
      style={{ "--open-ms": `${openMs * k}ms` } as CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={like.title}
    >
      <div className="bm-backdrop" onMouseDown={requestClose} />

      <button
        ref={closeBtnRef}
        type="button"
        className="bm-close"
        onClick={requestClose}
        aria-label={t.close}
      >
        ✕
      </button>

      <div className="bm-stage" ref={stageRef} style={stageStyle}>
        <div className="bm-shift">
          <div className="bm-book">
            {/* 右頁：心得 */}
            <div className="bm-page">
              <div className="bm-page-body" data-lenis-prevent>
                <Meta like={like} t={t} className="bm-meta bm-meta--page" />
                <div className="bm-note">
                  <h3 className="bm-label bm-note-label">{t.note}</h3>
                  {like.note ? (
                    <p className="bm-note-text">{like.note}</p>
                  ) : (
                    <p className="bm-note-text bm-note-text--empty">
                      {t.noNote}
                    </p>
                  )}
                </div>
              </div>
              <span className="bm-folio" aria-hidden>
                — 1 —
              </span>
            </div>

            {/* 封面：正面是封面圖，背面（翻開後的左頁）放基本資料 */}
            <div className="bm-cover">
              <div className="bm-face bm-front">
                {like.cover ? (
                  <>
                    {/* 卡片已經載過的小圖墊底，原圖還沒下載完的時候飛行中才不會一片空白 */}
                    <img src={likeThumb(like.cover)} alt="" />
                    <img src={like.cover} alt="" decoding="async" />
                  </>
                ) : (
                  <span className="bm-front-title">{like.title}</span>
                )}
              </div>
              <div className="bm-face bm-inner">
                {like.cover && (
                  /* 這裡最大才顯示 112px，用跟卡片同一張代理小圖就好（已經載過、
                     也不受 CSP img-src 網域名單影響） */
                  <img
                    className="bm-inner-cover"
                    src={likeThumb(like.cover)}
                    alt={like.title}
                    decoding="async"
                  />
                )}
                <Meta like={like} t={t} className="bm-meta bm-meta--inner" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
