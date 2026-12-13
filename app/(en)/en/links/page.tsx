import LinksView, { linksMetadata } from "../../../views/LinksView";

export const metadata = linksMetadata("en");

export default function EnglishLinksPage() {
  return <LinksView locale="en" />;
}
