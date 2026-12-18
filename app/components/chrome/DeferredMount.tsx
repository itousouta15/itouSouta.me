"use client";

import { useEffect, useState } from "react";
import type { ComponentType } from "react";

/* 把「非關鍵」的全站元件（回到頂部、彩蛋監聽器等）延到瀏覽器 idle 才載 chunk
   並掛載：初始 bundle 變小、hydration 少一塊工作（mobile 模擬的 TBT 有一大半
   是 hydration 貢獻的）。純裝飾／娛樂性質，晚 1-2 秒掛載沒有 UX 影響。

   loader 表刻意寫死在 client 端：動態 import 函式不能從 Server Component 當
   prop 傳進 Client Component（build 會直接報錯）。 */
const loaders = {
  backToTop: () => import("./BackToTopButton"),
  konami: () => import("../easter-eggs/KonamiEasterEgg"),
  confetti: () => import("../easter-eggs/ConfettiBurst"),
  scrollReveal: () => import("./ScrollReveal"),
} as const;

export default function DeferredMount({
  name,
}: {
  name: keyof typeof loaders;
}) {
  const [Comp, setComp] = useState<ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      loaders[name]().then((mod) => {
        if (!cancelled) setComp(() => mod.default);
      });
    };
    // iPadOS / Safari 的 WebKit 預設沒有 idle callback；延後掛載仍需能執行。
    const hasIdleCallback =
      typeof window.requestIdleCallback === "function" &&
      typeof window.cancelIdleCallback === "function";
    const id = hasIdleCallback
      ? window.requestIdleCallback(load, { timeout: 4000 })
      : window.setTimeout(load, 1000);
    return () => {
      cancelled = true;
      if (hasIdleCallback) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [name]);

  if (!Comp) return null;
  return <Comp />;
}
