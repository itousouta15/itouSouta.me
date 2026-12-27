import "./equipment.css";
import {
  EQUIPMENT,
  type EquipmentItem,
  type Localized,
} from "../../data/equipment";
import type { Locale } from "../../lib/i18n";

const TEXT = {
  zh: { title: "裝備", tagline: "每天陪我熬夜的傢伙們" },
  en: {
    title: "Gear",
    tagline: "The stuff that keeps me coding through the night",
  },
};

const pick = (text: Localized | undefined, locale: Locale) =>
  text ? (locale === "en" ? (text.en ?? text.zh) : text.zh) : undefined;

function Card({ item, locale }: { item: EquipmentItem; locale: Locale }) {
  const spec = pick(item.spec, locale);
  const note = pick(item.note, locale);
  return (
    <div className="equip-card">
      <div
        className="equip-stage"
        style={
          item.lift
            ? ({ "--equip-lift": `${item.lift}px` } as React.CSSProperties)
            : undefined
        }
      >
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="equip-img"
            src={item.image}
            alt={item.name}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="equip-initial" aria-hidden="true">
            {item.name.slice(0, 2)}
          </span>
        )}
      </div>
      <div className="equip-body">
        <div className="equip-name">{item.name}</div>
        {spec && <div className="equip-spec">{spec}</div>}
        {note && <p className="equip-note">{note}</p>}
      </div>
    </div>
  );
}

/** 關於頁的「裝備」區塊：資料在 app/data/equipment.ts。 */
export default function EquipmentSection({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  return (
    <section className="equip" aria-labelledby="equip-title">
      <div className="equip-head">
        <h2 id="equip-title" className="equip-title">
          {t.title}
        </h2>
        <p className="equip-tagline">{t.tagline}</p>
      </div>
      {EQUIPMENT.map((group) => (
        <div className="equip-group" key={group.key}>
          {/* 分類名稱是空的就不輸出，避免留下一個空標題 */}
          {pick(group.label, locale) && (
            <h3 className="equip-group-label">{pick(group.label, locale)}</h3>
          )}
          <div
            className={`equip-grid${group.layout === "grid" ? " equip-grid--compact" : ""}`}
          >
            {group.items.map((item) => (
              <Card key={item.name} item={item} locale={locale} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
