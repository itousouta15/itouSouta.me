import { getAllPosts } from "../../../lib/posts";
import { PostView, postMetadata } from "../../../views/WritingViews";

export function generateStaticParams() {
  return getAllPosts(true).map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  return postMetadata(params.slug, "zh");
}

export default function PostPage({ params }: { params: { slug: string } }) {
  return <PostView slug={params.slug} locale="zh" />;
}
