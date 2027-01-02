"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* 捲動進場：區塊進入畫面時淡入＋上滑。
   刻意只處理「掃描當下還在畫面下方」的元素——首屏內容維持 SSR 的可見狀態，
   不會先隱藏再顯示（避免閃爍與 LCP 變差）。元件掛在 idle 之後，所以 JS 失敗、
   載入太慢或 reduced-motion 時，所有內容都是原本就看得到的。
   另外可用 data-reveal 屬性讓任意元素加入。 */
const SELECTOR = [
  ".card",
  ".bento > *",
  ".proj-grid > *",
  "[data-reveal]",
].join(",");
const SEEN = "data-reveal-seen";
const STAGGER_MS = 70;
const MAX_STAGGER_STEPS = 5;

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pending = new Set<HTMLElement>();

    const onAnimationEnd = (e: AnimationEvent) => {
      const el = e.target as HTMLElement;
      // 子元素的動畫（跑馬燈、旋轉等）也會冒泡上來，只認自己的進場動畫。
      if (e.animationName !== "itReveal" || e.target !== e.currentTarget)
        return;
      el.classList.remove("reveal-in");
      el.style.removeProperty("--reveal-delay");
      el.removeEventListener("animationend", onAnimationEnd);
    };

    const io = new IntersectionObserver(
      (entries) => {
        // 同一批進場的元素依由上到下、由左到右錯開，一整排卡片會依序浮出。
        const shown = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left
          );
        shown.forEach((entry, i) => {
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          pending.delete(el);
          el.style.setProperty(
            "--reveal-delay",
            `${Math.min(i, MAX_STAGGER_STEPS) * STAGGER_MS}ms`
          );
          el.classList.remove("reveal-pending");
          el.classList.add("reveal-in");
          el.addEventListener("animationend", onAnimationEnd);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    const scan = () => {
      const below: HTMLElement[] = [];
      const cutoff = window.innerHeight * 0.98;
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (el.hasAttribute(SEEN)) return;
        el.setAttribute(SEEN, "");
        // 巢狀的只動最外層，避免卡片裡又套一層動畫。
        if (el.parentElement?.closest(SELECTOR)) return;
        const rect = el.getBoundingClientRect();
        if (rect.height > 0 && rect.top >= cutoff) below.push(el);
      });
      below.forEach((el) => {
        el.classList.add("reveal-pending");
        pending.add(el);
        io.observe(el);
      });
    };

    // 一次跳過頭（錨點、快速捲動）的卡片從沒跟視窗相交過，IntersectionObserver
    // 不會回報，會一直停在隱藏。已經在視窗上方的直接顯示、不播動畫。
    let scrollFrame = 0;
    const flushAbove = () => {
      scrollFrame = 0;
      const above = Array.from(pending).filter(
        (el) => el.getBoundingClientRect().bottom <= 0
      );
      above.forEach((el) => {
        io.unobserve(el);
        pending.delete(el);
        el.classList.remove("reveal-pending");
      });
    };
    const onScroll = () => {
      if (!scrollFrame && pending.size)
        scrollFrame = window.requestAnimationFrame(flushAbove);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // 換頁後新內容、篩選結果、延後載入的區塊都會是新節點，debounce 後補掃。
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 120);
    };
    const mo = new MutationObserver(schedule);
    const main = document.getElementById("main") ?? document.body;
    mo.observe(main, { childList: true, subtree: true });
    const frame = window.requestAnimationFrame(scan);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      mo.disconnect();
      io.disconnect();
      // 還沒進場的要還原，否則 StrictMode 重跑 effect 或換頁時會卡在隱藏狀態。
      pending.forEach((el) => {
        el.classList.remove("reveal-pending");
        el.removeAttribute(SEEN);
      });
      pending.clear();
    };
  }, [pathname]);

  return null;
}
