import type { Metadata } from "next";
import PageHead from "../components/PageHead";
import ExperienceList from "../components/experience/ExperienceList";
import { localizePath, type Locale } from "../lib/i18n";
import { pageMetadata } from "../lib/seo";
import { site } from "../template/config";

const TEXT = {
  zh: {
    title: "經歷",
    desc: "走過的路，都是故事",
    description: `${site.author.name} 的學習、工作與生活經歷。`,
  },
  en: {
    title: "Experience",
    desc: "Every step along the way is part of the story",
    description: `Learning, work and life experience of ${site.en.author.name}.`,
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
      <PageHead title={t.title} desc={t.desc} locale={locale} />
      <ExperienceList locale={locale} />
    </section>
  );
}
