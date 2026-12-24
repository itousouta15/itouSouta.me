"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

/* Inner 會把整個 data.ts（PROJECTS + LIKE_CATEGORIES + LINKS + EXPERIENCE，約 58KB）
   拉進 client bundle 來建搜尋索引。它掛在 layout 底下，所以那 58KB 本來是每條路由
   都要載的——但面板在按下搜尋之前根本不會渲染，動態載入剛好對得上。 */
const SearchPanel = dynamic(() => import("./CommandPaletteInner"), {
  ssr: false,
});

/** Matches the panel's exit animation in globals.css (search-panel-out). */
const EXIT_MS = 420;

/**
 * Site search as a push sidebar: opening it adds `search-open` to <html>,
 * which on desktop narrows the page to make room (see "Site search" in
 * globals.css) while the panel slides in from the right. The panel stays
 * mounted through its exit animation, and focus returns to wherever it was.
 */
export default function CommandPalette() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const exitTimer = useRef<number | undefined>(undefined);

  const show = useCallback(() => {
    if (openRef.current) return;
    window.clearTimeout(exitTimer.current);
    const active = document.activeElement;
    returnFocus.current = active instanceof HTMLElement ? active : null;
    openRef.current = true;
    setMounted(true);
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setOpen(false);
    exitTimer.current = window.setTimeout(() => setMounted(false), EXIT_MS);
    returnFocus.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("search-open", open);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (openRef.current) hide();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("cmdk:open", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("cmdk:open", show);
      window.clearTimeout(exitTimer.current);
      document.documentElement.classList.remove("search-open");
    };
  }, [show, hide]);

  if (!mounted) return null;
  return <SearchPanel open={open} onClose={hide} />;
}
