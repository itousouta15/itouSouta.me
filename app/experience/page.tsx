import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "../components/PageHead";
import ExperienceList from "../components/experience/ExperienceList";
import { pageMetadata } from "../lib/seo";

const description =
  "itouSouta（伊藤蒼太 / 郭家睿）的學歷、競賽成績、教學分享和社群經歷。";

export const metadata: Metadata = pageMetadata({
  title: "經歷",
  description,
  path: "/experience",
});

export default function ExperiencePage() {
  return (
    <section>
      <PageHead
        title="經歷"
        action={
          <Link className="btn-ghost" href="/resume">
            查看履歷 ↗
          </Link>
        }
      />
      <ExperienceList />
    </section>
  );
}
