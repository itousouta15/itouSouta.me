import type { Metadata } from "next";
import { localizePath, type Locale } from "../lib/i18n";
import { likeCategoriesFor } from "../lib/localizedData";
import Link from "next/link";
import PageHead from "../components/PageHead";
import { MUSIC_ARTISTS } from "../data";
import { likeThumb, cardBgThumb, artistAvatarThumb } from "../lib/imageThumb";
import { getTopTracks } from "../lib/spotify";
import { pageMetadata } from "../lib/seo";
import { site } from "../template/config";
import { available } from "../template/availability";

// ===== 卡片背景圖入口：想換背景改這兩行 =====
// 可填外部圖片網址，或把圖片放進 public/assets 後填 "/assets/分類/檔名.webp"
const INTEREST_BG = site.banner;
const MUSIC_BG = site.banner;

const MUSIC_PREVIEW = MUSIC_ARTISTS.filter((a) => a.avatar).slice(0, 4);

const TEXT = {
  zh: {
    metaTitle: "關於我",
    title: "關於我",
    lead: `我是 ${site.author.name}`,
    realName: "本名",
    alias: "別名",
    birthday: "生日",
    motto: "座右銘",
    hobby: "愛好",
    hobbyRecent: "愛好 · 最近常聽",
    anime: "追番",
    music: "音樂",
  },
  en: {
    metaTitle: "About me",
    title: "About me",
    lead: `I'm ${site.en.author.name}`,
    realName: "Name",
    alias: "Alias",
    birthday: "Birthday",
    motto: "Motto",
    hobby: "Hobbies",
    hobbyRecent: "Hobbies · Recently on repeat",
    anime: "Anime",
    music: "Music",
  },
} as const;

export function aboutMetadata(locale: Locale): Metadata {
  const author = locale === "en" ? site.en.author : site.author;
  return pageMetadata({
    title: TEXT[locale].metaTitle,
    description:
      locale === "en"
        ? `About ${author.name}. ${author.introduction}`
        : `${author.name} 的自我介紹。${author.introduction}`,
    path: localizePath("/about", locale),
    locale,
  });
}

export async function AboutView({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const author = locale === "en" ? site.en.author : site.author;
  const quote = locale === "en" ? site.en.quote : site.quote;
  const anime = likeCategoriesFor(locale);
  const topAlbums = available.spotify
    ? await getTopTracks({ limit: 4, timeRange: "short_term" })
    : null;
  const ANIME_PREVIEW = (anime.find((c) => c.key === "anime")?.items ?? [])
    .slice()
    .sort((a, b) => (b.personRating ?? 0) - (a.personRating ?? 0))
    .slice(0, 6);
  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={t.title} locale={locale} />
      <div className="about-grid">
        <div className="about-main">
          <div className="about-lead">{t.lead}</div>
          {author.about.map((paragraph) => (
            <p className="about-p" key={paragraph}>
              {paragraph}
            </p>
          ))}
          <div className="divider" />
          <div className="stat-grid">
            <div className="stat">
              <div className="stat-k">{t.realName}</div>
              <div className="stat-v">{author.name}</div>
            </div>
            <div className="stat">
              <div className="stat-k">{t.alias}</div>
              <div className="stat-v">{site.author.aliases.join(" / ")}</div>
            </div>
            <div className="stat">
              <div className="stat-k">{t.birthday}</div>
              <div className="stat-v mono">{site.author.birthday}</div>
            </div>
          </div>
        </div>
        <div className="about-side">
          <img
            src={site.banner}
            sizes="400px"
            width={400}
            height={150}
            alt=""
          />
          <div className="about-side-body">
            <div className="label">{t.motto}</div>
            <div className="about-side-quote">{quote}</div>
          </div>
        </div>
        <Link
          href={localizePath("/likes/anime", locale)}
          className="mini-card mini-interest"
        >
          <img
            className="mini-interest-bg"
            src={cardBgThumb(INTEREST_BG)}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
          <div className="mini-kicker">{t.hobby}</div>
          <div className="mini-interest-title">{t.anime}</div>
          <div className="mini-interest-stack">
            {ANIME_PREVIEW.slice(0, 4).map((item, i) => (
              <img
                key={item.title}
                className="mini-interest-stack-img"
                style={{ "--i": i } as React.CSSProperties}
                src={likeThumb(item.cover!)}
                alt={item.title}
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
          <span className="mini-arrow">↗</span>
        </Link>
        {available.spotify && (
          <Link
            href={localizePath("/likes/music", locale)}
            className="mini-card mini-music"
          >
            <img
              className="mini-interest-bg"
              src={cardBgThumb(MUSIC_BG)}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
            <div className="mini-kicker">
              {topAlbums ? t.hobbyRecent : t.hobby}
            </div>
            <div className="mini-interest-title">{t.music}</div>
            <div className="mini-music-avatars">
              {topAlbums
                ? topAlbums.map((track, i) => (
                    <img
                      key={track.href || track.title}
                      className="mini-music-avatar mini-music-avatar--track"
                      style={{ "--i": i } as React.CSSProperties}
                      src={track.cover}
                      alt={track.title}
                      title={`${track.title} — ${track.artist}`}
                      loading="lazy"
                      decoding="async"
                    />
                  ))
                : MUSIC_PREVIEW.map((a, i) => (
                    <img
                      key={a.name}
                      className="mini-music-avatar"
                      style={{ "--i": i } as React.CSSProperties}
                      src={artistAvatarThumb(a.avatar!)}
                      alt={a.name}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
            </div>
            <span className="mini-arrow">↗</span>
          </Link>
        )}
      </div>
    </section>
  );
}
