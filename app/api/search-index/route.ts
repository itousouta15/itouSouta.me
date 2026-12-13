import { getPostSummaries } from "../../lib/posts";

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

export function GET() {
  const items: RemoteSearchItem[] = getPostSummaries()
    .map((p) => ({
      id: `blog-${p.slug}`,
      title: p.title,
      sub: p.description.slice(0, 60),
      href: p.path,
      keywords: [p.searchText, ...p.categories, ...p.tags].join(" "),
      category: "文章",
    }))
    .filter((item) => item.title.trim() !== "");

  return Response.json({ items });
}
