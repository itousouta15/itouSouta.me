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
import { site } from "../template/config";
import { available } from "../template/availability";

const TEXT = {
  zh: {
    title: "喜歡的東西",
    description: `${site.author.name} 喜歡的東西。`,
    categoryFallback: `${site.author.name} 的收藏。`,
    category: (label: string, count: number) =>
      `${site.author.name} 收藏的${label}清單，共 ${count} 個項目。`,
    musicTitle: "音樂",
    musicDescription: `${site.author.name} 在 Spotify 常聽的音樂。`,
  },
  en: {
    title: "Favorites",
    description: `Things ${site.en.author.name} likes.`,
    categoryFallback: `Favorites of ${site.en.author.name}.`,
    category: (label: string, count: number) =>
      `${site.en.author.name}'s ${label} favorites: ${count} titles.`,
    musicTitle: "Music",
    musicDescription: `The music ${site.en.author.name} listens to most on Spotify.`,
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
  const music = available.spotify
    ? await getMusicSnapshot({ limit: 12, timeRange: "long_term" })
    : { tracks: [] };

  // Spotify 沒資料（沒設定憑證或 API 失敗）時，跟 /likes/music 一樣改用手動整理的
  // 代表曲目，音樂這一區才不會整個消失
  const fallback = music.tracks.length === 0;
  const tracks = !available.spotify
    ? []
    : fallback
      ? getFallbackTracks().slice(0, 12)
      : music.tracks;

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
  if (!available.spotify) notFound();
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
