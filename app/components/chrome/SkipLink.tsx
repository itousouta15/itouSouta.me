"use client";

import { useLocale } from "../../lib/useLocale";

export default function SkipLink() {
  const locale = useLocale();
  return (
    <a className="skip-link" href="#main">
      {locale === "en" ? "Skip to main content" : "跳到主要內容"}
    </a>
  );
}
