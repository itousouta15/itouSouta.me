import type { Metadata } from "next";
import RootDocument from "../RootDocument";
import {
  SITE_URL,
  SITE_TITLE,
  SITE_DESCRIPTION_EN,
  SHARE_IMAGE,
} from "../lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_TITLE}`,
  },
  description: SITE_DESCRIPTION_EN,
  keywords: [
    "itouSouta",
    "itousouta15",
    "Jia-Ruei Kuo",
    "VOCALOID",
    "SCAICT",
    "Dali Senior High School",
    "personal website",
  ],
  authors: [{ name: "Jia-Ruei Kuo / itouSouta", url: SITE_URL }],
  creator: "Jia-Ruei Kuo / itouSouta",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/en`,
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION_EN,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION_EN,
    images: [SHARE_IMAGE],
  },
};

export default function EnglishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
