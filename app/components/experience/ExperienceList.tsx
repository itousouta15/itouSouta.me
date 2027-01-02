import type { ReactNode } from "react";
import { EXPERIENCE, EXPERIENCE_SECTIONS } from "../../data/experience";
import { experienceImageThumb } from "../../lib/imageThumb";
import type { Locale } from "../../lib/i18n";
import {
  experienceSectionTitle,
  localizeExperience,
} from "../../lib/localizedData";

const TEXT = {
  zh: {
    photos: "活動圖片",
    alt: (title: string, n: number) => `${title} 圖片 ${n}`,
  },
  en: {
    photos: "Photos",
    alt: (title: string, n: number) => `${title} photo ${n}`,
  },
};

export default function ExperienceList({
  locale = "zh",
  action,
}: {
  locale?: Locale;
  /** 放在第一個分類標題右邊的連結（履歷）。 */
  action?: ReactNode;
}) {
  const t = TEXT[locale];
  // 第一個有內容的分類帶著 action；其他分類照舊只有標題。
  const firstId = EXPERIENCE_SECTIONS.find(({ title }) =>
    EXPERIENCE.some((item) => item.category === title)
  )?.id;
  return (
    <div>
      {EXPERIENCE_SECTIONS.map(({ id, title }) => {
        const items = EXPERIENCE.filter((item) => item.category === title)
          .sort(
            (a, b) =>
              Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
              Number(b.period.slice(0, 4)) - Number(a.period.slice(0, 4))
          )
          .map((item) => ({
            ...localizeExperience(item, locale),
            period:
              locale === "en"
                ? item.period.replace("現在", "Present")
                : item.period,
          }));
        if (!items.length) return null;

        return (
          <section key={id} className="exp-group" aria-labelledby={id}>
            {action && id === firstId ? (
              <div className="exp-group-head">
                <h2 id={id}>{experienceSectionTitle(title, locale)}</h2>
                {action}
              </div>
            ) : (
              <h2 id={id}>{experienceSectionTitle(title, locale)}</h2>
            )}
            <ul className="exp-entries" role="list">
              {items.map((item) => {
                const images = [
                  ...new Set([
                    ...(item.image ? [item.image] : []),
                    ...(item.images ?? []),
                  ]),
                ];

                return (
                  <li
                    className="exp-entry"
                    key={`${item.period}-${item.title}-${item.org ?? ""}`}
                  >
                    <h3 className="exp-entry-title">
                      {item.href ? (
                        <a href={item.href}>
                          {item.title} <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        item.title
                      )}
                    </h3>
                    <span className="exp-period">
                      {item.period.replace("-", " — ")}
                    </span>
                    {item.org && (
                      <p
                        className={
                          (id as string) === "competitions"
                            ? "exp-entry-result"
                            : "exp-entry-org"
                        }
                      >
                        {item.org}
                      </p>
                    )}
                    {item.desc && <p className="exp-entry-desc">{item.desc}</p>}
                    {images.length > 0 && (
                      <details className="exp-entry-images">
                        <summary>{t.photos}</summary>
                        <div className="exp-detail-gallery">
                          {images.map((src, index) => (
                            <a
                              key={src}
                              className="exp-detail-gallery-item"
                              href={src}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img
                                src={experienceImageThumb(src)}
                                alt={t.alt(item.title, index + 1)}
                                loading="lazy"
                                decoding="async"
                              />
                            </a>
                          ))}
                        </div>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
