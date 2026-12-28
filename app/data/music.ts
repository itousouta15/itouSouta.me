/* 常聽的歌手與代表曲目。「最近常聽」的即時資料來自 Spotify Web API（見
   app/lib/spotify.ts）；這份清單是沒有 Spotify credentials 時 /about 的
   fallback，並保留原本手動整理的曲目（影片封面與連結）。 */
export interface MusicSong {
  title: string;
  cover?: string;
  href?: string;
}

export interface MusicArtist {
  name: string;
  avatar?: string;
  songs: MusicSong[];
}

export const MUSIC_ARTISTS: MusicArtist[] = [
  {
    name: "Ayase",
    avatar: "/assets/likes/92b758e45edfc708.webp",
    songs: [
      {
        title: "フィクションブルー",
        cover: "/assets/likes/af9678941794a37d.webp",
        href: "https://www.youtube.com/watch?v=tqR74vsc6Mc",
      },
      {
        title: "泣いてない",
        cover: "/assets/likes/cd99b0455a79e3ba.webp",
        href: "https://www.youtube.com/watch?v=_lmwvFgV_04",
      },
      {
        title: "夜撫でるメノウ",
        cover: "/assets/likes/0244255a8b369c0d.webp",
        href: "https://www.youtube.com/watch?v=2sHKKjeKfVM",
      },
      {
        title: "飽和",
        cover: "/assets/likes/60ec26ef2e1eb59e.webp",
        href: "https://www.youtube.com/watch?v=bP3OQzw_fvE",
      },
      {
        title: "シネマ",
        cover: "/assets/likes/c1f7de171104d175.webp",
        href: "https://www.youtube.com/watch?v=8dywenCWPI0",
      },
    ],
  },
  {
    name: "YOASOBI",
    avatar: "/assets/likes/20cee5b626003b80.webp",
    songs: [
      {
        title: "たぶん",
        cover: "/assets/likes/529330bba9e7d7a3.webp",
        href: "https://www.youtube.com/watch?v=8iuLXODzL04",
      },
      {
        title: "あの夢をなぞって",
        cover: "/assets/likes/3b90033364803c16.webp",
        href: "https://www.youtube.com/watch?v=sAuEeM_6zpk",
      },
      {
        title: "夜に駆ける",
        cover: "/assets/likes/627f62f6addeac8c.webp",
        href: "https://www.youtube.com/watch?v=x8VYWazR5mE",
      },
      {
        title: "勇者",
        cover: "/assets/likes/fa9a1abd2fac4fd6.webp",
        href: "https://www.youtube.com/watch?v=OIBODIPC_8Y",
      },
      {
        title: "祝福",
        cover: "/assets/likes/0c9b23711c2925ff.webp",
        href: "https://www.youtube.com/watch?v=3eytpBOkOFA",
      },
    ],
  },
  {
    name: "りりあ。",
    avatar: "/assets/likes/3f4492250158e4a4.webp",
    songs: [
      {
        title: "私じゃなかったんだね",
        cover: "/assets/likes/966288c3ba2ebba6.webp",
        href: "https://www.youtube.com/watch?v=sMSBAQ0tnBY",
      },
      {
        title: "貴方の側に",
        cover: "/assets/likes/e26fafc8369d7765.webp",
        href: "https://www.youtube.com/watch?v=QCbPn0jpju8",
      },
      {
        title: "失恋ソング沢山聴いて 泣いてばかりの私はもう。",
        cover: "/assets/likes/779a927899726ff6.webp",
        href: "https://www.youtube.com/watch?v=z9ocQhHVgLQ",
      },
      {
        title: "最後のバイバイ",
        cover: "/assets/likes/0fed09f6bb51d413.webp",
        href: "https://www.youtube.com/watch?v=dkqt-QZV1R8",
      },
      {
        title: "君の隣で",
        cover: "/assets/likes/4ebfee7020652c18.webp",
        href: "https://www.youtube.com/watch?v=c3TzuUeFnVk",
      },
    ],
  },
  {
    name: "椎名林檎",
    avatar: "/assets/likes/888c8cda99bff9ba.webp",
    songs: [
      {
        title: "丸ノ内サディスティック",
        cover: "/assets/likes/efa4cd93c3434589.webp",
        href: "https://www.youtube.com/watch?v=Ej1fyNdnuFI",
      },
      {
        title: "１７",
        cover: "/assets/likes/30e93744e7a1695e.webp",
      },
    ],
  },
  {
    name: "supercell / ryo",
    avatar: "/assets/likes/019aacc6d010a71a.webp",
    songs: [
      {
        title: "君の知らない物語",
        cover: "/assets/likes/395f2d394d025f39.webp",
        href: "https://www.youtube.com/watch?v=jpV5jeFlt_E",
      },
      {
        title: "メルト",
        cover: "/assets/likes/cc2fc824e1b17e0c.webp",
      },
      {
        title: "マイディアレスト",
        cover: "/assets/likes/c889f13ec56f807f.webp",
        href: "https://www.youtube.com/watch?v=a6nmtJAC4NM",
      },
    ],
  },
  {
    name: "藤井風",
    avatar: "/assets/likes/85517e3ee9dce7d4.webp",
    songs: [
      {
        title: "きらり",
        cover: "/assets/likes/b720e803dcb2b700.webp",
        href: "https://www.youtube.com/watch?v=TcLLpZBWsck",
      },
      {
        title: "死ぬのがいいわ",
        cover: "/assets/likes/2fdd7d0707960ac9.webp",
        href: "https://www.youtube.com/watch?v=dawrQnvwMTY",
      },
      {
        title: "まつり",
        cover: "/assets/likes/a9af5f69d68ebc92.webp",
        href: "https://www.youtube.com/watch?v=NwOvu-j_WjY",
      },
      {
        title: "満ちてゆく",
        cover: "/assets/likes/4568436e8a57ece4.webp",
        href: "https://www.youtube.com/watch?v=ptiK8U4WlSc",
      },
      {
        title: "ガーデン",
        cover: "/assets/likes/0c947cdae170eafa.webp",
      },
    ],
  },
  {
    name: "ヨルシカ",
    avatar: "/assets/likes/85de6b3e9e19e0e5.webp",
    songs: [
      {
        title: "あぶく",
        cover: "/assets/likes/5c4b055d44bd73ac.webp",
        href: "https://www.youtube.com/watch?v=OHAjc-ayhus",
      },
      {
        title: "千鳥",
        cover: "/assets/likes/df04a0eaa3f1d805.webp",
        href: "https://www.youtube.com/watch?v=t75qlQPXJGw",
      },
      {
        title: "左右盲",
        cover: "/assets/likes/ab8dc85bab725ac2.webp",
        href: "https://www.youtube.com/watch?v=1IlTeOMCNJU",
      },
      {
        title: "チノカテ",
        cover: "/assets/likes/8882ba83bd83ca3d.webp",
        href: "https://www.youtube.com/watch?v=Fq55MMfHoJg",
      },
      {
        title: "春泥棒",
        cover: "/assets/likes/970689164b294568.webp",
        href: "https://www.youtube.com/watch?v=Sw1Flgub9s8",
      },
    ],
  },
];
