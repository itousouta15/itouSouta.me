import type { Metadata } from "next";
import { localizePath, type Locale } from "../lib/i18n";
import { likeCategoriesFor } from "../lib/localizedData";
import Link from "next/link";
import PageHead from "../components/PageHead";
import { MUSIC_ARTISTS } from "../data";
import { likeThumb, cardBgThumb, artistAvatarThumb } from "../lib/imageThumb";
import { getTopTracks } from "../lib/spotify";
import { pageMetadata } from "../lib/seo";

// ===== 卡片背景圖入口：想換背景改這兩行 =====
// 可填外部圖片網址，或把圖片放進 public/assets 後填 "/assets/分類/檔名.webp"
const INTEREST_BG = "/assets/likes/neko.webp";
const MUSIC_BG = "/assets/likes/nacho.webp";

const MUSIC_PREVIEW = MUSIC_ARTISTS.filter((a) => a.avatar).slice(0, 4);

const TEXT = {
  zh: {
    metaTitle: "關於我",
    description: "itouSouta（伊藤蒼太 / 郭家睿）的自我介紹 (*´з｀*)",
    title: "關於我",
    resume: "查看履歷",
    realName: "本名",
    realNameValue: "郭家睿",
    alias: "別名",
    aliasValue: "伊藤蒼太",
    birthday: "生日",
    motto: "座右銘",
    hobby: "愛好",
    hobbyRecent: "愛好 · 最近常聽",
    anime: "追番",
    music: "音樂",
  },
  en: {
    metaTitle: "About me",
    description:
      "About itouSouta (Jia-Ruei Kuo, also known as 伊藤蒼太): a high school student who loves VOCALOID and coding (*´з｀*)",
    title: "About me",
    resume: "View résumé",
    realName: "Name",
    realNameValue: "Jia-Ruei Kuo",
    alias: "Alias",
    aliasValue: "itouSouta",
    birthday: "Birthday",
    motto: "Motto",
    hobby: "Hobbies",
    hobbyRecent: "Hobbies · Recently on repeat",
    anime: "Anime",
    music: "Music",
  },
} as const;

export function aboutMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: TEXT[locale].metaTitle,
    description: TEXT[locale].description,
    path: localizePath("/about", locale),
    locale,
  });
}

export async function AboutView({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const anime = likeCategoriesFor(locale);
  const topAlbums = await getTopTracks({ limit: 4, timeRange: "short_term" });
  const ANIME_PREVIEW = (anime.find((c) => c.key === "anime")?.items ?? [])
    .slice()
    .sort((a, b) => (b.personRating ?? 0) - (a.personRating ?? 0))
    .slice(0, 6);
  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={t.title} />
      <div className="about-grid">
        <div className="about-main">
          <div className="about-main-head">
            <div className="about-lead">
              {locale === "zh"
                ? "ciallo～ 我是 itouSouta"
                : "Ciallo～ I'm itouSouta"}
            </div>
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
          </div>
          {locale === "zh" ? (
            <>
              <p className="about-p">
                一個喜歡 VOCALOID 和寫扣的怪人。
                會做點術曲和畫點插寫扣，偶爾寫點程式/ᐠ｡ꞈ｡ᐟ\
              </p>
              <p className="about-p">
                其實好像也沒有甚麼好說的，反正我就是一個無聊的高中生
              </p>
              <p className="about-p">
                目前就讀臺中市立大里高中，同時擔任校內資訊校隊隊長，也是第五屆
                SCAICT
                中部高中電資社團聯合會議會長。平常喜歡到處跑，順便認識一堆電到爆的人們
              </p>
            </>
          ) : (
            <>
              <p className="about-p">
                A Student who loves VOCALOID and coding. I make a bit of
                VOCALOID music, draw a little, and write code now and then.
              </p>
              <p className="about-p">
                Honestly there isn&apos;t much to say. I&apos;m just a boring
                high school student.
              </p>
              <p className="about-p">
                I attend Taichung Municipal Dali Senior High School, where I
                captain the computing team, and I&apos;m the president of the
                fifth term of SCAICT, the central Taiwan high school computing
                clubs association. I like running around and meeting people who
                are ridiculously good at this stuff.
              </p>
            </>
          )}
          <div className="divider" />
          <div className="stat-grid">
            <div className="stat">
              <div className="stat-k">{t.realName}</div>
              <div className="stat-v">{t.realNameValue}</div>
            </div>
            <div className="stat">
              <div className="stat-k">{t.alias}</div>
              <div className="stat-v">{t.aliasValue}</div>
            </div>
            <div className="stat">
              <div className="stat-k">{t.birthday}</div>
              <div className="stat-v mono">2009/01/15</div>
            </div>
          </div>
        </div>
        <div className="about-side">
          <img
            src="/assets/brand/banner-hd.webp"
            width={768}
            height={432}
            alt=""
          />
          <div className="about-side-body">
            <div className="label">{t.motto}</div>
            <div className="about-side-quote">
              情熱を失っては、何もできない。
            </div>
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
          <span className="corner-notch" aria-hidden="true">
            <span className="mini-arrow">↗</span>
          </span>
        </Link>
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
              ? topAlbums.map((t, i) => (
                  <img
                    key={t.href || t.title}
                    className="mini-music-avatar mini-music-avatar--track"
                    style={{ "--i": i } as React.CSSProperties}
                    src={t.cover}
                    alt={t.title}
                    title={`${t.title} — ${t.artist}`}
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
          <span className="corner-notch" aria-hidden="true">
            <span className="mini-arrow">↗</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
