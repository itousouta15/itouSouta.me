import Link from "next/link";
import { localizePath, type Locale } from "../lib/i18n";
import { ROLES, TILE_COLS } from "../data";
import TileIcon from "../components/TileIcon";
import { TILE_ICON_META } from "../components/tileIconMeta";
import GithubGlyph from "../components/GithubGlyph";
import GithubContributionCard from "../components/home/GithubContributionCard";
import {
  LanyardProvider,
  ProfileStatus,
  ProfileStatusDot,
} from "../components/status/LanyardCards";
import AvatarEasterEgg from "../components/easter-eggs/AvatarEasterEgg";
import HeroFace from "../components/home/HeroFace";
import HomeQuoteFont from "../components/home/HomeQuoteFont";
import BadgeShape from "../components/home/BadgeShape";
import NameRotator from "../components/home/NameRotator";
import DecorativeImage from "../components/DecorativeImage";
import ViewportAnimations from "../components/home/ViewportAnimations";
import VisitorImpressionsCard from "../components/home/VisitorImpressionsCard";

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
    writing: "文章",
    writingGhost: "文",
    likes: ["喜歡", "的東西"],
    links: "友鏈",
    linksGhost: "友",
    experience: "經歷",
    experienceGhost: "歷",
    projects: "一些專案們",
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
    writing: "Writing",
    writingGhost: "文",
    likes: ["Things", "I like"],
    links: "Links",
    linksGhost: "友",
    experience: "Experience",
    experienceGhost: "歷",
    projects: "Projects",
  },
} as const;

export default function HomeView({ locale }: { locale: Locale }) {
  return (
    <LanyardProvider>
      <HomeQuoteFont />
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
            <div className="handle">itou.souta15 · 人間になりたい</div>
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

        {/* Bento: nav cards */}
        <div className="bento">
          <Link
            className="bento-thoughts nav-card"
            href={to("/writing")}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div>
              <div className="card-kicker">WRITING</div>
              <div className="nav-card-title">{t.writing}</div>
            </div>
            <span className="nav-card-ghost" aria-hidden>
              {t.writingGhost}
            </span>
            <span className="nav-card-arrow">↗</span>
          </Link>

          <Link
            className="bento-likes card-likes"
            href={to("/likes")}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <DecorativeImage
              className="card-likes-img"
              src="/assets/likes/art-miku.webp"
              loading="eager"
              fetchPriority="high"
            />
            <div className="card-body">
              <div className="card-title-lg">
                {t.likes[0]}
                <br />
                {t.likes[1]}
              </div>
            </div>
            <span className="corner-notch" aria-hidden="true">
              <span className="card-arrow-lg">↗</span>
            </span>
          </Link>

          <Link
            className="bento-friends nav-card"
            href={to("/links")}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div>
              <div className="card-kicker">LINKS</div>
              <div className="nav-card-title">{t.links}</div>
            </div>
            <span className="nav-card-ghost" aria-hidden>
              {t.linksGhost}
            </span>
            <span className="nav-card-arrow">↗</span>
          </Link>

          <Link
            className="bento-experience nav-card"
            href={to("/experience")}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div>
              <div className="card-kicker">JOURNEY</div>
              <div className="nav-card-title">{t.experience}</div>
            </div>
            <span className="nav-card-ghost" aria-hidden>
              {t.experienceGhost}
            </span>
            <span className="nav-card-arrow">↗</span>
          </Link>

          <Link
            className="bento-projects card-projects"
            href={to("/projects")}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <GithubGlyph className="card-projects-glyph" fill="var(--tx)" />
            <div className="card-body-sm">
              <div className="card-kicker">PROJECTS</div>
              <div className="card-title-md">{t.projects}</div>
            </div>
            <span className="card-arrow-sm">↗</span>
          </Link>
        </div>

        {/* GitHub contribution graph */}
        <GithubContributionCard />
      </div>
    </section>
  );
}
