"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useLayoutEffect, useState } from "react";

/**
 * Page changes after emtech:
 *
 * - Opening an article from its cover: the cover lifts off the card, glides
 *   to the centre of the screen while the page fades away, then, once the
 *   article has rendered, flies into the article's own cover and the article
 *   fades in around it.
 * - Other internal links run inside a View Transition. Going up a level
 *   (post → list, anything → home) slides the old page out to the right while
 *   the new one slides in from the left, brightening from black; going down a
 *   level mirrors it; sideways moves crossfade.
 * - Back/forward buttons and browsers without View Transitions can't snapshot
 *   the old page, so only the incoming half plays, as a CSS animation.
 */

type Direction = "forward" | "back" | "lateral";

const trim = (path: string) => path.replace(/\/+$/, "") || "/";

function directionOf(from: string, to: string): Direction {
  const a = trim(from);
  const b = trim(to);
  if (a === b) return "lateral";
  const isAncestor = (parent: string, child: string) =>
    parent === "/" || child.startsWith(`${parent}/`);
  if (isAncestor(b, a)) return "back";
  if (isAncestor(a, b)) return "forward";
  return "lateral";
}

// Shared between the click handler and the page that mounts for the new URL.
let lastPath: string | null = null;
/** How the next page arrives; read once when it mounts. */
let enterMode: "view-transition" | "cover" | null = null;
let busy = false;
let commitWaiters: Array<() => void> = [];

/** Resolves true once the next route commits, false after `ms`. */
function waitForCommit(ms: number) {
  return new Promise<boolean>((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      resolve(true);
    };
    const timer = window.setTimeout(() => {
      commitWaiters = commitWaiters.filter((waiter) => waiter !== done);
      resolve(false);
    }, ms);
    commitWaiters.push(done);
  });
}

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const sleep = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** How long a click may hold the old page on screen while the route loads. */
const VIEW_TRANSITION_WAIT = 2500;
const COVER_WAIT = 8000;
const FLIGHT_EASING = "cubic-bezier(0.65, 0, 0.35, 1)";

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
const px = (box: Box) => ({
  left: `${box.left}px`,
  top: `${box.top}px`,
  width: `${box.width}px`,
  height: `${box.height}px`,
});

async function flyCover(
  cover: HTMLElement,
  image: HTMLImageElement,
  navigate: () => void
) {
  const root = document.documentElement;
  // Desktop scales the page with `html { zoom }`: rects come back scaled,
  // but the flight's own px values get scaled again, so undo it once.
  const zoom = parseFloat(getComputedStyle(root).zoom) || 1;
  const measure = (element: Element): Box => {
    const rect = element.getBoundingClientRect();
    return {
      left: rect.left / zoom,
      top: rect.top / zoom,
      width: rect.width / zoom,
      height: rect.height / zoom,
    };
  };

  const start = measure(cover);
  const flight = document.createElement("div");
  flight.className = "cover-flight";
  flight.setAttribute("aria-hidden", "true");
  flight.style.backgroundImage = `url("${(image.currentSrc || image.src).replace(/"/g, "%22")}")`;
  Object.assign(flight.style, px(start));
  document.body.append(flight);
  image.style.visibility = "hidden";
  root.dataset.coverFlight = "out";
  enterMode = "cover";

  const viewportWidth = window.innerWidth / zoom;
  const viewportHeight = window.innerHeight / zoom;
  const width = Math.min(viewportWidth * 0.84, 760);
  const height = (width * start.height) / start.width;
  const centre: Box = {
    left: (viewportWidth - width) / 2,
    top: (viewportHeight - height) / 2,
    width,
    height,
  };

  const committed = waitForCommit(COVER_WAIT);
  navigate();
  const toCentre = flight.animate([px(start), px(centre)], {
    duration: 550,
    easing: FLIGHT_EASING,
    fill: "forwards",
  });
  // Hold at the centre for a beat even when the article is already cached.
  const [arrived] = await Promise.all([
    committed,
    toCentre.finished.then(() => sleep(150)),
  ]);

  const finish = () => {
    delete root.dataset.coverFlight;
    enterMode = null;
    busy = false;
    image.style.visibility = "";
    flight
      .animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        fill: "forwards",
      })
      .finished.finally(() => flight.remove());
  };
  if (!arrived) {
    // Too slow: stop the show and let the navigation land on its own.
    finish();
    return;
  }

  // SmoothScroll resets to the top over the commit and the following frame.
  await nextFrame();
  await nextFrame();
  root.dataset.coverFlight = "landing";
  const target = document.querySelector(".blog-article-cover-frame");
  if (target) {
    await flight.animate([px(centre), px(measure(target))], {
      duration: 550,
      easing: FLIGHT_EASING,
      fill: "forwards",
    }).finished;
  } else {
    await flight.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(0.92)" },
      ],
      { duration: 300, easing: "ease-in", fill: "forwards" }
    ).finished;
  }
  toCentre.cancel();
  finish();
}

function Page({
  pathname,
  children,
}: {
  pathname: string;
  children: ReactNode;
}) {
  // Decided once, when this route's page mounts.
  const [className] = useState(() => {
    if (enterMode === "cover") return "page-transition page-transition--cover";
    if (enterMode === "view-transition")
      return "page-transition page-transition--still";
    if (lastPath === null) return "page-transition";
    const direction = directionOf(lastPath, pathname);
    return direction === "lateral"
      ? "page-transition"
      : `page-transition page-transition--${direction}`;
  });
  return <div className={className}>{children}</div>;
}

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  // The new route has committed: release whatever is waiting to animate it.
  useLayoutEffect(() => {
    lastPath = pathname;
    const waiters = commitWaiters;
    commitWaiters = [];
    for (const waiter of waiters) waiter();
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (
        !link ||
        (link.target && link.target !== "_self") ||
        link.hasAttribute("download") ||
        // Language switches run their own handlers.
        link.hasAttribute("hreflang") ||
        link.closest("[data-no-page-transition]")
      )
        return;
      const url = new URL(link.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname ||
        // Files and feeds (feed.xml, images…) are not app pages.
        /\.[a-z0-9]+$/i.test(url.pathname)
      )
        return;
      if (busy) {
        event.preventDefault();
        return;
      }
      const href = url.pathname + url.search + url.hash;

      const cover = link.querySelector<HTMLElement>(
        ".writing-post-cover-frame"
      );
      const image = cover?.querySelector("img");
      if (cover && image) {
        event.preventDefault();
        busy = true;
        void flyCover(cover, image, () => router.push(href)).catch(() => {
          busy = false;
          enterMode = null;
          delete document.documentElement.dataset.coverFlight;
        });
        return;
      }

      if (!("startViewTransition" in document)) return;
      event.preventDefault();
      busy = true;
      const root = document.documentElement;
      root.dataset.vt = directionOf(window.location.pathname, url.pathname);
      enterMode = "view-transition";
      const transition = document.startViewTransition(async () => {
        const committed = waitForCommit(VIEW_TRANSITION_WAIT);
        router.push(href);
        await committed;
      });
      void transition.finished.finally(() => {
        delete root.dataset.vt;
        enterMode = null;
        busy = false;
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <Page key={pathname} pathname={pathname}>
      {children}
    </Page>
  );
}
