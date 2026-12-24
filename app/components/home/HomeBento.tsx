import Link from "next/link";
import DecorativeImage from "../DecorativeImage";
import BentoFriends from "./BentoFriends";
import BlogPreviewImage from "../writing/BlogPreviewImage";
import { projectCoverThumb } from "../../lib/imageThumb";
import { localizePath, type Locale } from "../../lib/i18n";
import { linksFor, projectsFor } from "../../lib/localizedData";
import { getPostSummaries } from "../../lib/posts";
import { projectPath } from "../../lib/projectRoutes";

const TEXT = {
  zh: {
    writing: "最新文章",
    links: "朋友們",
    projects: "一些專案們",
    likes: ["喜歡", "的東西"],
    all: "全部",
  },
  en: {
    writing: "Latest writing",
    links: "Friends",
    projects: "Projects",
    likes: ["Things", "I like"],
    all: "All",
  },
} as const;

/* Two friends plus an "all" tile fill the three columns. */
const FRIEND_COUNT = 2;
const PROJECT_COUNT = 3;

function PanelHead({
  title,
  href,
  meta,
  all,
}: {
  title: string;
  href: string;
  meta?: string;
  all: string;
}) {
  return (
    <div className="bento-panel-head">
      <h2 className="bento-panel-title">{title}</h2>
      <div className="bento-panel-actions">
        {meta && <span className="bento-panel-meta">{meta}</span>}
        <Link className="chip-btn" href={href}>
          {all}
          <span
            className="chip-btn-arrow chip-btn-arrow--turn"
            aria-hidden="true"
          >
            →
          </span>
        </Link>
      </div>
    </div>
  );
}

/**
 * 首頁 bento：每張卡直接顯示該頁的內容（最新一篇文章、朋友、專案），
 * 卡片標題列連到完整頁面，卡片裡的每一項各自連到自己的頁面。
 */
export default function HomeBento({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const to = (path: string) => localizePath(path, locale);

  const now = Date.now();
  const latest = getPostSummaries(locale)
    .filter((post) => post.timestamp <= now)
    .sort((a, b) => b.timestamp - a.timestamp)[0];

  const friends = linksFor(locale);

  const projects = projectsFor(locale).slice(0, PROJECT_COUNT);

  return (
    <div className="bento">
      <section className="bento-panel bento-writing">
        <PanelHead title={t.writing} href={to("/writing")} all={t.all} />
        {latest && (
          // 封面沿用文章列表的 .writing-post-cover-frame：PageTransition 認這個
          // class，點下去會跑「封面飛進文章」的轉場。
          <Link
            className="bento-post"
            href={latest.path}
            prefetch={latest.prefetch}
          >
            {latest.cover && (
              <div className="writing-post-cover-frame bento-post-cover">
                <BlogPreviewImage
                  className="writing-post-cover"
                  src={latest.cover}
                  alt=""
                  width={latest.coverWidth}
                  height={latest.coverHeight}
                  loading="lazy"
                />
              </div>
            )}
            <time dateTime={latest.dateISO}>{latest.date}</time>
            <span className="bento-post-title">{latest.title}</span>
            {latest.description && (
              <span className="bento-post-desc">{latest.description}</span>
            )}
          </Link>
        )}
      </section>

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

      <BentoFriends
        friends={friends}
        count={FRIEND_COUNT}
        allHref={to("/links")}
        allLabel={t.all}
        label={t.links}
      />

      <section className="bento-panel bento-projects">
        <PanelHead title={t.projects} href={to("/projects")} all={t.all} />
        <ul className="bento-project-row">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link href={to(projectPath(project))}>
                <span className="bento-project-cover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={projectCoverThumb(project.cover)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="bento-project-title">{project.title}</span>
                <span className="bento-project-desc">{project.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
