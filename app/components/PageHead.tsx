import Link from "next/link";
import type { ReactNode } from "react";
import { localizePath, type Locale } from "../lib/i18n";

interface PageHeadProps {
  title: string;
  desc?: string;
  back?: string;
  action?: ReactNode;
  locale?: Locale;
}

export default function PageHead({
  title,
  desc,
  back = "/",
  action,
  locale = "zh",
}: PageHeadProps) {
  return (
    <div className="page-head">
      <Link
        className="back-btn"
        href={localizePath(back, locale)}
        aria-label={locale === "en" ? "Back" : "back"}
        style={{ textDecoration: "none" }}
      >
        ←
      </Link>
      <h1 className="page-title">{title}</h1>
      {desc && <p className="page-head-desc">{desc}</p>}
      {action && <div className="page-head-action">{action}</div>}
    </div>
  );
}
