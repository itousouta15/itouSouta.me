"use client";

import { useEffect, useState } from "react";
import { useLocale } from "../../lib/useLocale";

function visitorId() {
  try {
    const key = "site-visitor-id";
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    // 禁用儲存時只讀取總數，避免每次重新整理都新增一人。
    return null;
  }
}

export default function VisitorCounter() {
  const locale = useLocale();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const id = visitorId();
    fetch("/api/visitors", {
      method: id ? "POST" : "GET",
      credentials: "omit",
      headers: id ? { "Content-Type": "application/json" } : undefined,
      body: id ? JSON.stringify({ id }) : undefined,
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Number.isSafeInteger(data?.count)) setCount(data.count);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  if (count === null) return null;
  return (
    <span className="footer-visitors">
      {locale === "en" ? "Visitors" : "造訪人數"}{" "}
      {count.toLocaleString(locale === "en" ? "en-US" : "zh-TW")}
    </span>
  );
}
