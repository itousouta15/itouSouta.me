import { EXPERIENCE } from "./experience";
import { PROJECTS } from "./projects";

export const RESUME_SUMMARY =
  "長期投入軟體開發與資訊安全領域，平時致力於網站及工具開發，並積極參與程式設計與資安競賽。曾任第五屆中部高中電資社團聯合會議（SCAICT）會長及資訊組組長，負責跨校協調與技術交流，並與中部高中電資社團共同規劃及舉辦課程、營隊等活動，推動資訊教育與社群交流。";

export const RESUME_SUMMARY_EN =
  "Computing team captain at Taichung Municipal Dali Senior High School. I build web tools, compete in programming and cybersecurity, and organize student tech events through SCAICT.";

export const RESUME_SKILLS = [
  {
    label: "Security",
    text: "滲透測試、紅隊演練、Web 安全、數位鑑識、封包分析",
    english:
      "Penetration testing, red teaming, web security, digital forensics, packet analysis",
  },
  {
    label: "Network",
    text: "網路維運、Linux 系統管理",
    english: "Network operations, Linux administration",
  },
  {
    label: "Engineering",
    text: "Python、TypeScript、前後端開發、Discord Bot",
    english: "Python, TypeScript, full-stack development, Discord bots",
  },
  {
    label: "Design",
    text: "平面設計、活動主視覺、網頁視覺設計、UI/UX 設計",
    english:
      "Graphic design, event key visuals, web visual design, UI/UX design",
  },
  {
    label: "Community",
    text: "社群經營、課程規劃、營隊與年會籌辦",
    english: "Community management, curriculum planning, event organizing",
  },
];

export const RESUME_EXPERIENCE = EXPERIENCE.filter((item) => item.resume).sort(
  (a, b) =>
    Number(Boolean(b.resumePinned)) - Number(Boolean(a.resumePinned)) ||
    Number.parseInt(b.period, 10) - Number.parseInt(a.period, 10)
);

export const RESUME_CREDENTIALS = [
  {
    title: "iPAS 資訊安全工程師 初級",
    english: "iPAS Information Security Engineer (Entry Level)",
    period: "2025",
  },
  {
    title: "APCS 程式設計觀念 4 級、實作 2 級",
    english: "APCS: Programming Concepts (Level 4), Implementation (Level 2)",
    period: "2025",
  },
];

const projectSummaries = [
  {
    slug: "yetanotherbusapp",
    summary:
      "以 Flutter 和 Dart 開發開源跨平台公車查詢 App，串接 TDX 交通資料，提供路線與站牌搜尋、公車即時位置及到站預估，並支援 Web、手機與桌面。",
    english:
      "Built an open-source, cross-platform bus tracking app with Flutter and Dart, using TDX data for route and stop search, live vehicle locations, and arrival estimates.",
  },
  {
    slug: "itouoj",
    summary:
      "用 Next.js 和 TypeScript 開發可自行架設的線上評測平台，整合程式實作、識讀題、課程與競賽。提交由佇列送入 Linux 沙箱評測，也支援斷網比賽後補傳。",
    english:
      "Built a self-hosted online judge with Next.js and TypeScript, Linux sandboxing, and offline contest submissions.",
  },
  {
    slug: "townpass-care-assistant",
    summary:
      "與團隊以 Vue 3 和 Flutter 製作城市通無障礙助手，讓使用者以語音或文字查找附近設施和市政服務。獲 2026 城市通微服務大黑客松佳作。",
    englishTitle: "TownPass Care Assistant",
    english:
      "Co-built a voice and text assistant for city services and accessible facilities. Honorable Mention, 2026 TownPass Hackathon.",
  },
  {
    slug: "tesiis",
    summary:
      "共同維護全臺避難收容處所地圖，以 Flutter Web 和 Dart 開發。支援離線行政區資料包、災害公告查詢，以及可列印的家庭避難卡。",
    englishTitle: "TESIIS: Taiwan Evacuation Shelter Map",
    english:
      "Co-maintain a Flutter Web shelter map with offline data, disaster alerts, and printable evacuation cards.",
  },
  {
    slug: "itoumd",
    summary:
      "以 Flutter 開發 Markdown 閱讀與編輯 App，整合 HackMD 和 GitHub，支援離線閱讀。雲端文件版本有衝突時，可先三方合併再逐項確認。",
    english:
      "Built a Flutter Markdown editor with HackMD and GitHub sync, offline reading, and three-way merges.",
  },
  {
    slug: "scaict-uwu",
    summary:
      "參與開發中電會的 Python Discord 機器人，透過 Flask 商店和 MySQL 串接每日點數、社群小遊戲和商品兌換。",
    english:
      "Contributed to a Python Discord bot with daily rewards, mini-games, and a Flask/MySQL rewards store.",
  },
  {
    slug: "scaict-uwu",
    summary:
      "參與開發中電會的 Python Discord 機器人，透過 Flask 商店和 MySQL 串接每日點數、社群小遊戲和商品兌換。",
    english:
      "Contributed to a Python Discord bot with daily rewards, mini-games, and a Flask/MySQL rewards store.",
  },
];

export const RESUME_PROJECTS = projectSummaries.flatMap(({ slug, ...copy }) => {
  const project = PROJECTS.find((item) => item.slug === slug);
  return project ? [{ project, ...copy }] : [];
});
