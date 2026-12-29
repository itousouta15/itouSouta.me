export interface PostHeading {
  id: string;
  text: string;
  depth: number;
}

export interface PostSummary {
  slug: string;
  title: string;
  path: string;
  /** English view of an article that has no English translation yet. */
  untranslated?: boolean;
  date: string;
  dateISO: string;
  timestamp: number;
  updated?: string;
  categories: string[];
  tags: string[];
  description: string;
  /** description 是 frontmatter／翻譯檔明確寫的，不是從內文第一段自動抓的。
   *  自動抓的只給 SEO 與列表用，文章頁標題區不顯示，避免跟內文第一段重複。 */
  explicitDescription: boolean;
  cover: string;
  coverSrcSet?: string;
  coverWidth?: number;
  coverHeight?: number;
  pinned: boolean;
  unlisted: boolean;
  wordCount: number;
  readingMinutes: number;
  searchText: string;
  prefetch?: boolean;
  translations: Partial<Record<"en" | "ja", string>>;
  legacyPath?: string;
}

export interface BlogPost extends PostSummary {
  content: string;
  headings: PostHeading[];
  originalCover: string;
  deferredHighlight: boolean;
}
