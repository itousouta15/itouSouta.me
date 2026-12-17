import { pageMetadata } from "../../lib/seo";
import ResumeDocument from "../../views/resume/ResumeDocument";
import { resumeLinks } from "../../views/resume/resumeLanguage";

export const metadata = {
  ...pageMetadata({
    title: "履歷",
    description:
      "itouSouta 的履歷",
    path: resumeLinks["zh-TW"],
  }),
  alternates: { canonical: resumeLinks["zh-TW"], languages: resumeLinks },
};

export default function ResumePage() {
  return <ResumeDocument language="zh-TW" />;
}
