import { notFound } from "next/navigation";

/* See app/(zh)/[...slug]/page.tsx: unknown URLs get this language's 404 page. */
export default function UnknownEnglishPage() {
  notFound();
}
