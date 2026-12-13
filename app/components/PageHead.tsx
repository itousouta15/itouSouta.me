import Link from "next/link";

interface PageHeadProps {
  title: string;
  desc?: string;
  back?: string;
}

export default function PageHead({
  title,
  desc,
  back = "/",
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
    </div>
  );
}
