import { MusicView, musicMetadata } from "../../../../views/LikesViews";

export const revalidate = 3600;

export const metadata = musicMetadata("en");

export default function EnglishMusicPage() {
  return <MusicView locale="en" />;
}
