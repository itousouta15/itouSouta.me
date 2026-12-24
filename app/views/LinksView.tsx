import type { Metadata } from "next";
import PageHead from "../components/PageHead";
import { avatarThumb } from "../lib/imageThumb";
import { localizePath, type Locale } from "../lib/i18n";
import { linksFor } from "../lib/localizedData";
import { pageMetadata } from "../lib/seo";

const TEXT = {
  zh: {
    metaTitle: "友鏈",
    heading: "偷摸他基",
    description: "itouSouta 的偷摸他基 ∠( ᐛ 」∠)_",
  },
  en: {
    metaTitle: "Links",
    heading: "Friends' sites",
    description: "Sites of itouSouta's friends ∠( ᐛ 」∠)_",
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
            </div>
            {l.desc && <div className="link-desc">{l.desc}</div>}
            <span
              className="corner-notch corner-notch--top corner-notch--compact"
              aria-hidden="true"
            >
              <span className="notch-arrow">↗</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
