"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { localizePath } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";

const TEXT = {
  zh: { back: "返回文章列表" },
  en: { back: "Back to posts" },
};

export default function WritingBackLink() {
  const locale = useLocale();
  const t = TEXT[locale];
  const current = useSearchParams();
  const params = new URLSearchParams();
  for (const key of ["q", "tag", "month"])
    if (current.get(key)) params.set(key, current.get(key)!);
  return (
    <Link
      className="back-link"
      aria-label={t.back}
      title={t.back}
      style={{ textDecoration: "none" }}
      href={
        localizePath("/writing", locale) + (params.size ? `?${params}` : "")
      }
    >
      <span className="back-btn">←</span>
      <span className="back-label">{t.back}</span>
    </Link>
  );
}
