import type { Metadata } from "next";
import PageHead from "../components/PageHead";
import LinksBoard from "../components/links/LinksBoard";
import { localizePath, type Locale } from "../lib/i18n";
import { linksFor } from "../lib/localizedData";
import { pageMetadata } from "../lib/seo";

const TEXT = {
  zh: {
    metaTitle: "友鏈",
    heading: "偷摸他基",
    description: "itouSouta 的偷摸他基 ∠( ᐛ 」∠)_",
    meAlt: "itouSouta",
  },
  en: {
    metaTitle: "Links",
    heading: "Friends' sites",
    description: "Sites of itouSouta's friends ∠( ᐛ 」∠)_",
    meAlt: "itouSouta",
  },
} as const;

export function linksMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: TEXT[locale].metaTitle,
    description: TEXT[locale].description,
    path: localizePath("/links", locale),
    locale,
  });
}

export default function LinksView({ locale }: { locale: Locale }) {
  const links = linksFor(locale);
  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={TEXT[locale].heading} />
      <LinksBoard
        links={links}
        me="/assets/brand/avatar.webp"
        meAlt={TEXT[locale].meAlt}
      />
    </section>
  );
}
