# 第一次架站：從空資料夾到自己的 itouSite

[English](integrations.md) · [回到 README](../README.zh.md) · [功能開關](#開關總表) · [從舊版升級](#從舊版升級)

先完成 1–3，你就能在電腦上看見自己的網站。第 4 步才需要帳號。後半部的整合全部選用，沒打算用的服務可以直接跳過。

## 1. 打開範例網站

1. 安裝 [Node.js](https://nodejs.org/)（建議 24 LTS，含套件管理工具 npm）和 [VS Code](https://code.visualstudio.com/)（編輯檔案）。若已安裝，重開 VS Code 後再檢查版本。
2. [下載 v1.2.1 ZIP](https://github.com/itousouta15/itouSouta.me/archive/refs/tags/v1.2.1.zip)。Windows 右鍵「解壓縮全部」，macOS 連按兩下。把解壓後含 `package.json` 的資料夾改名為 `my-site`。不要在壓縮檔內直接編輯。會用 Git 的人也可以執行 `git clone --branch template --single-branch https://github.com/itousouta15/itouSouta.me.git my-site` 取得分支最新版。`main` 是作者網站。
3. VS Code → 檔案 → 開啟資料夾 → `my-site`。左邊第一層要看見 `app`、`content`、`public` 和 `package.json`。選「終端機 → 新增終端機」。這是輸入指令的地方，以下每行打完按 Enter，等上一行結束再打下一行。

Windows PowerShell 和 macOS 終端機都可以用：

```sh
node -v
npm -v
npm ci
npm run dev
```

前兩行應印出版本號。`npm ci` 會依鎖定檔下載套件，第一次需連網。最後一行會持續執行，別關掉視窗。打開它印出的 Local 網址（通常是 <http://localhost:3000>）。看見 **My Corner**、置中的卡片與上方導覽列就成功了。按 EN 看英文，點日月按鈕換主題。要停止請在終端機按 Ctrl+C；下次只要 `npm run dev`。

| 看到什麼                     | 怎麼辦                                                                                                                            |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 找不到 node 或 npm           | 重開終端機，確認安裝的是 Node.js LTS。PowerShell 若不允許執行 npm.ps1，改用 `npm.cmd ci`、`npm.cmd run dev`。                     |
| ENOENT 或找不到 package.json | 輸入 `ls`；如果只看見一層資料夾，重新開啟裡面有 `package.json` 的那一層。                                                         |
| 3000 被占用                  | 使用終端機列出的另一個網址，或 `npm run dev -- -p 3001`。                                                                         |
| 樣式錯亂、切版後仍看到舊畫面 | 用無痕視窗比對；停止伺服器，移除產生的 `.next`、`.next-dev` 目錄再啟動。若只有正式網域異常，清除該網站的快取與舊 Service Worker。 |

## 2. 把範例改成自己的網站

開啟 [app/template/config.ts](../app/template/config.ts)。`site` 是公開設定。只改對應欄位的值，保留英文引號、逗號、括號及其他欄位；Windows 按 Ctrl+S，macOS 按 ⌘S。以下用小安為例：

| 找到                                | 改成或操作                                                                                                                                          | 在哪裡確認                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `title`、`shortName`、`description` | `"小安的筆記"`、`"小安"`、`"記錄我的設計與程式作品。"`                                                                                              | 導覽列、瀏覽器標題及分享資訊                               |
| `author`                            | `name: "小安"`、`aliases: ["Ann"]`、`handle: "@ann"`。更新 `introduction`、`about`、`joined`，不公開的個資請勿填入                                  | `/`、`/about`                                              |
| `quote`、`greeting`、`en`           | 改引言、問候語；再把 `en.author.name` 改為 `"Ann"`，其餘英文文案也在 `en` 裡                                                                        | `/en`                                                      |
| `avatar`、`banner`、`shareImage`    | 把圖片放進 `public/assets/template/`。例如 `avatar: "/assets/template/ann.webp"`，網址不要寫 `public`。頭像用正方形，分享圖建議 768×432 PNG 或 JPG  | 直接打開 `/assets/template/ann.webp`，再看首頁             |
| `socials`、`featuredLinks`          | 分別填 `[{ icon: "github", label: "GitHub", href: "https://github.com/你的帳號" }]` 和 `[{ label: "作品", href: "/projects" }]`，保留原本的型別宣告 | 頁尾；圖示也支援 instagram、linkedin、x、discord、telegram |
| `url`                               | 上線後填完整 `https://` 網址，不加結尾斜線                                                                                                          | `/sitemap.xml` 和 `/writing/feed.xml` 的連結               |

在 [theme.css](../app/template/theme.css) 的 `:root` 裡將 `--blue` 改成 `#b7e4ce`，深色版強調色就變成薄荷綠。淺色版改 `:root[data-theme="light"]` 中同名欄位，例如 `#206048`。`--bg` 是底色，`--panel` 是卡片，`--tx` 是文字。保留 `globals.css` 的版面變數。若網頁出現紅色錯誤，先復原剛才的編輯，檢查是不是少了引號或逗號。

## 3. 發表文章與專案

在 `content/blog/` 新增 `hello.md`，包含第一行的 `---`：

```md
---
title: 小安的第一篇文章
date: 2026-01-01
description: 我把網站架好了。
tags: [日記]
categories: [生活]
---

## 我做了什麼

今天我換上自己的頭像。

## 下一步

加入第一個作品。
```

再建 `content/blog/en/hello.md`，使用同名檔案，寫入下列內容。共用日期、分類等資料由中文原文提供。打開 `/writing/hello` 與 `/en/writing/hello`，點目錄跳轉。檔名用英數、`-`、`_`，發布日期不要晚於今天。

```md
---
title: Ann’s first post
description: My website is live.
---

## What I did

I changed my avatar.

## Next up

Add a project.
```

在 [projects.ts](../app/data/projects.ts) 的 `PROJECTS` 陣列內，第一筆 `{` 前貼入以下物件（含結尾逗號）：

```ts
{
  slug: "ann-notes", category: "development", kicker: "WEB", color: "blue",
  title: "小安的筆記", desc: "我的第一個網站", tags: ["Next.js"], icon: "ts",
  cover: "/assets/template/banner.svg",
  content: "## 緣起\n\n想記錄學習過程。\n\n## 使用心得\n\n我學會部署網站了。",
},
```

在 [projects-a.ts](../app/data/en/projects-a.ts) 的 `= {` 後面加入 `"ann-notes": { title: "Ann’s notes", desc: "My first site", content: "## Why\n\nTo learn.\n\n## Result\n\nIt’s live!" },`。到 `/projects/ann-notes` 看結果。`slug` 不可重複；兩個以上章節才會有目錄。若用 `public/assets/projects/ann.webp`，先執行 `npm run images:thumbs`，把原圖和產生的 `thumbs/`、`large/` 一起上傳。

其他頁面可複製既有資料的一筆來改：

| 頁面          | 中文檔（在 `app/data/`）                                                           | 英文對照                                     |
| ------------- | ---------------------------------------------------------------------------------- | -------------------------------------------- |
| `/likes`      | `likes.ts`：分類 `key`、`label`、`items`，每筆至少有 `title`，可加 `cover`、`note` | `en/likes.ts` 先找分類 key，再用中文標題配對 |
| `/links`      | `links.ts`：`name`、`handle`、`href`，可加頭像和介紹                               | `en/misc.ts` 的 `LINKS_EN` 以完整 href 配對  |
| `/experience` | `experience.ts`：`period`、`title`、`category`；分類要符合 `EXPERIENCE_SECTIONS`   | `en/misc.ts` 的 `EXPERIENCE_EN` 以 `標題     | 機構` 配對，無機構也保留直線 |

## 4. 發佈給朋友看

1. 停止開發伺服器，執行 `npm run build`。成功會列出路由。執行 `npm start`，在本機再看一次。確認後 Ctrl+C。
2. 註冊 [GitHub](https://github.com/) 並安裝 [GitHub Desktop](https://desktop.github.com/)。若從 ZIP 開始：在 Desktop 登入 → File → Add Local Repository → 選 `my-site` → 依提示在該目錄建立儲存庫。確認最上層是 `package.json` 所在目錄，不要多包一層。檢查 Changes 沒有 `.env.local`、`node_modules`、`.next`，填 Summary 後 Commit，再 Publish repository，可勾私人。若從 Git 複製，先把遠端改成自己的空白儲存庫，別推回原站。
3. 用 GitHub 登入 [Vercel](https://vercel.com/new)，選 Import 你的儲存庫，框架選 Next.js，根目錄留在含 `package.json` 的那層，按 Deploy。ZIP 建立的新庫通常是 `main`；沿用模板分支則選 `template`。在專案設定確認 Production Branch。無須填任何金鑰。
4. 打開 Vercel 給的 `.vercel.app` 網址，將它填入 `site.url`。之後每次修改：Desktop → Commit → Push origin，等 Vercel 的 Deployments 顯示 Ready。想用自己的網域，到 Settings → Domains 新增網域，依畫面到網域商設 DNS，驗證後再更新 `site.url` 和 OAuth 回呼網址。
5. 更新失敗時，在 Deployments 找上一個正常版本，使用 Rollback 或 Promote to Production；再到 GitHub Desktop 的 History 對有問題的提交按 Revert changes 並推送，讓下次部署也恢復。

## 開關總表

只改 `app/template/config.ts` 裡 `features` 的對應行，`true` 開、`false` 關，不加引號。**第一次建議只把 `publicApi: false` 改成 `publicApi: true`**，重新啟動後造訪 `/api`，再關閉確認它回到 404。每次只開一項。網站和內容不依賴任何外部整合。

| 開關                  | 預設 | 額外需求與驗證位置                                     |
| --------------------- | ---- | ------------------------------------------------------ |
| `watercolorSelection` | 開   | 選取正文看水彩效果；關閉改用瀏覽器反白                 |
| `publicApi`           | 關   | `/api`、`/en/api` 和文章徽章；其他 API 仍各自控制      |
| `github`              | 關   | `githubUsername`；首頁貢獻圖、專案星數、文章頁近期動態 |
| `discord`             | 關   | `discordUserId` 和 Lanyard；首頁狀態、播放資訊         |
| `spotify`             | 關   | 3 個 Spotify 變數；`/likes/music`、`/api/now-playing`  |
| `threads`             | 關   | `THREADS_ACCESS_TOKEN`；`/writing` 近期動態            |
| `liveThoughts`        | 關   | Redis 和內容來源；`/writing` 近期動態                  |
| `guestbook`           | 關   | Redis；首頁底部留言板，登入與郵件可另設                |
| `impressions`         | 關   | Redis；首頁留印牆                                      |
| `reactions`           | 關   | Redis 和至少一種近期動態來源；貼文按讚                 |
| `visitorCounter`      | 關   | Redis；頁尾估算人數                                    |
| `vtuberLive`          | 關   | `vtuber` 分類及頻道；`/api/vtuber-live`                |
| `vercelAnalytics`     | 關   | Vercel 上另開 Web Analytics；到後台查看                |

## 如何填入金鑰

只有需要密鑰時才複製 [.env.example](../.env.example) 到專案根目錄，改名 `.env.local`。PowerShell：`Copy-Item .env.example .env.local`；macOS：`cp .env.example .env.local`。若檔案已存在，直接編輯，不要覆蓋。每行 `名稱=值`，例如 `VISITOR_COUNT_BASE=0`。未用的變數留空。不要把金鑰放入 `config.ts`、README、截圖或 Git。Vercel → Settings → Environment Variables，分別貼上名稱和值，選 Production 或 Preview，儲存並重新部署。預覽站建議用單獨的資料庫。

本機更改後 Ctrl+C 再 `npm run dev`。上線要推送公開設定並重新部署。關閉時把該開關改回 `false`；不用的金鑰可從平台移除、到供應商撤銷。共用 Redis 或播放功能時別移除其他功能仍需的設定。停用不會清除既有資料。

### 帳號與動態

- **GitHub**：將 `githubUsername` 填成公開帳號名稱，不含 `@`，開啟 `github`。專案 `href` 用完整 GitHub 儲存庫網址。看 `/api/github-contributions` 是否有 `contributions`。貢獻圖使用第三方公開資料服務；GitHub API 限流時可在 GitHub Settings → Developer settings → Personal access tokens 建立只讀公開資料的 token，填 `GITHUB_TOKEN`。沒有公開活動不會有動態卡片。
- **Discord**：加入 [Lanyard](https://github.com/Phineas/lanyard) 說明中的伺服器，在 Discord 進階設定開啟開發者模式，右鍵自己的帳號複製使用者 ID，以字串填入 `discordUserId`。開啟 `discord` 後檢查首頁。無狀態時確認已加入、ID 正確且允許分享活動。只需要公開 ID。
- **Spotify**：從 [Developer Dashboard](https://developer.spotify.com/dashboard) 建立 Web API App，登記 `http://127.0.0.1:8888/callback`（不是 localhost）。把 `SPOTIFY_CLIENT_ID`、`SPOTIFY_CLIENT_SECRET` 寫進 `.env.local`，執行 `node --env-file=.env.local scripts/spotify-refresh-token.mjs`，開啟指令給的網址，同意讀取排行與播放狀態，把終端機顯示的 `SPOTIFY_REFRESH_TOKEN` 填回去。開啟 `spotify`，播放歌曲後查 `/api/now-playing`。若網址不符，逐字核對埠號和路徑；沒有排行時檢查授權和 `app/data/music.ts` 備用資料。Discord 也能提供播放資訊，兩者都關才會停用共用端點。
- **Threads**：到 [Meta for Developers](https://developers.facebook.com/apps/) 建立支援 Threads API 的應用，加入並授權自己的測試帳號，以 `threads_basic` 取得使用者存取權杖，填 `THREADS_ACCESS_TOKEN`。開 `threads` 後查看 `/writing` 底部。確認帳號有貼文，權杖到期需更新；快取可能保留一小時。
- **直播**：在 `likes.ts` 新增 `key: "vtuber"`、`layout: "circle"` 的分類，`items` 的 `href` 填 `https://www.youtube.com/channel/UC...` 的真實網址。用 `@handle` 時另填 `channelId`。開 `vtuberLive`，查看 `/api/vtuber-live`。`{}` 代表沒找到已設定的頻道，`live: false` 代表目前未偵測到直播。
- **網站分析**：在 Vercel 專案 Analytics 啟用 Web Analytics，再開 `vercelAnalytics` 並部署。造訪正式網址，在後台核對頁面瀏覽紀錄；本機不會載入。它與頁尾計數器互相獨立。

### 共用 Redis 的功能

在 [Upstash](https://console.upstash.com/) 建一個 Redis 資料庫，進入 REST API 區，把 HTTPS URL 和可讀寫 Token 分別填入 `KV_REST_API_URL`、`KV_REST_API_TOKEN`。不要填 `redis://` 連線字串或唯讀 Token。接著只打開需要的功能：

1. `guestbook`：檢查 `/api/guestbook?path=/` 有 `entries`，在首頁送出測試留言並重整。未設定 OAuth 仍可用一般留言。
2. `impressions`：首頁送出一個詞，在 `/api/impressions` 確認。連續提交可能觸發冷卻時間。
3. `liveThoughts`：讀取 Redis 的 `thoughts` List 前 50 筆，不會自動抓 Discord。用 Redis CLI 新增測試資料：`LPUSH thoughts '{"id":"note-1","text":"我的第一則動態","timestamp":"2026-01-01T12:00:00Z"}'`。每則使用不同 ID。重建或等快取更新後在 `/writing` 檢查。
4. `reactions`：先讓 GitHub、Threads 或 `liveThoughts` 至少顯示一筆動態。按讚後查看 `/api/reactions?ids=note-1`（換成實際 ID）。沒有來源就沒有按鈕。
5. `visitorCounter`：查看 `/api/visitors` 的 `count`。瀏覽器在 localStorage 保存隨機 `site-visitor-id`，伺服器用 HyperLogLog 估算不同 ID；同一瀏覽器重整通常不增加，無法儲存時只讀。換裝置或清除儲存可能重計。`VISITOR_COUNT_BASE` 是顯示時加上的非負整數，不改資料庫。舊版第三方計數不會自動轉入。

受開關控制的 API 回 404 時先看開關與必要變數；503 檢查服務是否可用、URL 和 Token 是否屬於同一資料庫；429 請稍後重試。資料讀得到但不能寫入時檢查 Token 權限。

### 留言板選配與快取

- **GitHub 登入**：GitHub Settings → Developer settings → OAuth Apps → New OAuth App。首頁填正式網址，Callback 填 `https://你的網域/api/auth/github/callback`。設定 `GITHUB_OAUTH_CLIENT_ID`、`GITHUB_OAUTH_CLIENT_SECRET`。用 `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` 產生隨機值作 `GUESTBOOK_GH_SECRET`。登入後應返回原頁。回呼錯誤時比對協定、網域與路徑，本機測試另建對應 localhost 的 App。
- **回覆通知**：在 [Resend](https://resend.com/) 驗證寄件網域，建立寄信金鑰填 `RESEND_API_KEY`，`RESEND_FROM` 填已驗證網域的寄件地址。用自己的信箱留言並回覆，檢查收件匣、垃圾郵件與 Resend 紀錄。移除寄信設定即可停用通知。
- **手動刷新**：需要外部自動化更新中文文章頁時才填獨立的 `REVALIDATE_SECRET`。由受信任的伺服器向 `/api/revalidate` 發送 POST，標頭 `x-revalidate-secret` 使用同一值。成功回 `revalidated: true`；沒設定回 404。編輯 Markdown 仍需重新部署。

## 從舊版升級

先備份內容與設定。解壓新版到**新資料夾**，先確認原始範例可用，再逐一搬入 `content/blog/`、自己的 `public/assets/`、`app/data/` 和英文對照。將自訂值逐欄合併到新版 `config.ts`、`theme.css`，保留新開關、`globals.css` 與字型檔。重建專案縮圖。原本開啟訪客計數者請先設定 Redis 與歷史基數，否則計數器不會出現。

執行 `npm ci`、`npm run typecheck`、`npm run lint`、`npm run build`、`npm start`。測試中英文首頁置中、手機無橫向溢出、淺色文字、專案與文章目錄、返回後篩選、關閉功能不顯示。先部署 Preview，確認後再切正式站。不要把舊版的 `.next` 或 `node_modules` 搬過來。
