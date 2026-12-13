import { WritingView, writingMetadata } from "../../views/WritingViews";

export const metadata = writingMetadata("zh");
export const revalidate = 3600;

export default function WritingPage() {
  return <WritingView locale="zh" />;
}
