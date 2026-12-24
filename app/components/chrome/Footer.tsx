"use client";

import VisitorCounter from "./VisitorCounter";
import { useLocale } from "../../lib/useLocale";

const TEXT = {
  zh: { social: "社群連結" },
  en: { social: "Social links" },
};

const SOCIAL_LINKS = [
  {
    icon: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/itou.souta15",
  },
  { icon: "github", label: "GitHub", href: "https://github.com/itousouta15" },
  {
    icon: "linkedin",
    label: "LinkedIn",
    href: "https://linkedin.itousouta.me",
  },
  { icon: "x", label: "X", href: "https://x.com/itou_souta15" },
  { icon: "telegram", label: "Telegram", href: "https://t.me/itousouta15" },
];

/** 一條細分隔線加一行資訊：版權、訪客數、社群圖示。 */
export default function Footer() {
  const locale = useLocale();
  const t = TEXT[locale];
  return (
    <footer className="footer">
      <div className="footer-meta">
        <div className="footer-copyright">
          <span className="icon-copyright" />
          2027
          <span className="footer-heart">♥</span>
          <span>itouSouta</span>
        </div>
        <VisitorCounter />
        <div className="footer-socials" aria-label={t.social}>
          {SOCIAL_LINKS.map((s) => (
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
