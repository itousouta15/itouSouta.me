import type { Metadata } from "next";
import { pageMetadata, SITE_DESCRIPTION_EN } from "../../lib/seo";
import HomeView from "../../views/HomeView";
import { site } from "../../template/config";

export const metadata: Metadata = pageMetadata({
  title: `${site.en.author.name}'s personal website`,
  description: SITE_DESCRIPTION_EN,
  path: "/en",
  absolute: true,
  locale: "en",
});

export default function EnglishHomePage() {
  return <HomeView locale="en" />;
}
