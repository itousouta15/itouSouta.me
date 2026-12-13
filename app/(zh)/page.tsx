import type { Metadata } from "next";
import { pageMetadata, SITE_DESCRIPTION } from "../lib/seo";
import HomeView from "../views/HomeView";
import { site } from "../template/config";

/* 首頁標題是 absolute，layout 不會再追加站名。 */
export const metadata: Metadata = pageMetadata({
  title: `${site.author.name} 的個人網站`,
  description: SITE_DESCRIPTION,
  path: "/",
  absolute: true,
});

export default function HomePage() {
  return <HomeView locale="zh" />;
}
