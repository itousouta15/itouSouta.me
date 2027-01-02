"use client";

import { useEffect, useState } from "react";
import { features } from "../template/config";

export interface LiveInfo {
  live: boolean;
  url?: string;
}

const POLL_MS = 60_000;

// 只在 vtuber 分類頁掛載（enabled），輪詢 /api/vtuber-live 取得每個頻道的開台狀態。
// API 端本身有 60s revalidate cache，這裡的輪詢間隔跟著對齊，不會多打。
export function useVtuberLiveStatus(enabled: boolean) {
  const [liveMap, setLiveMap] = useState<Record<string, LiveInfo>>({});

  useEffect(() => {
    if (!enabled || !features.vtuberLive) return;
    let cancelled = false;

    const load = async () => {
      // 背景分頁不打 API（同 LanyardCards 的輪詢）；切回前景時由 onVisible 立刻補一筆
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/vtuber-live");
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setLiveMap(data);
      } catch {
        // 開台偵測失敗就維持原狀，不影響頁面其他功能
      }
    };

    load();
    const id = setInterval(load, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled]);

  return liveMap;
}
