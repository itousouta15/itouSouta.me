"use client";

import { usePathname } from "next/navigation";
import { localeFromPath, localizePath, type Locale } from "./i18n";

export function useLocale(): Locale {
  return localeFromPath(usePathname());
}

/** 客戶端元件用：把站內路徑轉成目前語言版本。 */
export function useLocalePath() {
  const locale = useLocale();
  return (path: string) => localizePath(path, locale);
}
