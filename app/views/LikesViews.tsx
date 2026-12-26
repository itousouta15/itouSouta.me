import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHead from "../components/PageHead";
import LikeCategorySection from "../components/likes/LikeCategorySection";
import LikeFilterGrid from "../components/likes/LikeFilterGrid";
import MusicGrid from "../components/likes/MusicGrid";
import MusicSection from "../components/likes/MusicSection";
import { localizePath, type Locale } from "../lib/i18n";
import { likeCategoriesFor } from "../lib/localizedData";
import { getFallbackTracks, getMusicSnapshot } from "../lib/music";
import { pageMetadata } from "../lib/seo";

const TEXT = {
  zh: {
    title: "喜歡的東西",
    description: "itouSouta 喜歡的東西們 (╯✧∇✧)╯",
    categoryFallback:
      "itouSouta 喜歡的輕小說、漫畫、動漫、VTuber 與 VOCALOID 音樂收藏 (╯✧∇✧)╯",
    category: (label: string, count: number) =>
      `itouSouta 收藏的${label}清單，共 ${count} 部，每一部都有我自己的評分和一點心得 (╯✧∇✧)╯`,
    musicTitle: "音樂",
    musicDescription:
      "itouSouta 最常聽的音樂：從 Spotify 撈出來的長期愛聽清單，VOCALOID 和日本樂團佔了一大半 (⁎⁍̴̛ᴗ⁍̴̛⁎)",
  },
  en: {
    title: "Favorites",
    description: "Things itouSouta likes (╯✧∇✧)╯",
    categoryFallback:
      "itouSouta's favorite light novels, manga, anime, VTubers and VOCALOID music (╯✧∇✧)╯",
    category: (label: string, count: number) =>
      `itouSouta's ${label} favorites: ${count} titles, each with my own rating and a few thoughts (╯✧∇✧)╯`,
    musicTitle: "Music",
    musicDescription:
      "The music itouSouta listens to most, pulled from Spotify's long-term top tracks. Mostly VOCALOID and Japanese bands (ﾉ´▽`)ﾉ♪",
  },
} as const;

export function likesMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: TEXT[locale].title,
    description: TEXT[locale].description,
    path: localizePath("/likes", locale),
    locale,
  });
}

export async function LikesView({ locale }: { locale: Locale }) {
  const music = await getMusicSnapshot({ limit: 12, timeRange: "long_term" });
  // Spotify 沒資料（沒設定憑證或 API 失敗）時，跟 /likes/music 一樣改用手動整理的
  // 代表曲目，音樂這一區才不會整個消失
  const fallback = music.tracks.length === 0;
  const tracks = fallback ? getFallbackTracks().slice(0, 12) : music.tracks;

  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={TEXT[locale].title} />
      {likeCategoriesFor(locale).map((cat, i) => (
        <LikeCategorySection cat={cat} key={cat.key} priorityImages={i === 0} />
      ))}
      {tracks.length > 0 && (
        <MusicSection tracks={tracks} fallback={fallback} />
      )}
    </section>
  );
}

export function likeCategoryMetadata(
  category: string,
  locale: Locale
): Metadata {
  const cat = likeCategoriesFor(locale).find((c) => c.key === category);
  const t = TEXT[locale];
  return pageMetadata({
    title: cat ? cat.label : t.title,
    description: cat
      ? t.category(cat.label, cat.items.length)
      : t.categoryFallback,
    path: localizePath(`/likes/${category}`, locale),
    locale,
  });
}

export function LikeCategoryView({
  category,
  locale,
}: {
  category: string;
  locale: Locale;
}) {
  const cat = likeCategoriesFor(locale).find((c) => c.key === category);
  if (!cat) notFound();

  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={cat.label} />
      <LikeFilterGrid items={cat.items} layout={cat.layout} />
    </section>
  );
}

export function musicMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: TEXT[locale].musicTitle,
    description: TEXT[locale].musicDescription,
    path: localizePath("/likes/music", locale),
    locale,
  });
}

export async function MusicView({ locale }: { locale: Locale }) {
  const music = await getMusicSnapshot({ limit: 50, timeRange: "long_term" });
  // Spotify 沒有資料（沒設定憑證或 API 失敗）時，改顯示手動整理的曲目。
  const fallback = music.tracks.length === 0;

  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={TEXT[locale].musicTitle} />
      <MusicGrid
        tracks={fallback ? getFallbackTracks() : music.tracks}
        fallback={fallback}
      />
    </section>
  );
}
