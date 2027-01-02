import { getImageProps } from "next/image";
import { MUSIC_ARTISTS } from "../data/music";
import { getTopTracks, type TopTrack } from "./spotify";

export interface MusicTrack extends TopTrack {
  rank: number;
}

export interface MusicSnapshot {
  tracks: MusicTrack[];
}

export async function getMusicSnapshot(
  options?: Parameters<typeof getTopTracks>[0]
): Promise<MusicSnapshot> {
  const topTracks = await getTopTracks(options);
  return {
    tracks: (topTracks ?? []).map((track, index) => ({
      ...track,
      // Spotify 封面透過本站的 Next.js 圖片快取，三層卡片共用同一張。
      cover: track.cover.startsWith("https://i.scdn.co/image/")
        ? getImageProps({ src: track.cover, width: 192, height: 192, alt: "" })
            .props.src
        : track.cover,
      rank: index + 1,
    })),
  };
}

/** Spotify 沒有資料時，改用手動整理的代表曲目（影片連結與封面）。 */
export function getFallbackTracks(): MusicTrack[] {
  return MUSIC_ARTISTS.flatMap((artist) =>
    artist.songs.map((song) => ({
      id: (song.href && new URL(song.href).searchParams.get("v")) || song.title,
      title: song.title,
      artist: artist.name,
      cover: song.cover ?? artist.avatar ?? "",
      href: song.href ?? "",
    }))
  ).map((track, index) => ({ ...track, rank: index + 1 }));
}
