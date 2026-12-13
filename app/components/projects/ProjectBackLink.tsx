"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { projectSearchPath } from "../../lib/projectRoutes";
import { localizePath } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";

const TEXT = {
  zh: { back: "返回上一頁" },
  en: { back: "Go back" },
};

export default function ProjectBackLink() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = TEXT[locale];
  return (
    <Link
      href={localizePath(
        projectSearchPath(
          searchParams.get("q") ?? "",
          searchParams.get("view") === "design" ? "design" : undefined
        ),
        locale
      )}
      className="back-link"
      aria-label={t.back}
      title={t.back}
      style={{ textDecoration: "none" }}
    >
      <span className="back-btn">←</span>
      <span className="back-label">{t.back}</span>
    </Link>
  );
}
