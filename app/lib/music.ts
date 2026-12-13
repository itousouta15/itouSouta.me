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
