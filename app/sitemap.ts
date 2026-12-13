import type { MetadataRoute } from "next";
import { LIKE_CATEGORIES, PROJECTS } from "./data";
import { localizePath } from "./lib/i18n";
import { projectPath } from "./lib/projectRoutes";
import { getPostSummaries, hasEnglishTranslation } from "./lib/posts";
import { SITE_URL } from "./lib/seo";
import { available } from "./template/availability";

/* 靜態路由刻意不給 lastModified：內容跟著 data.ts 走，只有重新部署才會變，
   填 new Date() 等於每次抓 sitemap 都宣稱「剛剛改過」——沒訊號還不如省略。
   只有真的有時間戳可查的路由（/writing 與文章）才給。
   每個頁面同時列出中文與英文網址，並以 alternates 互指。 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "/",
    "/about",
    "/experience",
    "/likes",
    "/links",
    "/projects",
    ...(available.publicApi ? ["/api"] : []),
    ...(available.spotify ? ["/likes/music"] : []),
  ];

  const likeCategoryRoutes = LIKE_CATEGORIES.map((cat) => `/likes/${cat.key}`);

  const posts = getPostSummaries();
  const now = Date.now();
  const newestPost = posts.reduce(
    (max, p) => (p.timestamp <= now ? Math.max(max, p.timestamp) : max),
    0
  );

  const bilingual = (path: string, extra: { lastModified?: Date } = {}) => {
    const zh = `${SITE_URL}${path === "/" ? "" : path}`;
    const en = `${SITE_URL}${localizePath(path, "en")}`;
    return [
      { url: zh, ...extra, alternates: { languages: { "zh-TW": zh, en } } },
      { url: en, ...extra, alternates: { languages: { "zh-TW": zh, en } } },
    ];
  };

  return [
    ...[...staticRoutes, ...likeCategoryRoutes, ...PROJECTS.map(projectPath)]
      .map((path) => bilingual(path))
      .flat(),
    ...bilingual(
      "/writing",
      newestPost ? { lastModified: new Date(newestPost) } : {}
    ),
    ...posts.flatMap((post) => {
      const updated = Date.parse(post.updated ?? "");
      const lastModified = updated <= now ? updated : post.timestamp;
      const extra =
        lastModified <= now ? { lastModified: new Date(lastModified) } : {};
      const zh = { url: `${SITE_URL}${post.path}`, ...extra };
      // 英文文章網址只收錄真的有譯文的文章，避免把中文原文重複收錄。
      return hasEnglishTranslation(post.slug)
        ? bilingual(post.path, extra)
        : [zh];
    }),
  ];
}
