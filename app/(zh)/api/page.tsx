import ApiView, { apiMetadata } from "../../views/ApiView";

export const metadata = apiMetadata("zh");

export default function ApiPage() {
  return <ApiView locale="zh" />;
}
