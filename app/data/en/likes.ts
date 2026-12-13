/** English copy for the sample favorites. Items are keyed by their Chinese title. */
export const LIKES_EN: Record<
  string,
  {
    label: string;
    items: Record<
      string,
      { title?: string; sub?: string; note?: string; tags?: string[] }
    >;
  }
> = {
  novel: {
    label: "Reading",
    items: {
      閱讀清單範例: {
        title: "Reading list example",
        sub: "Author name",
        note: "Write why you like this book here.",
        tags: ["Reading"],
      },
    },
  },
  anime: {
    label: "Watching",
    items: {
      影視收藏範例: {
        title: "Watching collection example",
        sub: "Creator name",
        note: "This is a sample card. Replace it with a work you want to share.",
      },
    },
  },
};
