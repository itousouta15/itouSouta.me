import type { Metadata } from "next";
import { pageMetadata, SITE_DESCRIPTION_EN } from "../../lib/seo";
import HomeView from "../../views/HomeView";

export const metadata: Metadata = pageMetadata({
  title: "itouSouta's personal website ε(*´･∀･｀)зﾞ",
  description: SITE_DESCRIPTION_EN,
  path: "/en",
  absolute: true,
  locale: "en",
});

export default function EnglishHomePage() {
  return <HomeView locale="en" />;
}
