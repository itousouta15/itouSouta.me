import type { Metadata } from "next";
import RootDocument from "../RootDocument";
import {
  SITE_URL,
  SITE_TITLE,
  SITE_DESCRIPTION,
  SHARE_IMAGE,
} from "../lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_TITLE}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "itouSouta",
    "itousouta15",
    "郭家睿",
    "伊藤蒼太",
    "VOCALOID",
    "SCAICT",
    "大里高中",
    "個人網站",
  ],
  authors: [{ name: "郭家睿 / 伊藤蒼太", url: SITE_URL }],
  creator: "郭家睿 / 伊藤蒼太",
  /* 這裡刻意不寫 alternates.canonical。metadata 最外層欄位會往下繼承，root 若
     釘一個 canonical: "/"，任何忘記自己設的新頁面都會宣告「我的正規網址是首頁」
     ——Google 看到就把那頁從索引裡丟掉。canonical 一律由各頁自己用
     pageMetadata() 產生，忘了寫最多是沒有 canonical，不會指錯人。 */
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: SITE_URL,
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SHARE_IMAGE],
  },
};

export default function ChineseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RootDocument locale="zh">{children}</RootDocument>;
}
