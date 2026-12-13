import type { Metadata } from "next";
import { site } from "../template/config";
import { localizePath, OG_LOCALE, stripLocale, type Locale } from "./i18n";

export const SITE_URL = site.url;
export const SITE_TITLE = site.title;
export const SHARE_IMAGE = {
  url: site.shareImage,
  width: 768,
  height: 432,
  alt: `${site.title} 分享圖片`,
};

/* 描述是給 Google 抓 snippet 用的：前面放實話、關鍵字擺前面。 */
export const SITE_DESCRIPTION = site.description;
export const SITE_DESCRIPTION_EN = site.en.description;

interface PageMetaInput {
  /** 頁面語言，預設中文；英文頁的 path 要帶 /en 前綴。 */
  locale?: Locale;
  /** 分頁標題，會套 layout 的 `%s | 站名` 模板 */
  title: string;
  description: string;
  /** 站內路徑，`/about` 這種。同時當 canonical 與 og:url */
  path: string;
  /** 首頁用：title 就是整串 <title>，不要再套模板黏一次站名 */
  absolute?: boolean;
}

/* Next.js 的 metadata 只有「最外層欄位」會沿著 layout → page 合併，openGraph 與
   twitter 這種巢狀物件是整包覆蓋掉的。先前每一頁各自寫 `openGraph: { title,
   description, url }`，等於把 layout 設好的 type / locale / siteName 全砍光，
    twitter 那邊更慘——card 從 summary_large_image 掉回 summary，分享出去變成右邊
    一小格縮圖。所以統一從這裡產生，每頁只填自己不一樣的那三個欄位。 */
export function pageMetadata({
  title,
  description,
  path,
  absolute,
  locale = "zh",
}: PageMetaInput): Metadata {
  const zhPath = stripLocale(path);
  const shareTitle = absolute ? title : `${title} | ${SITE_TITLE}`;

  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      languages: {
        "zh-TW": zhPath,
        en: localizePath(zhPath, "en"),
        "x-default": zhPath,
      },
    },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      siteName: SITE_TITLE,
      url: path,
      title: shareTitle,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [SHARE_IMAGE],
    },
  };
}
