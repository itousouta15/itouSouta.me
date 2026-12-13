import LinksView, { linksMetadata } from "../../views/LinksView";

export const metadata = linksMetadata("zh");

export default function LinksPage() {
  return <LinksView locale="zh" />;
}
