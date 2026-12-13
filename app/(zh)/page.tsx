import type { Metadata } from "next";
import { pageMetadata, SITE_DESCRIPTION } from "../lib/seo";
import HomeView from "../views/HomeView";

/* 首頁之前沒有自己的 metadata，整頁靠繼承 layout 的 default title「itouSouta.me」
   ——只有一個網域名、完全沒描述這頁是什麼，Google 判定它沒用，就自己拿 <h1> 的
   文字改寫標題（SERP 上長出「itouSouta / 伊藤蒼太/ 郭家睿itouSouta伊藤蒼太-
   郭家睿」那串）。標題直接把大家真的會搜的三個名字寫進去，absolute 是因為模板
   會再黏一次站名，變成「…| itouSouta.me」太囉唆，站名 Google 本來就會另外顯示。 */
export const metadata: Metadata = pageMetadata({
  title: "itouSouta 的個人網站 ε(*´･∀･｀)зﾞ",
  description: SITE_DESCRIPTION,
  path: "/",
  absolute: true,
});

export default function HomePage() {
  return <HomeView locale="zh" />;
}
