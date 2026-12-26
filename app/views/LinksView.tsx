import type { Metadata } from "next";
import PageHead from "../components/PageHead";
import LinksBoard from "../components/links/LinksBoard";
import LinksSelfCard from "../components/links/LinksSelfCard";
import { localizePath, type Locale } from "../lib/i18n";
import { linksFor } from "../lib/localizedData";
import { pageMetadata, SITE_URL } from "../lib/seo";

const TEXT = {
  zh: {
    metaTitle: "友鏈",
    heading: "偷摸他基",
    description: "itouSouta 的偷摸他基 ∠( ᐛ 」∠)_",
    meAlt: "itouSouta",
    selfDesc: "一個喜歡 VOCALOID 和寫扣的怪人",
  },
  en: {
    metaTitle: "Links",
    heading: "Friends' sites",
    description: "Sites of itouSouta's friends ∠( ᐛ 」∠)_",
    meAlt: "itouSouta",
    selfDesc: "A Student who loves VOCALOID and coding",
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
      <LinksSelfCard
        locale={locale}
        previewAvatar="/assets/brand/avatar.webp"
        self={{
          name: "itouSouta",
          url: SITE_URL,
          desc: TEXT[locale].selfDesc,
          avatar: `${SITE_URL}/assets/brand/avatar.webp`,
        }}
      />
    </section>
  );
}
