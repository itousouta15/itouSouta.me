"use client";

import VisitorCounter from "./VisitorCounter";
import { useLocale } from "../../lib/useLocale";

import { site } from "../../template/config";
import { localizePath } from "../../lib/i18n";
const TEXT = {
  zh: { social: "社群連結" },
  en: { social: "Social links" },
};

export default function Footer({ showVisitors }: { showVisitors: boolean }) {
  const locale = useLocale();
  const t = TEXT[locale];
  return (
    <footer className="footer">
      <div className="footer-meta">
        <div className="footer-copyright">
          <span className="icon-copyright" />
          {site.copyrightYear}
          <span className="footer-heart">♥</span>
          <span>
            {locale === "en" ? site.en.author.name : site.author.name}
          </span>
        </div>
        {showVisitors && <VisitorCounter />}
        {site.featuredLinks.map((link) => (
          <a key={link.href} href={localizePath(link.href, locale)}>
            {link.label}
          </a>
        ))}
        {site.features.publicApi && (
          <a href={localizePath("/api", locale)}>API</a>
        )}
        <div className="footer-socials" aria-label={t.social}>
          {site.socials.map((s) => (
            <a
              key={s.href}
              className={`footer-si si-${s.icon}`}
              href={s.href}
              target="_blank"
              rel="noopener nofollow noreferrer"
              aria-label={s.label}
            >
              <span className="footer-si-icon" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
