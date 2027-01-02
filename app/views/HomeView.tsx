import Link from "next/link";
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
import HeroFace from "../components/home/HeroFace";
import BadgeShape from "../components/home/BadgeShape";
import NameRotator from "../components/home/NameRotator";
import ViewportAnimations from "../components/home/ViewportAnimations";
import VisitorImpressionsCard from "../components/home/VisitorImpressionsCard";
import { site } from "../template/config";
import { available } from "../template/availability";
import HomeBento from "../components/home/HomeBento";

const TEXT = {
  zh: {
    aboutLabel: "關於我",
    roles: "身分組",
    memberSince: "成為成員時間",
    about: "關於我",
    blog: "BLOG",
  },
  en: {
    aboutLabel: "About me",
    roles: "Roles",
    memberSince: "Member since",
    about: "About me",
    blog: "BLOG",
  },
} as const;

export default function HomeView({ locale }: { locale: Locale }) {
  return (
    <LanyardProvider>
      <HomeContent locale={locale} />
    </LanyardProvider>
  );
}

function HomeContent({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const author = locale === "en" ? site.en.author : site.author;
  const greeting = locale === "en" ? site.en.greeting : site.greeting;
  const quote = locale === "en" ? site.en.quote : site.quote;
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
              src={site.banner}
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
                <img className="avatar" src={site.avatar} alt={author.name} />
                {available.discord && <ProfileStatusDot />}
              </div>
              <div className="badges">
                <BadgeShape kind="circle" color="var(--blue)" />
                <BadgeShape kind="triangle" color="var(--purple)" />
                <BadgeShape kind="square" color="var(--dim)" />
                <BadgeShape kind="diamond" color="var(--blue)" />
              </div>
            </div>
            <div className="name-row">
              <span className="name">{author.name}</span>
              <span className="sr-only"> · </span>
              <span className="alias">
                {locale === "en" ? site.author.name : site.author.aliases[0]}
              </span>
            </div>
            <div className="handle">{site.author.handle}</div>
            {(available.discord || available.spotify) && <ProfileStatus />}
            <div className="divider" />
            <div className="label">{t.aboutLabel}</div>
            <div className="field">{author.introduction}</div>
            <div className="label mt16">{t.roles}</div>
            <div className="roles">
              <div className="role-row">
                {ROLES.filter((r) => r.color === "blue").map((r) => (
                  <span className="role-chip" key={r.label}>
                    <span className={`role-dot ${r.color}`} />
                    {locale === "en" ? (r.en ?? r.label) : r.label}
                  </span>
                ))}
              </div>
              <div className="role-row">
                {ROLES.filter((r) => r.color === "purple").map((r) => (
                  <span className="role-chip" key={r.label}>
                    <span className={`role-dot ${r.color}`} />
                    {locale === "en" ? (r.en ?? r.label) : r.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="label mt16">{t.memberSince}</div>
            <div className="field">{site.author.joined}</div>
          </div>
        </div>
      </aside>

      {/* Right column */}
      <div className="right-col">
        {/* Hero card */}
        <ViewportAnimations className="card hero">
          <div className="hero-main">
            <div className="hero-greet">{greeting}</div>
            <h1 className="hero-title">
              I&apos;m <NameRotator name={author.name} />
            </h1>
            <div className="hero-sub">{author.introduction}</div>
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
            <div className="quote-text">{quote}</div>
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
        {available.impressions && <VisitorImpressionsCard />}

        {/* Bento: previews of writing, likes, friends, experience, projects */}
        <HomeBento locale={locale} />

        {/* GitHub contribution graph */}
        {available.github && <GithubContributionCard />}
      </div>
    </section>
  );
}
