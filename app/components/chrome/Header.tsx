"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "../ThemeProvider";
import { navLinks } from "../../lib/navigation";
import { site } from "../../template/config";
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
        className={
          canonical === "/experience" ? "header header--compact" : "header"
        }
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
              aria-label={t.switchLabel}
              title={t.switchLabel}
              style={{ textDecoration: "none" }}
            >
              {t.switchText}
            </Link>
            <button
              className="theme-btn theme-btn--pop-in"
              onClick={toggle}
              aria-label="theme"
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
            {links.map((l, i) => (
              <Link
                key={l.canonical}
                href={l.href}
                className={`nav-overlay-link${canonical === l.canonical || canonical.startsWith(`${l.canonical}/`) ? " active" : ""}`}
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="nav-overlay-index">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {l.label}
              </Link>
            ))}
            <Link
              href={switchHref}
              onClick={switchLanguage}
              hrefLang={t.switchLang}
              lang={t.switchLang}
              aria-label={t.switchLabel}
              className="nav-overlay-link lang-switch-overlay"
              style={{ "--i": links.length } as React.CSSProperties}
            >
              <span className="nav-overlay-index">{t.switchText}</span>
              {locale === "en" ? "中文" : "English"}
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
