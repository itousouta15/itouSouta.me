"use client";

import Link from "next/link";
import NotFoundCode from "./NotFoundCode";
import { localizePath } from "../../lib/i18n";
import { useLocale } from "../../lib/useLocale";

const TEXT = {
  zh: {
    message: "這個頁面不知道飛去哪裡了 (´；ω；`)",
    sub: "你要找的頁面不存在，或是已經搬家了",
    home: "回首頁",
  },
  en: {
    message: "This page flew off somewhere (´；ω；`)",
    sub: "The page you're looking for doesn't exist, or it has moved.",
    home: "Back to home",
  },
};

export default function NotFoundContent() {
  const locale = useLocale();
  const t = TEXT[locale];
  return (
    <section className="notfound">
      <NotFoundCode />
      <p className="notfound-msg">{t.message}</p>
      <p className="notfound-sub">{t.sub}</p>
      <div className="notfound-actions">
        <Link
          className="btn-primary"
          href={localizePath("/", locale)}
          style={{ textDecoration: "none" }}
        >
          {t.home} <span className="btn-arrow dark">→</span>
        </Link>
      </div>
    </section>
  );
}
