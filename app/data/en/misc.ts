export const LINKS_EN: Record<string, { desc: string }> = {
  "https://cheesege.com/": { desc: "Tasty!" },
  "https://d-sketon.github.io/": { desc: "A Touhou fanatic" },
  "https://alaner652.com": { desc: "Full-stack wizard" },
  "https://peppersauce0712.github.io/": { desc: "A newbie on the coding road" },
  "https://yuzen9622.github.io/": { desc: "Frontend wizard" },
  "https://www.nangong5421.com/": { desc: "So good I can't even look up" },
  "https://blog.chummydns.com": {
    desc: "AIS3 teammate | Security grandmaster",
  },
  "https://frk.tw/": { desc: "AIS3 teammate | Security grandmaster" },
  "https://yochan06.github.io/": { desc: "AIS3 teammate | Security wizard" },
  "https://twcat0503.org/": { desc: "Meow" },
  "https://ummit.dev/": { desc: "Can't life without GNU/Linux" },
  "https://橘.tw": { desc: "Orange cat, meow" },
  "https://www.instagram.com/littleonechung/": {
    desc: "A human who loves making games",
  },
  "https://qwo877.github.io/me/": { desc: "A scrub crushed by all the pros" },
  "https://github.com/su2u4-1/": { desc: "Su" },
  "https://blog-lemontea.pages.dev/": {
    desc: "Just a little scrub (not really)",
  },
  "https://justin0711.com/": { desc: "Big-brain wizard" },
  "https://jackoha.github.io/about/": { desc: "Touhou fan" },
  "https://casperlin100w.github.io/": { desc: "Adorable femboy" },
  "https://walnut8569.github.io/": {
    desc: "Wizard from Taichung First Senior High, a senior of mine",
  },
  "https://sanxian-4348.github.io/": { desc: "Archaeologist" },
  "https://www.g4o2.com/": { desc: "I'm not a wizard" },
  "https://www.chuen666666.com/": {
    desc: "Everyone in the group is a pro except me, I'm just a noob",
  },
  "https://www.hawks.tw/": { desc: "Yoshika Miyafuji fan" },
  "https://iach.cc/": { desc: "Someone who really has a life" },
  "https://longtai.me/": { desc: "Great, just great" },
  "https://theoyu314159.github.io/": {
    desc: "A half-otaku who loves writing code",
  },
  "https://ericchen913900.github.io/": { desc: "I'm a egg pancake" },
  "https://samhacker.xyz": {
    desc: "An anonymous high-school slacker, surrounded by pros here",
  },
  "https://lbc0841.github.io/": {
    desc: "Sleeping early is healthy but joyless, staying up late is joyful but unhealthy; I'd rather die suddenly and cheerfully than live fit and depressed",
  },
};

/** key = `${title}|${org ?? ""}` using the ORIGINAL Chinese strings exactly */
export const EXPERIENCE_EN: Record<
  string,
  { title: string; org?: string; desc?: string }
> = {
  "臺中市立大明國民小學|": {
    title: "Taichung Municipal Daming Elementary School",
  },
  "臺中市立大雅國民中學|": {
    title: "Taichung Municipal Daya Junior High School",
    desc: "Got into programming through Scratch",
  },
  "臺中市立大里高級中學|": {
    title: "Taichung Municipal Dali Senior High School",
    desc: "Building projects, joining competitions, and staying active in student tech communities",
  },
  "114 學年度校內資訊學科能力競賽|第 3 名": {
    title: "2025 School Informatics Competition",
    org: "3rd place",
  },
  "115 學年度校內資訊學科能力競賽|第 1 名": {
    title: "2026 School Informatics Competition",
    org: "1st place",
  },
  "2025 臺北秋季程式設計節：城市通微服務大黑客松|入圍決賽": {
    title: "2025 Taipei Codefest: TownPass Microservices Hackathon",
    org: "Finalist",
  },
  "全國高中醫療科技競賽|參賽": {
    title: "National High School Medical Technology Competition",
    org: "Participant",
  },
  "全國人文社會永續行動創新應用競賽|參賽": {
    title:
      "National Humanities & Social Sustainability Action Innovation Competition",
    org: "Participant",
  },
  "FuStar 未來之星-科學創意挑戰賽|參賽": {
    title: "FuStar Future Stars Science Creativity Challenge",
    org: "Participant",
  },
  "AIS3 Pre-exam|第 67 名": {
    title: "AIS3 Pre-exam",
    org: "67th place",
  },
  "11401 FhCTF|第 1 名": { title: "11401 FhCTF", org: "1st place" },
  "PDAO 程式設計與最佳化競賽|第 21 名": {
    title: "PDAO Programming and Optimization Competition",
    org: "21st place",
  },
  "AIS3 Pre-exam|第 140 名": {
    title: "AIS3 Pre-exam",
    org: "140th place",
  },
  "TSCCTF|第 25 名／115 隊": { title: "TSCCTF", org: "25th of 115 teams" },
  "diceCTF|第 121 名／497 隊": {
    title: "diceCTF",
    org: "121st of 497 teams",
  },
  "Picoctf 2026 Competition|第 82 名／8,295 隊": {
    title: "picoCTF 2026",
    org: "82nd of 8,295 teams",
  },
  "AIS3 EOF 初賽|參賽": {
    title: "AIS3 EOF Qualifiers",
    org: "Participant",
  },
  "第五屆 HiAPC 國網盃應用程式效能優化競賽|佳作、NVIDIA 特別獎、未來之星獎": {
    title: "5th High-Performance Application Competition (HiAPC)",
    org: "Honorable Mention, NVIDIA Special Award, Rising Star Award",
  },
  "2026 臺北秋季程式設計節：城市通微服務大黑客松|入圍決賽、決賽佳作": {
    title: "2026 Taipei Codefest: TownPass Microservices Hackathon",
    org: "Finalist and Honorable Mention",
  },
  "大里高中資訊校隊|隊長、教學": {
    title: "Dali Senior High School Informatics Team",
    org: "Captain and Instructor",
  },
  "SCINT 北台灣學生資訊社群|美宣": {
    title: "SCINT (Northern Taiwan Student Informatics Community)",
    org: "Publicity & Design",
  },
  "SCAICT 中部高中電資社團聯合會議|會長、資訊組組長": {
    title:
      "Student Clubs' Association of Information in Central Taiwan (SCAICT)",
    org: "President and Technical Team Lead",
    desc: "Works with central Taiwan high school computing clubs to organize informatics education events and promote informatics education.",
  },
  "第二屆 大里高中機器人研究社資訊組|指導老師": {
    title: "Dali Senior High School Robotics Club, Informatics Team (2nd term)",
    org: "Mentor",
  },
  "大里高中 C# 與 Unity 遊戲設計營|總召": {
    title: "Dali Senior High School C# & Unity Game Design Camp",
    org: "Lead Organizer",
  },
  "第三屆 THJCC 臺灣高中聯合資安競賽|網管、美宣": {
    title: "3rd THJCC Taiwan High School Joint Cybersecurity Competition",
    org: "IT Admin, Publicity & Design",
  },
  "TWNOG8 第八屆台灣網路維運論壇|行銷組": {
    title: "TWNOG 8",
    org: "Marketing Team",
  },
  "TWNOG7 第七屆台灣網路維運論壇|設計組": {
    title: "TWNOG 7",
    org: "Design Team",
  },
  "SITCON 2026|閃電講講者": {
    title: "SITCON 2026",
    org: "Lightning Talk Speaker",
  },
  "g0v Summit|場務組": { title: "g0v Summit", org: "Venue Operations Team" },
  "SITCON Camp|庶務組": { title: "SITCON Camp", org: "General Affairs Team" },
  "SCIST x SCAICT 聯合寒訓|副召、資訊組": {
    title: "SCIST × SCAICT Joint Winter Camp",
    org: "Deputy Lead, Technical Team",
  },
  "SITCON|社群攤位": { title: "SITCON", org: "Community Booth" },
  "COSCUP|場務組機動股": {
    title: "COSCUP",
    org: "Venue Operations, Floating Crew",
  },
  "北中南學生資訊社群聯合大黑客松|副召": {
    title:
      "North-Central-South Student Informatics Communities Joint Hackathon",
    org: "Deputy Lead",
  },
  "SCAICT x 中興大學 聯合暑訓|總召、資訊組": {
    title: "SCAICT × National Chung Hsing University Joint Summer Camp",
    org: "Lead Organizer, Technical Team",
  },
  "一日資訊體驗營|設計組、中部場助教": {
    title: "One-Day Informatics Experience Camp",
    org: "Design Team, Central Taiwan Teaching Assistant",
  },
  "AIS3 2026|社團之夜講者，代表中電會分享": {
    title: "AIS3 2026",
    org: "Community Night speaker, representing SCAICT",
  },
  "SITCON 2027|設計組組員、場務組副組長、餐飲股長": {
    title: "SITCON 2027",
    org: "Design Team Member, Deputy Venue Operations Lead and Catering Lead",
  },
  "第四屆 THJCC 臺灣高中聯合資安競賽|設計組組長": {
    title: "4th THJCC Cybersecurity Competition",
    org: "Design Lead",
  },
  "FUTUREMODE 台灣未來祭|SITCON Hackathon STAFF": {
    title: "FUTUREMODE Taiwan Future Festival",
    org: "SITCON Hackathon Staff",
  },
  "大里高中 APCS 初級營|講師": {
    title: "Dali Senior High School APCS Beginner Camp",
    org: "Instructor",
  },
  "AIS3 Club 幹部訓練中部場|社群講者": {
    title: "AIS3 Club Leadership Training, Central Taiwan",
    org: "Community Speaker",
  },
  "國立臺中科技大學多元課程 Init:CTF — 從 Linux 到 Web 的資安初探|助教": {
    title:
      "National Taichung University of Science and Technology Elective Course Init:CTF — Intro to Security, from Linux to Web",
    org: "Teaching Assistant",
  },
};

export const EXPERIENCE_SECTIONS_EN: Record<string, string> = {
  學歷: "Education",
  比賽: "Competitions",
  教學與分享: "Teaching & Talks",
  社群: "Community",
};
