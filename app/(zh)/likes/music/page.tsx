import { MusicView, musicMetadata } from "../../../views/LikesViews";

export const revalidate = 3600;

export const metadata = musicMetadata("zh");

export default function MusicPage() {
  return <MusicView locale="zh" />;
}
