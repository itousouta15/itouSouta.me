"use client";

import { useEffect } from "react";
import { HTML_LANG } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";

export default function LocaleHtml() {
  const locale = useLocale();
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);
  return null;
}
