"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "../ThemeProvider";
import { site } from "../../template/config";
import { NAV_LINKS, navLinks } from "../../lib/navigation";
import { projectSearchPath } from "../../lib/projectUrls";
import { dropOutline } from "../../lib/headerGlass";
import {
  counterpartPath,
  localeFromPath,
  localizePath,
  stripLocale,
} from "../../lib/i18n";

const TEXT = {
  zh: {
    search: "搜尋 (Ctrl+K)",
    close: "關閉選單",
    open: "開啟選單",
    menu: "主選單",
    nav: "主要導覽",
    switchLabel: "Switch to English",
    switchText: "EN",
    switchLang: "en",
    back: "回到上一頁",
  },
  en: {
    search: "Search (Ctrl+K)",
    close: "Close menu",
    open: "Open menu",
    menu: "Main menu",
    nav: "Main navigation",
    switchLabel: "切換為中文",
    switchText: "中",
    switchLang: "zh-Hant",
    back: "Go back",
  },
};

/* 桌機版導覽列的寬度已經很滿了（961px 斷點 + html 的 zoom: 1.15，實際可用寬度
   比想像中窄，.nav 靠 flex-wrap 兜著）。 */
export default function Header() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  const pathname = usePathname();
  const router = useRouter();
  const locale = localeFromPath(pathname);
  const t = TEXT[locale];
  const canonical = stripLocale(pathname);
  const links = navLinks(locale);
  const switchHref = counterpartPath(pathname);
  const switchLanguage = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    e.preventDefault();
    router.push(switchHref + window.location.search + window.location.hash);
  };
  const [open, setOpen] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);
  // Overlay only mounts into the DOM while open (see render below), so it can't
  // leak into the SSR HTML that Googlebot indexes. Keeping it mounted for one
  // extra tick after close preserves the CSS fade-out transition.
  const [overlayMounted, setOverlayMounted] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // 二級頁面從導覽列左側展開水滴，返回同語言的上層列表。
  const headerRef = useRef<HTMLElement>(null);
  const parent = canonical.match(
    /^(\/(?:writing|projects|likes))\/[^/]+\/?$/
  )?.[1];
  const backable = Boolean(parent);
  const [dropMounted, setDropMounted] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  // 平常只有一顆箭頭圓鈕，hover／鍵盤聚焦時水滴才撐寬、顯示文字。
  const [dropWide, setDropWide] = useState(false);
  const [backPath, setBackPath] = useState("/");

  // 返回時帶回各列表的篩選條件。這裡不用 useSearchParams，
  // 因為它放在全站的 Header 會讓所有靜態頁面都被迫改成 client render。
  useEffect(() => {
    if (!parent) return;
    const current = new URLSearchParams(window.location.search);
    if (parent === "/projects") {
      setBackPath(
        projectSearchPath(
          current.get("q") ?? "",
          current.get("view") === "design" ? "design" : undefined
        )
      );
      return;
    }
    if (parent !== "/writing") {
      setBackPath(parent);
      return;
    }
    const keep = new URLSearchParams();
    for (const key of ["q", "tag", "month"]) {
      const value = current.get(key);
      if (value) keep.set(key, value);
    }
    setBackPath(keep.size ? `${parent}?${keep}` : parent);
  }, [parent, pathname]);

  // 先以收起的狀態掛上，等兩個 frame 後再展開，才看得到長出來的動畫；
  // 離開二級頁面時先收起，等動畫播完才卸載。
  // 水滴靠 clip-path 裁出外形，但 header 在 View Transition 裡的獨立快照不吃
  // clip-path，會閃出一塊直角長方形。所以：離開二級頁面時 PageTransition 不用 View
  // Transition（見那邊），水滴照一般的收起動畫縮回去；進二級頁面若是靠 View
  // Transition 進來的，要等它結束才掛上水滴，不然新頁面的快照又會閃方塊。
  // 每次換頁（pathname 變）都重新判斷，從文章跳到另一篇文章也會再長出來。
  useEffect(() => {
    if (backable) {
      let outer = 0;
      let inner = 0;
      let done = false;
      const mount = () => {
        if (done) return;
        done = true;
        window.removeEventListener("header:vt-end", mount);
        setDropMounted(true);
        outer = requestAnimationFrame(() => {
          inner = requestAnimationFrame(() => setDropOpen(true));
        });
      };
      // 換頁動畫進行中（PageTransition 設了 data-vt）就等它結束；不是靠換頁動畫
      // 進來的（直接開網址、瀏覽器上一頁）稍等一下就掛上。1.5 秒是保險。
      const transitioning = "vt" in document.documentElement.dataset;
      if (transitioning) window.addEventListener("header:vt-end", mount);
      const timer = window.setTimeout(mount, transitioning ? 1500 : 120);
      return () => {
        done = true;
        window.removeEventListener("header:vt-end", mount);
        window.clearTimeout(timer);
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    setDropOpen(false);
    setDropWide(false);
    const timer = window.setTimeout(() => setDropMounted(false), 600);
    return () => window.clearTimeout(timer);
  }, [backable, pathname]);

  // 把輪廓量好套到 clip-path。尺寸變動（視窗縮放、經歷頁的寬度動畫）時重算；
  // 只有開合那一刻才開 clip-path 的過渡，不然寬度動畫的每一幀都會重新起算而拖慢。
  useLayoutEffect(() => {
    const header = headerRef.current;
    const bar = header?.querySelector<HTMLElement>(".header-inner");
    if (!header || !bar) return;
    if (!dropMounted) {
      header.style.clipPath = "";
      return;
    }
    const apply = () => {
      const style = getComputedStyle(header);
      const px = (name: string) => parseFloat(style.getPropertyValue(name));
      // 水滴寬度 = 左邊距 + 箭頭 + 間距 + 文字 + 右邊距（中英文文字寬度不同，
      // 所以要實際量）。右邊距比左邊大，抵銷右下圓角吃掉的可見空間。
      const label = header.querySelector<HTMLElement>(".header-drop-label");
      const wideWidth =
        px("--drop-pad") +
        px("--drop-pad-end") +
        px("--drop-icon") +
        px("--drop-text-gap") +
        (label?.offsetWidth ?? 0);
      header.style.setProperty("--drop-w-wide", `${wideWidth}px`);
      const outline = dropOutline(
        {
          width: header.offsetWidth,
          height: bar.offsetHeight,
          dropHeight: px("--drop-h"),
          wideWidth,
          shoulderRadius: px("--drop-shoulder"),
          circleSize: px("--drop-c"),
          circleGap: px("--drop-gap"),
          circleInset: px("--drop-inset"),
        },
        // 平常是和長條分開的圓鈕；hover／聚焦才長成連在長條上的水滴
        !dropOpen ? "hidden" : dropWide ? "wide" : "circle"
      );
      header.style.clipPath = outline;
    };
    header.dataset.dropAnim = "";
    apply();
    const timer = window.setTimeout(() => delete header.dataset.dropAnim, 600);
    const observer = new ResizeObserver(apply);
    observer.observe(header);
    observer.observe(bar);
    const label = header.querySelector(".header-drop-label");
    if (label) observer.observe(label);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [dropMounted, dropOpen, dropWide, t.back]);

  useEffect(() => {
    if (open) {
      setOverlayMounted(true);
      return;
    }
    setOverlayVisible(false);
    if (!overlayMounted) return;
    const timer = window.setTimeout(() => setOverlayMounted(false), 300);
    return () => window.clearTimeout(timer);
  }, [open, overlayMounted]);

  useEffect(() => {
    if (!open || !overlayMounted) return;
    const frame = window.requestAnimationFrame(() => {
      setOverlayVisible(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, overlayMounted]);

  // Logo 用的 ChenYuLuoYan 字面特別小，載入前 fallback 會先放大、載入完成才縮小（FOUT）。
  // 等該字體就緒後才加上 .fonts-ready 讓 logo 淡入，避免「先變大再縮小」的跳動。
  useEffect(() => {
    const reveal = () => document.documentElement.classList.add("fonts-ready");
    if (!document.fonts?.load) {
      reveal();
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      reveal();
    };
    document.fonts.load('40px "ChenYuLuoYan"').then(finish).catch(finish);
    // 保險：字體請求失敗或過慢時，最多等 3 秒仍顯示 logo。
    const timer = window.setTimeout(finish, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        ref={headerRef}
        className={[
          "header",
          canonical === "/experience" && "header--compact",
          dropMounted && "header--drop",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="header-inner">
          <Link
            className="logo"
            href={localizePath("/", locale)}
            style={{ textDecoration: "none" }}
          >
            {site.title}
          </Link>
          <div className="header-right">
            <nav className="nav">
              {links.map((l) => (
                <Link
                  key={l.canonical}
                  className={`nav-link${canonical === l.canonical || canonical.startsWith(`${l.canonical}/`) ? " active" : ""}`}
                  href={l.href}
                  style={{ textDecoration: "none" }}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <button
              className="theme-btn"
              onClick={() => window.dispatchEvent(new Event("cmdk:open"))}
              aria-label={t.search}
              title={t.search}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
            </button>
            <Link
              className="theme-btn lang-switch"
              href={switchHref}
              onClick={switchLanguage}
              hrefLang={t.switchLang}
              lang={t.switchLang}
              aria-label={`${t.switchText} — ${t.switchLabel}`}
              title={t.switchLabel}
              style={{ textDecoration: "none" }}
            >
              {t.switchText}
            </Link>
            <button
              className="theme-btn theme-btn--pop-in"
              onClick={toggle}
              aria-label={locale === "en" ? "Toggle theme" : "切換深淺色"}
            >
              {isDark ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <circle cx="12" cy="12" r="4.2" />
                  <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19" />
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M21 13.2A8.4 8.4 0 1 1 10.8 3a6.6 6.6 0 0 0 10.2 10.2z" />
                </svg>
              )}
            </button>
            <button
              className={`nav-toggle${open ? " is-open" : ""}`}
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? t.close : t.open}
              aria-expanded={open}
              aria-controls="nav-overlay"
            >
              <span className="nav-toggle-bar" />
              <span className="nav-toggle-bar" />
            </button>
          </div>
        </div>
        {dropMounted && (
          <Link
            className={`header-drop${dropOpen ? " is-open" : ""}${dropWide ? " is-wide" : ""}`}
            // 觸控沒有 hover，點一下就直接返回，所以只認滑鼠／觸控筆
            onPointerEnter={(e) =>
              e.pointerType !== "touch" && setDropWide(true)
            }
            onPointerLeave={() => setDropWide(false)}
            onFocus={() => setDropWide(true)}
            onBlur={() => setDropWide(false)}
            href={localizePath(backPath, locale)}
            tabIndex={dropOpen ? undefined : -1}
            style={{ textDecoration: "none" }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
            <span className="header-drop-label">{t.back}</span>
          </Link>
        )}
      </header>

      {/* Sibling of <header>, not nested inside it — .header has backdrop-filter
          on desktop and an animated transform on both layouts. These create a
          containing block for position:fixed and would trap the overlay.
          Only mounted while open: it used to render unconditionally (just
          CSS-hidden), which meant its decorative faces and numbered nav links
          shipped in the initial HTML and got indexed as page content. */}
      {overlayMounted && (
        <div
          id="nav-overlay"
          className={`nav-overlay${overlayVisible ? " is-open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={t.menu}
        >
          <div className="nav-overlay-faces" aria-hidden="true">
            {["= ᗜ ω ᗜ.=", "(◕ᗜ◕✿)", "( ˘ω˘ )zzz", "ฅ^•ﻌ•^ฅ", "(´,,•ω•,,)"].map(
              (f, i) => (
                <span
                  key={i}
                  className={`nav-overlay-face nav-overlay-face--${i}`}
                >
                  {f}
                </span>
              )
            )}
          </div>
          <nav className="nav-overlay-links" aria-label={t.nav}>
            {links.map((l, i) => {
              const active =
                canonical === l.canonical ||
                canonical.startsWith(`${l.canonical}/`);
              return (
                <Link
                  key={l.canonical}
                  href={l.href}
                  className={`nav-overlay-link${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span
                    className={`nav-overlay-label${locale === "zh" ? " is-cjk" : ""}`}
                  >
                    {l.label}
                  </span>
                  {/* 中文標籤都只有兩個字、排起來太短；旁邊補上小小的英文名稱。 */}
                  {locale === "zh" && (
                    <span className="nav-overlay-sub" lang="en">
                      {NAV_LINKS.find((n) => n.href === l.canonical)?.en}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}
