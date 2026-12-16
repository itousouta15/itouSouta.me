export const EXPERIENCE_SECTIONS = [
  { id: "education", title: "學歷" },
  { id: "competitions", title: "比賽" },
  { id: "teaching", title: "教學與分享" },
  { id: "community", title: "社群" },
] as const;

export interface ExperienceItem {
  period: string;
  title: string;
  org?: string;
  desc?: string;
  category: (typeof EXPERIENCE_SECTIONS)[number]["title"];
  /** 在經歷頁的所屬分類置頂。 */
  pinned?: true;
  /** 收錄於一頁履歷的精選經歷。 */
  resume?: true;
  /** 在履歷的同一區塊內優先顯示。 */
  resumePinned?: true;
  /** 履歷中列出的具體工作，取代一般摘要。 */
  resumeHighlights?: string[];
  /** 英文履歷使用的名稱、職務或成績，以及條列說明。 */
  resumeEnglish?: { title: string; org?: string; highlights?: string[] };
  /** 機構官網、成果連結或心得。 */
  href?: string;
  /** 單張活動圖片。 */
  image?: string;
  /** 同一筆經歷的其他圖片。 */
  images?: string[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: "2015-2021",
    title: "臺中市立大明國民小學",
    category: "學歷",
  },
  {
    period: "2021-2024",
    title: "臺中市立大雅國民中學",
    desc: "從 Scratch 開始接觸程式設計",
    category: "學歷",
  },
  {
    period: "2024-現在",
    title: "臺中市立大里高級中學",
    desc: "實作專案、參與競賽，持續參與學生資訊社群",
    category: "學歷",
    resume: true,
    resumeEnglish: { title: "Taichung Municipal Dali Senior High School" },
  },
  {
    period: "2025",
    title: "114 學年度校內資訊學科能力競賽",
    org: "第 3 名",
    category: "比賽",
  },
  {
    period: "2026",
    title: "115 學年度校內資訊學科能力競賽",
    org: "第 1 名",
    category: "比賽",
  },
  {
    period: "2025",
    title: "2025 臺北秋季程式設計節：城市通微服務大黑客松",
    org: "入圍決賽",
    category: "比賽",
  },
  {
    period: "2025",
    title: "全國高中醫療科技競賽",
    org: "參賽",
    category: "比賽",
  },
  {
    period: "2025",
    title: "全國人文社會永續行動創新應用競賽",
    org: "參賽",
    category: "比賽",
  },
  {
    period: "2025",
    title: "FuStar 未來之星-科學創意挑戰賽",
    org: "參賽",
    category: "比賽",
  },
  {
    period: "2025",
    title: "AIS3 Pre-exam",
    org: "第 67 名",
    category: "比賽",
  },
  {
    period: "2025",
    title: "11401 FhCTF",
    org: "第 1 名",
    category: "比賽",
    resume: true,
    resumeEnglish: { title: "11401 FhCTF", org: "1st place" },
  },
  {
    period: "2026",
    title: "PDAO 程式設計與最佳化競賽",
    org: "第 21 名",
    category: "比賽",
  },
  {
    period: "2026",
    title: "AIS3 Pre-exam",
    org: "第 140 名",
    category: "比賽",
  },
  {
    period: "2026",
    title: "TSCCTF",
    org: "第 25 名／115 隊",
    category: "比賽",
  },
  {
    period: "2026",
    title: "diceCTF",
    org: "第 121 名／497 隊",
    category: "比賽",
  },
  {
    period: "2026",
    title: "Picoctf 2026 Competition",
    org: "第 82 名／8,295 隊",
    category: "比賽",
    resume: true,
    resumeEnglish: { title: "picoCTF 2026", org: "82nd of 8,295 teams" },
  },
  {
    period: "2026",
    title: "AIS3 EOF 初賽",
    org: "參賽",
    category: "比賽",
  },
  {
    period: "2026",
    title: "第五屆 HiAPC 國網盃應用程式效能優化競賽",
    org: "佳作、NVIDIA 特別獎、未來之星獎",
    category: "比賽",
    resume: true,
    resumeEnglish: {
      title: "5th High-Performance Application Competition (HiAPC)",
      org: "Honorable Mention, NVIDIA Special Award, Rising Star Award",
    },
  },
  {
    period: "2026",
    title: "2026 臺北秋季程式設計節：城市通微服務大黑客松",
    org: "入圍決賽、決賽佳作",
    category: "比賽",
    resume: true,
    resumeEnglish: {
      title: "2026 Taipei Codefest: TownPass Microservices Hackathon",
      org: "Finalist and Honorable Mention",
    },
  },
  {
    period: "2025",
    title: "大里高中資訊校隊",
    org: "隊長、教學",
    category: "社群",
  },
  {
    period: "2025",
    title: "SCINT 北台灣學生資訊社群",
    org: "美宣",
    category: "社群",
  },
  {
    period: "2025-2027",
    title: "SCAICT 中部高中電資社團聯合會議",
    org: "會長、資訊組組長",
    category: "社群",
    pinned: true,
    desc: "和中部高中電資社團合作，籌辦資訊教育活動，推廣資訊教育。",
    resume: true,
    resumePinned: true,
    resumeHighlights: [
      "擔任第五、六屆會長，經營超 2,000 人的資訊社群，串聯 20 餘所中部高中職，促進交流與資源共享",
      "擔任聯合寒訓副召及資訊組，參與活動規劃與執行，並與團隊共同開發網站，整合課程資訊及報名流程。",
      "擔任聯合暑訓籌備總召，統籌課程規劃、講師邀約、場地協調及預算評估，推動跨校與大學端合作。",
      "參與 SITCON 社群攤位及閃電講講者，並代表中電會於 AIS3 2026 社團之夜及 AIS3 Club 社群暨社團幹部訓練分享社群經營、跨校合作及資訊教育推廣經驗。",
    ],
    resumeEnglish: {
      title:
        "Student Clubs' Association of Information in Central Taiwan (SCAICT)",
      org: "President and Technical Team Lead",
      highlights: [
        "Served two terms as president, leading a 2,000+ member community and connecting 20+ schools in central Taiwan.",
        "Co-organized the SCIST × SCAICT winter camp and built its course and registration site with the team.",
        "Led summer camp planning with National Chung Hsing University: curriculum, speakers, venue, and budget.",
        "Staffed the SITCON booth, gave a lightning talk, and spoke for SCAICT at AIS3 2026 Community Night and AIS3 Club training.",
      ],
    },
  },
  {
    period: "2026",
    title: "第二屆 大里高中機器人研究社資訊組",
    org: "指導老師",
    category: "教學與分享",
  },
  {
    period: "2026",
    title: "大里高中 C# 與 Unity 遊戲設計營",
    org: "總召",
    category: "社群",
  },
  {
    period: "2026",
    title: "第三屆 THJCC 臺灣高中聯合資安競賽",
    org: "網管、美宣",
    category: "社群",
  },
  {
    period: "2027",
    title: "TWNOG8 第八屆台灣網路維運論壇",
    org: "行銷組",
    category: "社群",
    resume: true,
    resumeEnglish: { title: "TWNOG 8", org: "Marketing Team" },
  },
  {
    period: "2026",
    title: "TWNOG7 第七屆台灣網路維運論壇",
    org: "設計組",
    category: "社群",
    resume: true,
    resumeEnglish: { title: "TWNOG 7", org: "Design Team" },
  },
  {
    period: "2026",
    title: "SITCON 2026",
    org: "閃電講講者",
    category: "教學與分享",
  },
  {
    period: "2026",
    title: "g0v Summit",
    org: "場務組",
    category: "社群",
  },
  {
    period: "2026",
    title: "SITCON Camp",
    org: "庶務組",
    category: "社群",
  },
  {
    period: "2026",
    title: "SCIST x SCAICT 聯合寒訓",
    org: "副召、資訊組",
    category: "社群",
  },
  {
    period: "2026",
    title: "SITCON",
    org: "社群攤位",
    category: "社群",
  },
  {
    period: "2026",
    title: "COSCUP",
    org: "場務組機動股",
    category: "社群",
  },
  {
    period: "2026",
    title: "北中南學生資訊社群聯合大黑客松",
    org: "副召",
    category: "社群",
  },
  {
    period: "2026",
    title: "SCAICT x 中興大學 聯合暑訓",
    org: "總召、資訊組",
    category: "社群",
  },
  {
    period: "2026",
    title: "一日資訊體驗營",
    org: "設計組、中部場助教",
    category: "教學與分享",
  },
  {
    period: "2026",
    title: "AIS3 2026",
    org: "社團之夜講者，代表中電會分享",
    category: "教學與分享",
  },
  {
    period: "2027",
    title: "SITCON 2027",
    org: "設計組組員",
    category: "社群",
    resume: true,
    resumeEnglish: { title: "SITCON 2027", org: "Design Team Member" },
  },
  {
    period: "2027",
    title: "SITCON 2027",
    org: "場務組副組長、餐飲股長",
    category: "社群",
    resume: true,
    resumeEnglish: {
      title: "SITCON 2027",
      org: "Deputy Venue Operations Lead and Catering Lead",
    },
  },
  {
    period: "2027",
    title: "第四屆 THJCC 臺灣高中聯合資安競賽",
    org: "設計組組長",
    category: "社群",
    resume: true,
    resumeEnglish: {
      title: "4th THJCC Cybersecurity Competition",
      org: "Design Lead",
    },
  },
  {
    period: "2026",
    title: "FUTUREMODE 台灣未來祭",
    org: "SITCON Hackathon STAFF",
    category: "社群",
  },
  {
    period: "2026",
    title: "大里高中 APCS 初級營",
    org: "講師",
    category: "教學與分享",
  },
  {
    period: "2026",
    title: "AIS3 Club 幹部訓練中部場",
    org: "社群講者",
    category: "教學與分享",
  },
  {
    period: "2026",
    title: "國立臺中科技大學多元課程 Init:CTF — 從 Linux 到 Web 的資安初探",
    org: "助教",
    category: "教學與分享",
  },
];
