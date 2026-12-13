export type Locale = "zh" | "en";

export const LOCALES: Locale[] = ["zh", "en"];

/* 中文維持原網址，英文放在 /en 底下；履歷的英文版歷史上是 /resume/en。 */
export function localeFromPath(pathname: string): Locale {
  return pathname === "/en" ||
    pathname.startsWith("/en/") ||
    pathname === "/resume/en"
    ? "en"
    : "zh";
}

/** 去掉語言前綴，回到中文（正規）路徑。 */
export function stripLocale(pathname: string): string {
  if (pathname === "/resume/en") return "/resume";
  if (pathname === "/en") return "/";
  return pathname.startsWith("/en/") ? pathname.slice(3) : pathname;
}

/** 把任何路徑轉成指定語言的路徑（可帶 query / hash）。 */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const match = path.match(/^([^?#]*)(.*)$/)!;
  const base = stripLocale(match[1]);
  const rest = match[2];
  if (locale === "zh") return base + rest;
  if (base === "/") return "/en" + rest;
  if (base === "/resume") return "/resume/en" + rest;
  return "/en" + base + rest;
}

/** 目前頁面在另一種語言的對應路徑。 */
export function counterpartPath(pathname: string): string {
  const next: Locale = localeFromPath(pathname) === "en" ? "zh" : "en";
  return localizePath(pathname, next);
}

export const HTML_LANG: Record<Locale, string> = {
  zh: "zh-Hant",
  en: "en",
};

export const OG_LOCALE: Record<Locale, string> = {
  zh: "zh_TW",
  en: "en_US",
};

export function formatDate(timestamp: number, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-CA" : "zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Taipei",
  })
    .format(timestamp)
    .replaceAll("-", "/");
}
