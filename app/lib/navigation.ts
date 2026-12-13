import { localeFromPath, localizePath, stripLocale, type Locale } from "./i18n";

/* href 一律是中文（正規）路徑；顯示時再用 navLinks(locale) 轉成對應語言。 */
export const NAV_LINKS = [
  { label: "關於", en: "About", href: "/about" },
  { label: "收藏", en: "Favorites", href: "/likes" },
  { label: "專案", en: "Projects", href: "/projects" },
  { label: "文章", en: "Writing", href: "/writing" },
  { label: "友鏈", en: "Links", href: "/links" },
  { label: "經歷", en: "Experience", href: "/experience" },
];

export function navLinks(locale: Locale) {
  return NAV_LINKS.map((link) => ({
    label: locale === "en" ? link.en : link.label,
    href: localizePath(link.href, locale),
    canonical: link.href,
  }));
}

export function nextChapter(pathname: string) {
  const locale = localeFromPath(pathname);
  const path = stripLocale(pathname);
  const index = NAV_LINKS.findIndex(
    ({ href }) => path === href || path.startsWith(`${href}/`)
  );
  const next = index >= 0 ? NAV_LINKS[index + 1] : undefined;
  return next
    ? {
        label: locale === "en" ? next.en : next.label,
        href: localizePath(next.href, locale),
      }
    : undefined;
}

export function chapterBackLink(pathname: string) {
  const locale = localeFromPath(pathname);
  const normalized = stripLocale(pathname).replace(/\/+$/, "") || "/";
  const parent = NAV_LINKS.find(({ href }) =>
    normalized.startsWith(`${href}/`)
  );
  if (parent) {
    return {
      href: localizePath(parent.href, locale),
      label: locale === "en" ? parent.en : parent.label,
      caption: locale === "en" ? "Back" : "回到上一頁",
    };
  }
  return {
    href: localizePath("/", locale),
    label: locale === "en" ? "Home" : "首頁",
    caption: locale === "en" ? "Back to home" : "返回首頁",
  };
}
