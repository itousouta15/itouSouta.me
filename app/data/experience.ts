export const EXPERIENCE_SECTIONS = [
  { id: "experience", title: "經歷" },
  { id: "milestones", title: "里程碑" },
] as const;

export interface ExperienceItem {
  period: string;
  title: string;
  org?: string;
  desc?: string;
  category: (typeof EXPERIENCE_SECTIONS)[number]["title"];
  /** 釘選在該區塊最前面。 */
  pinned?: true;
  longDesc?: string;
  href?: string;
  image?: string;
  images?: string[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: "2022-現在",
    title: "自己的工作或學習經歷",
    org: "職稱或身分",
    desc: "寫下這段時間做過的事。",
    category: "經歷",
  },
  {
    period: "2021",
    title: "值得紀念的里程碑",
    desc: "用一兩句話記錄你的成果。",
    category: "里程碑",
  },
];
