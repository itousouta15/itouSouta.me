import type { Metadata } from "next";
import PageHead from "../components/PageHead";
import { avatarThumb } from "../lib/imageThumb";
import { localizePath, type Locale } from "../lib/i18n";
import { linksFor } from "../lib/localizedData";
import { pageMetadata } from "../lib/seo";
import { site } from "../template/config";

const TEXT = {
  zh: {
    metaTitle: "友鏈",
    heading: "友情連結",
    description: `${site.author.name} 的友情連結。`,
  },
  en: {
    metaTitle: "Links",
    heading: "Friends' sites",
    description: `Sites of ${site.en.author.name}'s friends.`,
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
      <PageHead title={TEXT[locale].heading} locale={locale} />
      <div className="links-grid">
        {links.map((l, i) => (
          <a
            className="link-card"
            key={`${l.href}-${i}`}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="link-card-head">
              {l.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="link-avatar"
                  src={avatarThumb(l.avatar)}
                  alt={l.name}
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="link-avatar link-avatar--placeholder">
                  {l.name[0]}
                </div>
              )}
              <div className="link-meta">
                <div className="link-name">{l.name}</div>
                <div className="link-handle">{l.handle}</div>
              </div>
              <span className="link-arrow">↗</span>
            </div>
            {l.desc && <div className="link-desc">{l.desc}</div>}
          </a>
        ))}
      </div>
    </section>
  );
}
