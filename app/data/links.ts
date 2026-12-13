export interface LinkItem {
  name: string;
  handle: string;
  href: string;
  desc?: string;
  avatar?: string;
}

export const LINKS: LinkItem[] = [
  {
    name: "範例友站",
    handle: "example.com",
    href: "https://example.com",
    desc: "把這裡改成你想推薦的朋友或網站。",
    avatar: "/assets/template/avatar.svg",
  },
  {
    name: "Samhacker",
    handle: "samhacker.xyz",
    href: "https://samhacker.xyz",
    desc: "某不具名高中廢柴，在此群佬除我",
    avatar:
      "https://gravatar.com/avatar/f7598bd8d4aba38d7219341f81a162fc842376b3b556b1995cbb97271d9e2915",
  },
];
