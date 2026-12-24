"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { useLocale } from "../../lib/useLocale";
import type { PostHeading } from "../../lib/postTypes";
import { activeHeadingAt, type HeadingPosition } from "../../lib/toc";

const TEXT = {
  zh: {
    toc: "本頁目錄",
    rail: "章節位置",
  },
  en: {
    toc: "On this page",
    rail: "Section position",
  },
};

// React 18 drops a boolean `inert`; an empty string renders the attribute.
const inertWhen = (on: boolean) =>
  on ? ({ inert: "" } as unknown as { inert: boolean }) : {};

const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Article contents in three forms:
 * - desktop (> 960px): sticky column to the right of the article;
 * - narrow screens: a bar pinned under the site header (back · title · current
 *   section) whose chevron drops down the full list, plus a tick rail on the
 *   right edge showing the reading position that expands into labels on tap.
 * The narrow-screen pieces are portalled to <body> because .page-transition
 * animates `transform`, which would trap position: fixed descendants.
 */
export default function ArticleToc({ headings }: { headings: PostHeading[] }) {
  const t = TEXT[useLocale()];
  const lenis = useLenis();
  const [active, setActive] = useState(headings[0]?.id ?? "");
  const activeRef = useRef(active);
  const desktopNav = useRef<HTMLElement>(null);
  const railNav = useRef<HTMLElement>(null);
  const rail = useRef<HTMLElement>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [railOpen, setRailOpen] = useState(false);

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  // Keep the active entry visible inside every scrollable list.
  const revealActive = useCallback(() => {
    for (const nav of [desktopNav.current, railNav.current]) {
      const link = nav?.querySelector<HTMLAnchorElement>(
        'a[aria-current="location"]'
      );
      if (!nav || !link || !nav.clientHeight) continue;
      const top = link.offsetTop;
      if (
        top < nav.scrollTop + 6 ||
        top + link.offsetHeight > nav.scrollTop + nav.clientHeight - 6
      ) {
        nav.scrollTo({
          top: Math.max(0, top - nav.clientHeight / 2 + link.offsetHeight / 2),
          behavior: reduceMotion() ? "auto" : "smooth",
        });
      }
    }
  }, []);
  useEffect(() => {
    revealActive();
  }, [active, railOpen, revealActive]);

  // Close the rail on Escape or a tap elsewhere.
  useEffect(() => {
    if (!railOpen) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRailOpen(false);
    };
    const pointer = (event: PointerEvent) => {
      if (!rail.current?.contains(event.target as Node)) setRailOpen(false);
    };
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", pointer);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", pointer);
    };
  }, [railOpen]);

  // Track the current section. Positions are measured only when the layout
  // changes; scrolling does a binary search and re-renders only on change.
  useEffect(() => {
    if (!headings.length) return;
    const article = document.querySelector(".blog-article");
    if (!article) return;
    let stopped = false;
    let frame = 0;
    let dirty = true;
    let positions: HeadingPosition[] = [];
    let offset = 160;
    let pageHeight = 0;
    let viewport = window.innerHeight;
    let connected = false;
    const update = () => {
      if (stopped || !positions.length) return;
      const id =
        window.scrollY + viewport >= pageHeight - 8
          ? positions.at(-1)!.id
          : activeHeadingAt(positions, window.scrollY + offset);
      if (id && id !== activeRef.current) {
        activeRef.current = id;
        setActive(id);
      }
    };
    const measure = () => {
      const nodes = new Map(
        [
          ...article.querySelectorAll<HTMLElement>(
            ".blog-prose h2[id], .blog-prose h3[id], .blog-prose h4[id], .blog-prose h5[id], .blog-prose h6[id]"
          ),
        ].map((element) => [element.id, element])
      );
      positions = headings.flatMap(({ id }) => {
        const element = nodes.get(id);
        return element
          ? [{ id, top: element.getBoundingClientRect().top + window.scrollY }]
          : [];
      });
      viewport = window.innerHeight;
      // A section becomes current once its heading reaches the top ~30% of
      // the viewport, not only after it has scrolled under the header.
      offset = Math.max(
        (document.querySelector(".header")?.getBoundingClientRect().height ??
          80) + 48,
        viewport * 0.3
      );
      pageHeight = document.documentElement.scrollHeight;
      dirty = false;
      update();
    };
    const schedule = (remeasure = false) => {
      if (stopped) return;
      dirty ||= remeasure;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (dirty) measure();
        else update();
      });
    };
    const scroll = () => schedule();
    const resize = () => schedule(true);
    const observer = new ResizeObserver(resize);
    const transition = article.closest(".page-transition");
    const connect = () => {
      if (
        connected ||
        !article.querySelector(".blog-prose h2[id], .blog-prose h3[id]")
      )
        return;
      connected = true;
      measure();
      observer.observe(article);
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", resize);
      document.fonts.addEventListener("loadingdone", resize);
      transition?.addEventListener("animationend", resize);
    };
    connect();
    const pending = new MutationObserver(() => {
      connect();
      if (connected) pending.disconnect();
    });
    if (!connected)
      pending.observe(article, { childList: true, subtree: true });
    void document.fonts.ready.then(() => {
      if (!stopped) resize();
    });
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      pending.disconnect();
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      document.fonts.removeEventListener("loadingdone", resize);
      transition?.removeEventListener("animationend", resize);
    };
  }, [headings]);

  const activeIndex = Math.max(
    0,
    headings.findIndex((heading) => heading.id === active)
  );

  const jump = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const hash = `#${encodeURIComponent(id)}`;
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    activeRef.current = id;
    setActive(id);
    setRailOpen(false);
    if (lenis && !reduceMotion()) {
      // Lenis honours the headings' scroll-margin-top (see writing.css).
      lenis.scrollTo(target);
    } else {
      target.scrollIntoView({
        behavior: reduceMotion() ? "instant" : "smooth",
        block: "start",
      });
    }
  };

  const links = (
    ref: React.RefObject<HTMLElement | null>,
    className: string,
    hidden = false
  ) => (
    <nav
      ref={ref}
      className={className}
      aria-label={t.toc}
      data-lenis-prevent
      {...inertWhen(hidden)}
    >
      <ol>
        {headings.map((heading) => (
          <li key={heading.id} data-depth={Math.min(heading.depth, 4)}>
            <a
              href={`#${heading.id}`}
              aria-current={active === heading.id ? "location" : undefined}
              onClick={(event) => jump(event, heading.id)}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );

  return (
    <>
      {headings.length > 0 && (
        <section className="blog-toc">
          <h2 className="blog-toc-title">
            {t.toc}
            <span className="blog-toc-position" aria-hidden="true">
              {activeIndex + 1} / {headings.length}
            </span>
          </h2>
          {links(desktopNav, "blog-toc-list")}
        </section>
      )}
      {portalRoot &&
        createPortal(
          <>
            {headings.length > 1 && (
              <aside
                ref={rail}
                className={`blog-rail${railOpen ? " is-open" : ""}`}
              >
                {/* Closed, the whole rail is one button; open, the ticks
                    morph into dots and each label slides out beside its own
                    tick (the emtech TOC animation). */}
                {!railOpen && (
                  <button
                    type="button"
                    className="blog-rail-toggle"
                    aria-label={`${t.rail}：${activeIndex + 1} / ${headings.length}`}
                    aria-expanded={false}
                    aria-controls="blog-rail-toc"
                    onClick={() => setRailOpen(true)}
                  />
                )}
                <nav
                  ref={railNav}
                  id="blog-rail-toc"
                  className="blog-rail-list"
                  aria-label={t.toc}
                  data-lenis-prevent
                  {...inertWhen(!railOpen)}
                >
                  <ol>
                    {headings.map((heading, index) => (
                      <li
                        key={heading.id}
                        data-depth={Math.min(heading.depth, 4)}
                        className={
                          index === activeIndex
                            ? "is-active"
                            : index < activeIndex
                              ? "is-read"
                              : undefined
                        }
                        style={{ "--i": index } as React.CSSProperties}
                      >
                        <a
                          href={`#${heading.id}`}
                          aria-current={
                            active === heading.id ? "location" : undefined
                          }
                          onClick={(event) => jump(event, heading.id)}
                        >
                          <span className="blog-rail-tick" aria-hidden="true" />
                          <span className="blog-rail-label">
                            {heading.text}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>
            )}
          </>,
          portalRoot
        )}
    </>
  );
}
