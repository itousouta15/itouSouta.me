import { LikesView, likesMetadata } from "../../../views/LikesViews";

export const revalidate = 3600;

export const metadata = likesMetadata("en");

export default function EnglishLikesPage() {
  return <LikesView locale="en" />;
}
