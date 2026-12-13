import { EXPERIENCE, EXPERIENCE_SECTIONS } from "../../data/experience";
import { experienceImageThumb } from "../../lib/imageThumb";

export default function ExperienceList() {
  return (
    <div>
      {EXPERIENCE_SECTIONS.map(({ id, title }) => {
        const items = EXPERIENCE.filter((item) => item.category === title).sort(
          (a, b) => Number(b.period.slice(0, 4)) - Number(a.period.slice(0, 4))
        );
        if (!items.length) return null;

        return (
          <section key={id} className="exp-group" aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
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
                          id === "competitions"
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
                        <summary>活動圖片</summary>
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
                                alt={`${item.title} 圖片 ${index + 1}`}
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
