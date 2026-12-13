import { EXPERIENCE } from "./experience";
import { PROJECTS } from "./projects";

export const RESUME_SUMMARY =
  "就讀臺中市立大里高中，擔任資訊校隊隊長，長期投入軟體開發與資訊安全領域，平時致力於網站及工具開發，並積極參與程式設計與資安競賽。曾任第五屆中部高中電資社團聯合會議（SCAICT）會長及資訊組組長，負責跨校協調與技術交流，並與中部高中電資社團共同規劃及舉辦課程、營隊等活動，推動資訊教育與社群交流。";

export const RESUME_SKILLS = [
  {
    label: "Security",
    text: "滲透測試、紅隊演練、Web 安全、數位鑑識、封包分析",
  },
  { label: "Network", text: "網路維運、Linux 系統管理" },
  { label: "Engineering", text: "Python、TypeScript、前後端開發、Discord Bot" },
  { label: "Community", text: "社群經營、課程規劃、營隊與年會籌辦" },
];

export const RESUME_EXPERIENCE = EXPERIENCE.filter((item) => item.resume).sort(
  (a, b) =>
    Number(Boolean(b.resumePinned)) - Number(Boolean(a.resumePinned)) ||
    Number.parseInt(b.period, 10) - Number.parseInt(a.period, 10)
);

export const RESUME_CREDENTIALS = [
  { title: "iPAS 資訊安全工程師 初級", period: "2025" },
  { title: "APCS 程式設計觀念 4 級、實作 2 級", period: "2025" },
];

const projectSummaries = [
  {
    slug: "itouoj",
    summary:
      "用 Next.js 和 TypeScript 開發可自行架設的線上評測平台，整合程式實作、識讀題、課程與競賽。提交由佇列送入 Linux 沙箱評測，也支援斷網比賽後補傳。",
  },
  {
    slug: "townpass-care-assistant",
    summary:
      "與團隊以 Vue 3 和 Flutter 製作城市通無障礙助手，讓使用者以語音或文字查找附近設施和市政服務。獲 2026 城市通微服務大黑客松佳作。",
  },
  {
    slug: "tesiis",
    summary:
      "共同維護全臺避難收容處所地圖，以 Flutter Web 和 Dart 開發。支援離線行政區資料包、災害公告查詢，以及可列印的家庭避難卡。",
  },
  {
    slug: "itoumd",
    summary:
      "以 Flutter 開發 Markdown 閱讀與編輯 App，整合 HackMD 和 GitHub，支援離線閱讀。雲端文件版本有衝突時，可先三方合併再逐項確認。",
  },
  {
    slug: "scaict-uwu",
    summary:
      "參與開發中電會的 Python Discord 機器人，透過 Flask 商店和 MySQL 串接每日點數、社群小遊戲和商品兌換。",
  },
];

export const RESUME_PROJECTS = projectSummaries.flatMap(({ slug, summary }) => {
  const project = PROJECTS.find((item) => item.slug === slug);
  return project ? [{ project, summary }] : [];
});
