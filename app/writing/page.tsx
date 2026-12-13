import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PageHead from "../components/PageHead";
import WritingHub from "../components/writing/WritingHub";
import { getPostSummaries } from "../lib/posts";
import { pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "文章",
  description: "itouSouta 的技術文章、CTF 題解與生活紀錄。",
  path: "/writing",
});
export const revalidate = 3600;

export default function WritingPage() {
  const posts = getPostSummaries();
  return (
    <section>
      <PageHead
        kicker="WRITING"
        title="文章"
        desc="寫下學到的，也留住生活裡的片段。"
      />
      <div className="writing-feed">
        <a className="writing-feed-link" href="/writing/feed.xml">
          RSS ↗
        </a>
      </div>
      <Suspense
        fallback={
          <div className="writing-post-list">
            {posts.map((post) => (
              <Link
                className="writing-post-card writing-post-card--plain"
                href={post.path}
                prefetch={post.prefetch}
                key={post.slug}
              >
                <div className="writing-post-card-body">
                  <div className="writing-post-meta">
                    <time dateTime={post.dateISO}>{post.date}</time>
                    {post.pinned && <span>置頂</span>}
                    <span>{post.wordCount.toLocaleString("zh-TW")} 字</span>
                    <span>{post.readingMinutes} 分鐘</span>
                  </div>
                  <h2>{post.title}</h2>
                  <p>{post.description}</p>
                </div>
              </Link>
            ))}
          </div>
        }
      >
        <WritingHub posts={posts} />
      </Suspense>
    </section>
  );
}
