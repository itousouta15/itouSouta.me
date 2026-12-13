import { LIKE_CATEGORIES } from "../../../../data";
import {
  LikeCategoryView,
  likeCategoryMetadata,
} from "../../../../views/LikesViews";

export function generateStaticParams() {
  return LIKE_CATEGORIES.map((cat) => ({ category: cat.key }));
}

export function generateMetadata({ params }: { params: { category: string } }) {
  return likeCategoryMetadata(params.category, "en");
}

export default function EnglishLikeCategoryPage({
  params,
}: {
  params: { category: string };
}) {
  return <LikeCategoryView category={params.category} locale="en" />;
}
