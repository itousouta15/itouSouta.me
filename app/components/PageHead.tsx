import Link from "next/link";
import type { ReactNode } from "react";

interface PageHeadProps {
  title: string;
  desc?: string;
  back?: string;
  action?: ReactNode;
}

export default function PageHead({
  title,
  desc,
  back = "/",
  action,
}: PageHeadProps) {
  return (
    <div className="page-head">
      <Link
        className="back-btn"
        href={back}
        aria-label="back"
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
