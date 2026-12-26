import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "../components/PageHead";
import ExperienceList from "../components/experience/ExperienceList";
import { localizePath, type Locale } from "../lib/i18n";
import { pageMetadata } from "../lib/seo";

const TEXT = {
  zh: {
    title: "經歷",
    description:
      "itouSouta（伊藤蒼太 / 郭家睿）的學歷、競賽成績、教學分享和社群經歷。",
    resume: "查看履歷",
  },
  en: {
    title: "Experience",
    description:
      "Education, competition results, talks and community roles of itouSouta (Jia-Ruei Kuo).",
    resume: "View résumé",
  },
} as const;

export function experienceMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: TEXT[locale].title,
    description: TEXT[locale].description,
    path: localizePath("/experience", locale),
    locale,
  });
}

export default function ExperienceView({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  return (
    <section>
      <PageHead title={t.title} />
      <ExperienceList
        locale={locale}
        action={
          <Link
            className="btn-ghost like-expand-btn"
            href={localizePath("/resume", locale)}
            style={{ textDecoration: "none" }}
          >
            {t.resume}{" "}
            <span className="btn-arrow inset" aria-hidden="true">
              →
            </span>
          </Link>
        }
      />
    </section>
  );
}
