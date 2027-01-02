"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useLocale } from "../../lib/useLocale";

/** 點擊後「發射」動畫的長度；需與 globals.css 的 .is-launching 動畫一致。 */
const LAUNCH_MS = 900;

function Arrow() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}

export default function BackToTopButton() {
  const locale = useLocale();
  const [visible, setVisible] = useState(false);
  const [launching, setLaunching] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const launchTimer = useRef<number | undefined>(undefined);
  const lenis = useLenis();

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 400;
      setVisible((current) => (current === next ? current : next));
      // 捲動進度走 CSS 變數，不經過 React，捲動時不會重繪元件。
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      buttonRef.current?.style.setProperty("--btt-progress", String(progress));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(launchTimer.current);
    };
  }, []);

  const scrollToTop = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Once scrolled to top this button hides itself (tabIndex -1); blur it
    // first so focus doesn't get stranded on a now-invisible element.
    e.currentTarget.blur();
    // 重新觸發發射動畫：先拿掉 class 讓動畫能重跑。
    setLaunching(false);
    window.clearTimeout(launchTimer.current);
    requestAnimationFrame(() => {
      setLaunching(true);
      launchTimer.current = window.setTimeout(
        () => setLaunching(false),
        LAUNCH_MS
      );
    });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!reduceMotion && lenis) {
      // 電腦版保留原本的飛回頂端動畫；鎖定滾輪避免殘餘慣性覆蓋動畫。
      lenis.scrollTo(0, { lock: true });
    } else {
      window.scrollTo({
        top: 0,
        behavior:
          reduceMotion || window.matchMedia("(max-width: 760px)").matches
            ? "auto"
            : "smooth",
      });
    }
  };

  return (
    <button
      ref={buttonRef}
      className={`back-to-top${visible ? " is-visible" : ""}${launching ? " is-launching" : ""}`}
      onClick={scrollToTop}
      aria-label={locale === "en" ? "Back to top" : "回到頂端"}
      tabIndex={visible ? 0 : -1}
    >
      {/* 捲動進度圈：pathLength=100，stroke-dashoffset 由 --btt-progress 推算。 */}
      <svg className="btt-ring" viewBox="0 0 54 54" aria-hidden="true">
        <circle className="btt-ring-track" cx="27" cy="27" r="25" />
        <circle
          className="btt-ring-bar"
          cx="27"
          cy="27"
          r="25"
          pathLength={100}
        />
      </svg>
      {/* 兩支一樣的箭頭疊起來，往上滑一格時看起來像箭頭持續往上衝。 */}
      <span className="btt-arrows">
        <span className="btt-stack">
          <Arrow />
          <Arrow />
        </span>
      </span>
    </button>
  );
}
