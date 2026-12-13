import type { Metadata } from "next";
import Link from "next/link";
import type { ExperienceItem } from "../data/experience";
import {
  RESUME_CREDENTIALS,
  RESUME_EXPERIENCE,
  RESUME_PROJECTS,
  RESUME_SKILLS,
  RESUME_SUMMARY,
} from "../data/resume";
import { projectPath } from "../lib/projectRoutes";
import { pageMetadata, SITE_URL } from "../lib/seo";
import { GITHUB_USERNAME } from "../siteConfig";
import PrintButton from "./PrintButton";
import "./resume.css";

export const metadata: Metadata = pageMetadata({
  title: "郭家睿的履歷",
  description:
    "郭家睿（itouSouta）的中文履歷：開發專案、競賽成績與學生資訊社群經歷。",
  path: "/resume",
});

type ResumeEntry = Pick<ExperienceItem, "title" | "period"> &
  Partial<
    Pick<ExperienceItem, "org" | "category" | "desc" | "resumeHighlights">
  >;

function ResumeEntries({ items }: { items: ResumeEntry[] }) {
  return (
    <ul className="resume-entries">
      {items.map(({ period, title, org, category, desc, resumeHighlights }) => {
        const isRole = category === "社群" || category === "教學與分享";
        const highlights = resumeHighlights ?? (desc ? [desc] : []);
        return (
          <li key={`${title}-${period}`}>
            <div className="resume-row">
              {isRole && org ? (
                <h3>
                  <strong>{org}</strong>{" "}
                  <span className="resume-detail">{title}</span>
                </h3>
              ) : (
                <div>
                  <strong>{title}</strong>
                  {org && <span className="resume-detail"> · {org}</span>}
                </div>
              )}
              <span className="resume-period">
                {period.replace("-", " – ")}
              </span>
            </div>
            {isRole && highlights.length > 0 && (
              <ul className="resume-bullets">
                {highlights.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function ResumePage() {
  return (
    <div className="resume-page">
      <nav className="resume-toolbar" aria-label="履歷操作">
        <Link href="/">← itouSouta.me</Link>
        <div className="resume-actions">
          <PrintButton />
          <a href="/resume-zh-TW.pdf" download>
            下載 PDF
          </a>
        </div>
      </nav>
      <article className="resume-sheet" aria-labelledby="resume-name">
        <header className="resume-identity">
          <div className="resume-name-block">
            <h1 id="resume-name">
              郭家睿 <span lang="en">Jia-Ruei Kuo</span>
            </h1>
            <p>itouSouta · 資訊安全・網路維運・社群經營</p>
          </div>
          <ul className="resume-contacts">
            <li>
              <a href="mailto:itousota15@gmail.com">itousota15@gmail.com</a>
            </li>
            <li>
              <a href={`https://github.com/${GITHUB_USERNAME}`}>
                github.com/{GITHUB_USERNAME}
              </a>
            </li>
            <li>
              <a href="https://scaict.org/">scaict.org</a>
            </li>
            <li>
              <a href={SITE_URL}>itousouta.me</a>
            </li>
          </ul>
        </header>

        <section className="resume-section" aria-labelledby="resume-profile">
          <h2 id="resume-profile">簡介</h2>
          <p>{RESUME_SUMMARY}</p>
        </section>

        <section className="resume-section" aria-labelledby="resume-skills">
          <h2 id="resume-skills">技能</h2>
          <dl className="resume-skills">
            {RESUME_SKILLS.map(({ label, text }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="resume-section" aria-labelledby="resume-education">
          <h2 id="resume-education">學歷</h2>
          <ResumeEntries
            items={RESUME_EXPERIENCE.filter((item) => item.category === "學歷")}
          />
        </section>

        <section className="resume-section" aria-labelledby="resume-experience">
          <h2 id="resume-experience">經歷</h2>
          <ResumeEntries
            items={RESUME_EXPERIENCE.filter(
              (item) =>
                item.category === "社群" || item.category === "教學與分享"
            )}
          />
        </section>

        <section className="resume-section" aria-labelledby="resume-awards">
          <h2 id="resume-awards">競賽、獎項與證照</h2>
          <ResumeEntries
            items={[
              ...RESUME_EXPERIENCE.filter((item) => item.category === "比賽"),
              ...RESUME_CREDENTIALS,
            ]}
          />
        </section>

        <section className="resume-section" aria-labelledby="resume-projects">
          <h2 id="resume-projects">專案</h2>
          <ul className="resume-entries">
            {RESUME_PROJECTS.map(({ project, summary }) => (
              <li className="resume-project" key={project.slug}>
                <strong>
                  <Link href={projectPath(project)}>{project.title}</Link>
                </strong>{" "}
                <span className="resume-detail">{summary}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
