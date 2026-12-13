import type { Metadata } from "next";
import PageHead from "../components/PageHead";
import { localizePath, type Locale } from "../lib/i18n";
import { notFound } from "next/navigation";
import { pageMetadata, SITE_URL } from "../lib/seo";
import { site } from "../template/config";
import { available } from "../template/availability";

const TEXT = {
  zh: {
    title: "公開端點",
    // 頁面上那行小字，跟給搜尋引擎看的描述分開：前者要短，後者要塞得下關鍵字
    lead: `${site.title} 的公開端點與徽章`,
    description: `${site.title} 的公開端點：文章 RSS、sitemap、站內搜尋索引，以及可選的動態徽章。`,
  },
  en: {
    title: "Public endpoints",
    lead: `Public endpoints and badges of ${site.title}`,
    description: `Public endpoints of ${site.title}: article RSS feeds, sitemap, on-site search index and optional dynamic badges.`,
  },
} as const;

export function apiMetadata(locale: Locale): Metadata {
  return pageMetadata({
    title: "API",
    description: TEXT[locale].description,
    path: localizePath("/api", locale),
    locale,
  });
}

interface Endpoint {
  method: string;
  path: string;
  desc: { zh: string; en: string };
  curl: string;
  enabled?: boolean;
}

const ENDPOINTS: Endpoint[] = [
  {
    method: "GET",
    path: "/writing/feed.xml",
    desc: {
      zh: "部落格文章的 RSS 2.0 feed，供 RSS 閱讀器訂閱。",
      en: "RSS 2.0 feed of the Chinese blog articles, for feed readers.",
    },
    curl: `curl ${SITE_URL}/writing/feed.xml`,
  },
  {
    method: "GET",
    path: "/en/writing/feed.xml",
    desc: {
      zh: "部落格文章的英文版 RSS 2.0 feed（只收錄已翻譯的文章）。",
      en: "RSS 2.0 feed of the English articles (translated posts only).",
    },
    curl: `curl ${SITE_URL}/en/writing/feed.xml`,
  },
  {
    method: "GET",
    path: "/sitemap.xml",
    desc: {
      zh: "站內所有頁面的 sitemap（含 lastModified）。",
      en: "Sitemap of every page, with lastModified where known.",
    },
    curl: `curl ${SITE_URL}/sitemap.xml`,
  },
  {
    method: "GET",
    path: "/api/search-index",
    desc: {
      zh: "Cmd+K 全站搜尋使用的文章全文索引，加上 ?lang=en 取得英文版。",
      en: "Full-text article index behind the Cmd+K search. Add ?lang=en for English.",
    },
    curl: `curl ${SITE_URL}/api/search-index`,
  },
  {
    method: "GET",
    path: "/api/vtuber-live",
    enabled: available.vtuberLive,
    desc: {
      zh: "收藏裡所有 VTuber 的開台狀態（VSPO 排程站 + YouTube fallback），60 秒快取。",
      en: "Live status of every VTuber in my favorites (VSPO schedule site with a YouTube fallback), cached for 60 seconds.",
    },
    curl: `curl ${SITE_URL}/api/vtuber-live`,
  },
  {
    method: "GET",
    path: "/api/now-playing",
    enabled: available.spotify || available.discord,
    desc: {
      zh: "正在聽的 Spotify 曲目（直打 Spotify API，缺憑證時退回 Lanyard）；沒有在聽時回 null。",
      en: "The Spotify track I'm listening to (straight from the Spotify API, falling back to Lanyard without credentials). Returns null when nothing is playing.",
    },
    curl: `curl ${SITE_URL}/api/now-playing`,
  },
  {
    method: "GET",
    path: "/api/badge/discord",
    enabled: available.discord,
    desc: {
      zh: "Discord 狀態徽章（online / idle / do not disturb / offline），貼 README 用。",
      en: "Discord status badge (online / idle / do not disturb / offline), made for READMEs.",
    },
    curl: `curl ${SITE_URL}/api/badge/discord`,
  },
  {
    method: "GET",
    path: "/api/badge/stars",
    enabled: available.github,
    desc: {
      zh: "全部專案的 GitHub 星數加總徽章。",
      en: "Badge with the total GitHub stars across all my projects.",
    },
    curl: `curl ${SITE_URL}/api/badge/stars`,
  },
  {
    method: "GET",
    path: "/api/badge/blog",
    desc: {
      zh: "部落格最新一篇標題徽章。",
      en: "Badge with the title of the latest blog post.",
    },
    curl: `curl ${SITE_URL}/api/badge/blog`,
  },
  {
    method: "GET",
    path: "/api/guestbook",
    enabled: available.guestbook,
    desc: {
      zh: "留言板列表（最新在前）。",
      en: "Guestbook entries, newest first.",
    },
    curl: `curl ${SITE_URL}/api/guestbook`,
  },
  {
    method: "POST",
    path: "/api/guestbook",
    enabled: available.guestbook,
    desc: {
      zh: "送出留言，body {nick, text}。回覆另帶 commentId（頂層留言 id）＋parentId（被回覆者 id）；被回覆者有留 email 會寄通知。IP rate limit 5/hr，超過回 429。",
      en: "Post a comment with body {nick, text}. Replies also send commentId (top-level comment id) and parentId (id of the comment being replied to); if that author left an email they get a notification. Rate limit: 5 per hour per IP, then 429.",
    },
    curl: `curl -X POST ${SITE_URL}/api/guestbook -H "Content-Type: application/json" -d '{"nick":"someone","text":"hi"}'`,
  },
];

export default function ApiView({ locale }: { locale: Locale }) {
  if (!available.publicApi) notFound();
  const t = TEXT[locale];
  return (
    <section style={{ paddingBottom: 8 }}>
      <PageHead title={t.title} desc={t.lead} locale={locale} />

      {ENDPOINTS.filter((e) => e.enabled !== false).map((e) => (
        <div className="api-endpoint" key={`${e.method}-${e.path}`}>
          <div className="api-endpoint-head">
            <span className={`api-method api-method-${e.method.toLowerCase()}`}>
              {e.method}
            </span>
            <code className="api-path">{e.path}</code>
          </div>
          <p className="api-desc">{e.desc[locale]}</p>
          <pre className="api-curl">{e.curl}</pre>
        </div>
      ))}
    </section>
  );
}
