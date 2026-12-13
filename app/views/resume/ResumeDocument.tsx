import Link from "next/link";
import type { ExperienceItem } from "../../data/experience";
import {
  RESUME_CREDENTIALS,
  RESUME_EXPERIENCE,
  RESUME_PROJECTS,
  RESUME_SKILLS,
  RESUME_SUMMARY,
  RESUME_SUMMARY_EN,
} from "../../data/resume";
import { projectPath } from "../../lib/projectRoutes";
import { SITE_URL } from "../../lib/seo";
import { GITHUB_USERNAME } from "../../siteConfig";
import ResumePreview from "./ResumePreview";
import type { ResumeLanguage } from "./resumeLanguage";
import "./resume.css";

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

export default function ResumeDocument({
  language,
}: {
  language: ResumeLanguage;
}) {
  const english = language === "en";
  const experience = RESUME_EXPERIENCE.map((item) =>
    english && item.resumeEnglish
      ? {
          ...item,
          title: item.resumeEnglish.title,
          org: item.resumeEnglish.org,
          desc: undefined,
          resumeHighlights: item.resumeEnglish.highlights,
          period: item.period.replace("現在", "Present"),
        }
      : item
  );

  return (
    <ResumePreview language={language}>
      <header className="resume-identity">
        <div className="resume-name-block">
          <h1 id="resume-name">
            {english ? "Jia-Ruei Kuo" : "郭家睿"}{" "}
            <span lang={english ? "zh-Hant" : "en"}>
              {english ? "郭家睿" : "Jia-Ruei Kuo"}
            </span>
          </h1>
          <p>
            {english
              ? "itouSouta · Cybersecurity · Network Operations · Community"
              : "itouSouta · 資訊安全・網路維運・社群經營"}
          </p>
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
        <h2 id="resume-profile">{english ? "Profile" : "簡介"}</h2>
        <p>{english ? RESUME_SUMMARY_EN : RESUME_SUMMARY}</p>
      </section>

      <section className="resume-section" aria-labelledby="resume-skills">
        <h2 id="resume-skills">{english ? "Skills" : "技能"}</h2>
        <dl className="resume-skills">
          {RESUME_SKILLS.map(({ label, text, english: translation }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{english ? translation : text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="resume-section" aria-labelledby="resume-education">
        <h2 id="resume-education">{english ? "Education" : "學歷"}</h2>
        <ResumeEntries
          items={experience.filter((item) => item.category === "學歷")}
        />
      </section>

      <section className="resume-section" aria-labelledby="resume-experience">
        <h2 id="resume-experience">{english ? "Experience" : "經歷"}</h2>
        <ResumeEntries
          items={experience.filter(
            (item) => item.category === "社群" || item.category === "教學與分享"
          )}
        />
      </section>

      <section className="resume-section" aria-labelledby="resume-awards">
        <h2 id="resume-awards">
          {english ? "Competitions, Awards & Credentials" : "競賽、獎項與證照"}
        </h2>
        <ResumeEntries
          items={[
            ...experience.filter((item) => item.category === "比賽"),
            ...RESUME_CREDENTIALS.map(
              ({ title, english: translation, period }) => ({
                title: english ? translation : title,
                period,
              })
            ),
          ]}
        />
      </section>

      <section className="resume-section" aria-labelledby="resume-projects">
        <h2 id="resume-projects">{english ? "Projects" : "專案"}</h2>
        <ul className="resume-entries">
          {RESUME_PROJECTS.map(
            ({ project, summary, englishTitle, english: translation }) => (
              <li className="resume-project" key={project.slug}>
                <strong>
                  <Link href={projectPath(project)}>
                    {english ? (englishTitle ?? project.title) : project.title}
                  </Link>
                </strong>{" "}
                <span className="resume-detail">
                  {english ? translation : summary}
                </span>
              </li>
            )
          )}
        </ul>
      </section>
    </ResumePreview>
  );
}
