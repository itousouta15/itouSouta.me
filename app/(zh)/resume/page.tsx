import { pageMetadata } from "../../lib/seo";
import ResumeDocument from "../../views/resume/ResumeDocument";
import { resumeLinks } from "../../views/resume/resumeLanguage";

export const metadata = {
  ...pageMetadata({
    title: "郭家睿的履歷",
    description:
      "郭家睿（itouSouta）的中文履歷：開發專案、競賽成績與學生資訊社群經歷。",
    path: resumeLinks["zh-TW"],
  }),
  alternates: { canonical: resumeLinks["zh-TW"], languages: resumeLinks },
};

export default function ResumePage() {
  return <ResumeDocument language="zh-TW" />;
}
