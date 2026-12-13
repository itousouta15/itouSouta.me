import { LikesView, likesMetadata } from "../../views/LikesViews";

export const revalidate = 3600;

export const metadata = likesMetadata("zh");

export default function LikesPage() {
  return <LikesView locale="zh" />;
}
