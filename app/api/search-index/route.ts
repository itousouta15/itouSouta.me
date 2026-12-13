import { getPostSummaries } from "../../lib/posts";

/* Cmd+K 搜尋索引裡「非靜態」的那一半：文章全文。

   為什麼不直接在 layout 裡 await：root layout 是 server component，await 編得過，
   但在那裡放一個帶 cache 的 fetch 會把 revalidate 傳染給每一條路由，把 /、/links、
   /experience、/likes/[category] 從全靜態降級成 ISR——為了一個鍵盤快捷鍵付出全站
   代價。

   改成獨立端點後，CommandPaletteInner 掛載時才抓（面板在按 Cmd+K 之前根本不會
   渲染）。文章直接讀本機 Markdown。?lang=en 回傳英文版（未翻譯的文章保留中文）。 */

export const revalidate = 3600;

export interface RemoteSearchItem {
  id: string;
  title: string;
  sub?: string;
  href: string;
  external?: boolean;
  category: string;
  keywords?: string;
}

export function GET(request: Request) {
  const locale =
    new URL(request.url).searchParams.get("lang") === "en" ? "en" : "zh";
  const items: RemoteSearchItem[] = getPostSummaries(locale)
    .map((p) => ({
      id: `blog-${p.slug}`,
      title: p.title,
      sub: p.description.slice(0, locale === "en" ? 90 : 60),
      href: p.path,
      keywords: [p.searchText, ...p.categories, ...p.tags].join(" "),
      category: locale === "en" ? "Writing" : "文章",
    }))
    .filter((item) => item.title.trim() !== "");

  return Response.json(
    { items },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
