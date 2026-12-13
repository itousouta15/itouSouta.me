import { WritingView, writingMetadata } from "../../../views/WritingViews";

export const metadata = writingMetadata("en");
export const revalidate = 3600;

export default function EnglishWritingPage() {
  return <WritingView locale="en" />;
}
