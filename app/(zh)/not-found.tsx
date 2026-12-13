import type { Metadata } from "next";
import NotFoundContent from "../components/chrome/NotFoundContent";

const description = "這個頁面不知道飛去哪裡了 (´；ω；`)";

export const metadata: Metadata = {
  title: "404",
  description,
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <NotFoundContent />;
}
