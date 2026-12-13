"use client";

import { useLocale } from "../../lib/useLocale";

// 由不蒜子（busuanzi）填入數值，script 見 app/layout.tsx
export default function VisitorCounter() {
  const locale = useLocale();
  return (
    <span
      id="busuanzi_container_site_uv"
      className="footer-visitors"
      style={{ display: "none" }}
    >
      {locale === "en" ? "Visitors" : "造訪人數"}{" "}
      <span id="busuanzi_value_site_uv" />
    </span>
  );
}
