export interface MusicSong {
  title: string;
  cover?: string;
  href?: string;
}

export interface MusicArtist {
  name: string;
  avatar?: string;
  /** 沒有 Spotify 資料時，/likes/music 會改顯示這份手動整理的曲目。 */
  songs: MusicSong[];
}

/** Used as an offline preview when the enabled Spotify service is unavailable. */
export const MUSIC_ARTISTS: MusicArtist[] = [
  { name: "喜歡的音樂人", avatar: "/assets/template/avatar.svg", songs: [] },
];
