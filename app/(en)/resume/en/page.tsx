import { pageMetadata } from "../../../lib/seo";
import ResumeDocument from "../../../views/resume/ResumeDocument";
import { resumeLinks } from "../../../views/resume/resumeLanguage";

export const metadata = {
  ...pageMetadata({
    title: "Jia-Ruei Kuo's Résumé",
    description:
      "Jia-Ruei Kuo (itouSouta): software projects, cybersecurity competitions, and student tech community experience.",
    path: resumeLinks.en,
  }),
  alternates: { canonical: resumeLinks.en, languages: resumeLinks },
};

export default function EnglishResumePage() {
  return <ResumeDocument language="en" />;
}
