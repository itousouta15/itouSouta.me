import type { Metadata } from "next";
import NotFoundContent from "../components/chrome/NotFoundContent";

export const metadata: Metadata = {
  title: "404",
  description: "Where did this page fly off to? (´；ω；`)",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <NotFoundContent />;
}
