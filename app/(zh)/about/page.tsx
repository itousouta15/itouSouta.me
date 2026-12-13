import { AboutView, aboutMetadata } from "../../views/AboutView";

// Spotify「最近常聽」每小時重抓一次
export const revalidate = 3600;

export const metadata = aboutMetadata("zh");

export default function AboutPage() {
  return <AboutView locale="zh" />;
}
