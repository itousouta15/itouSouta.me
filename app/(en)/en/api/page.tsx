import ApiView, { apiMetadata } from "../../../views/ApiView";

export const metadata = apiMetadata("en");

export default function EnglishApiPage() {
  return <ApiView locale="en" />;
}
