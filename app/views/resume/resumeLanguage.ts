export const resumeLinks = { "zh-TW": "/resume", en: "/resume/en" } as const;
export type ResumeLanguage = keyof typeof resumeLinks;
