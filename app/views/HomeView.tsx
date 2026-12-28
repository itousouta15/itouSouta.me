import Link from "next/link";
import "../home-fonts.generated.css";
import { preload } from "react-dom";
import { localizePath, type Locale } from "../lib/i18n";
import { ROLES, TILE_COLS } from "../data";
import TileIcon from "../components/TileIcon";
import { TILE_ICON_META } from "../components/tileIconMeta";
import GithubContributionCard from "../components/home/GithubContributionCard";
import {
  LanyardProvider,
  ProfileStatus,
  ProfileStatusDot,
} from "../components/status/LanyardCards";
import AvatarEasterEgg from "../components/easter-eggs/AvatarEasterEgg";
import HeroFace from "../components/home/HeroFace";
import BadgeShape from "../components/home/BadgeShape";
import NameRotator from "../components/home/NameRotator";
import ViewportAnimations from "../components/home/ViewportAnimations";
import VisitorImpressionsCard from "../components/home/VisitorImpressionsCard";
import HomeBento from "../components/home/HomeBento";

const TEXT = {
  zh: {
    avatarAlt: "郭家睿 / 伊藤蒼太",
    name: "郭家睿",
    alias: "伊藤蒼太",
    aboutLabel: "關於我",
    sleepy: "好想睡覺 Zzzz",
    roles: "身分組",
    memberSince: "成為成員時間",
    heroSub: "一個喜歡 VOCALOID 和寫扣的怪人",
    about: "關於我",
    blog: "BLOG",
  },
  en: {
    avatarAlt: "Jia-Ruei Kuo / itouSouta",
    name: "Jia-Ruei Kuo",
    alias: "itouSouta",
    aboutLabel: "About me",
    sleepy: "So sleepy. Zzzz",
    roles: "Roles",
    memberSince: "Member since",
    heroSub: "A Student who loves VOCALOID and coding",
    about: "About me",
    blog: "BLOG",
  },
} as const;

export default function HomeView({ locale }: { locale: Locale }) {
  // 引言字體只有 ~5KB，在 <head> 預載，第一次繪製就是正確的字型，不會閃字
  preload("/assets/fonts/LXGWHeartSerif-quote.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <LanyardProvider>
      <HomeContent locale={locale} />
    </LanyardProvider>
  );
}

function HomeContent({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const to = (path: string) => localizePath(path, locale);
  const tileIcons = TILE_COLS.flat();
  const tileRows = {
    upper: tileIcons.filter((_, i) => i % 2 === 0),
    lower: tileIcons.filter((_, i) => i % 2 === 1),
  };

  return (
    <section className="home-grid">
      {/* Profile card */}
      <aside className="profile">
        <div className="profile-card">
          <div className="profile-banner">
            <img
              src="/assets/brand/banner-hd.webp"
              srcSet="/assets/brand/banner-480.webp 480w, /assets/brand/banner-hd.webp 768w"
              sizes="(max-width: 1080px) calc(100vw - 32px), (min-width: 1700px) 50vw, 432px"
              width={768}
              height={432}
              alt=""
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="profile-body">
            <div className="avatar-row">
              <div className="avatar-wrap">
                <AvatarEasterEgg
                  className="avatar"
                  src="/assets/brand/avatar.webp"
                  alt={t.avatarAlt}
                  href="https://dc.itousouta.me"
                />
                <ProfileStatusDot />
              </div>
              <div className="badges">
                <BadgeShape kind="circle" color="var(--blue)" />
                <BadgeShape kind="triangle" color="var(--purple)" />
                <BadgeShape kind="square" color="var(--dim)" />
                <BadgeShape kind="diamond" color="var(--blue)" />
              </div>
            </div>
            <div className="name-row">
              <span className="name">{t.name}</span>
              <span className="sr-only"> · </span>
              <span className="alias">{t.alias}</span>
            </div>
            <div className="handle">1tou5outa · 人間になりたい</div>
            <ProfileStatus />
            <div className="divider" />
            <div className="label">{t.aboutLabel}</div>
            <div className="field">{t.sleepy}</div>
            <div className="label mt16">{t.roles}</div>
            <div className="roles">
              <div className="role-row">
                {ROLES.filter((r) => r.color === "blue").map((r) => (
                  <span className="role-chip" key={r.label}>
                    <span className={`role-dot ${r.color}`} />
                    {r.label}
                  </span>
                ))}
              </div>
              <div className="role-row">
                {ROLES.filter((r) => r.color === "purple").map((r) => (
                  <span className="role-chip" key={r.label}>
                    <span className={`role-dot ${r.color}`} />
                    {r.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="label mt16">{t.memberSince}</div>
            <div className="field">2009/01/15</div>
          </div>
        </div>
      </aside>

      {/* Right column */}
      <div className="right-col">
        {/* Hero card */}
        <ViewportAnimations className="card hero">
          <div className="hero-main">
            <div className="hero-greet">ciallo (∠·ω )⌒★</div>
            <h1 className="hero-title">
              I&apos;m <NameRotator />
            </h1>
            <div className="hero-sub">{t.heroSub}</div>
            <div className="hero-actions">
              <Link
                className="btn-primary"
                href={to("/about")}
                style={{ textDecoration: "none" }}
              >
                {t.about} <span className="btn-arrow dark">→</span>
              </Link>
              <Link
                className="btn-ghost"
                href={to("/writing")}
                style={{ textDecoration: "none" }}
              >
                {t.blog} <span className="btn-arrow inset">→</span>
              </Link>
            </div>
          </div>
          <div className="hero-side">
            <HeroFace />
          </div>
        </ViewportAnimations>

        {/* Quote + tiles strip */}
        <ViewportAnimations className="card quote-card">
          <div className="quote-main">
            <div className="quote-text">
              情熱を失っては、
              <br />
              何もできない。
            </div>
          </div>
          <div className="tiles-strip">
            {Object.entries(tileRows).map(([row, icons]) => (
              <div className={`tiles-row tiles-row-${row}`} key={row}>
                {[0, 1].map((g) => (
                  <div
                    className="tiles-row-group"
                    key={g}
                    aria-hidden={g === 1 ? true : undefined}
                  >
                    {icons.map((icon, i) => (
                      <div key={`${row}-${i}`} className="tile">
                        <TileIcon kind={icon} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="quote-tech-panel" aria-label="technology icons">
            {tileIcons.map((icon) => (
              <div className="quote-tech-item" key={icon}>
                <span className="quote-tech-icon">
                  {/* 尺寸走 prop：TileIcon 把寬高寫成 inline style，用 CSS 蓋
                      得加 !important（手機版那條就是，見 globals.css） */}
                  <TileIcon kind={icon} size={18} />
                </span>
                <span className="quote-tech-name">
                  {TILE_ICON_META[icon]?.label ?? icon}
                </span>
              </div>
            ))}
          </div>
        </ViewportAnimations>

        {/* Visitor impressions */}
        <VisitorImpressionsCard />

        {/* Bento: previews of writing, likes, friends, experience, projects */}
        <HomeBento locale={locale} />

        {/* GitHub contribution graph */}
        <GithubContributionCard />
      </div>
    </section>
  );
}
