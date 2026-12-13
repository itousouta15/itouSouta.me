/** English copy for links, keyed by href. */
export const LINKS_EN: Record<string, { desc: string }> = {
  "https://example.com": {
    desc: "Replace this with a friend or site you recommend.",
  },
  "https://samhacker.xyz": {
    desc: "A nameless high school slacker among a crowd of experts",
  },
};

/** English copy for experience entries, keyed by `title|org`. */
export const EXPERIENCE_EN: Record<
  string,
  { title: string; org?: string; desc?: string }
> = {
  "自己的工作或學習經歷|職稱或身分": {
    title: "Your own work or learning experience",
    org: "Job title or role",
    desc: "Write about what you did during this period.",
  },
  "值得紀念的里程碑|": {
    title: "A milestone worth remembering",
    desc: "Record your achievement in a sentence or two.",
  },
};

/** English section titles, keyed by the Chinese title. */
export const EXPERIENCE_SECTIONS_EN: Record<string, string> = {
  經歷: "Experience",
  里程碑: "Milestones",
};
