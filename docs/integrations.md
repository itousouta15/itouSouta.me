# Your first itouSite: from download to deployment

[繁體中文](integrations.zh.md) · [README](../README.md) · [Feature switches](#switch-reference) · [Upgrading](#upgrading-from-v110)

Steps 1–3 run on your computer. No account, custom domain or API key is required. Step 4 puts the site online. Everything after that is optional.

## 1. Run the sample

1. Install [Node.js](https://nodejs.org/) (24 LTS recommended, includes the npm package manager) and [VS Code](https://code.visualstudio.com/) for editing files. Restart VS Code after installation.
2. [Download v1.2.0 ZIP](https://github.com/itousouta15/itouSouta.me/archive/refs/tags/v1.2.0.zip). Right-click → Extract All on Windows or double-click on macOS. Rename the extracted folder containing `package.json` to `my-site`. Do not edit inside the ZIP. Git users can get the latest template with `git clone --branch template --single-branch https://github.com/itousouta15/itouSouta.me.git my-site`. The upstream `main` branch is the author's site.
3. In VS Code choose File → Open Folder → `my-site`. You should see `app`, `public`, `content` and `package.json` at the top level. Choose Terminal → New Terminal. This is where commands go. Enter the following lines one at a time in Windows PowerShell or macOS Terminal, pressing Enter after each:

```sh
node -v
npm -v
npm ci
npm run dev
```

The first two print versions. The third installs the exact dependencies from the lockfile and needs internet access. Leave the last command running and visit the Local URL it prints, usually <http://localhost:3000>. Expect **My Corner**, centered cards and a top navigation bar. Select EN and try the sun/moon button. Press Ctrl+C in the terminal to stop. Next time, just run `npm run dev`.

| Symptom                        | What to try                                                                                                                                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node or npm not found          | Restart the terminal and check Node LTS installation. If PowerShell blocks npm.ps1, use `npm.cmd ci` and `npm.cmd run dev`.                                                                           |
| ENOENT or missing package.json | Run `ls`. If you see only a folder, open the folder inside it containing `package.json`.                                                                                                              |
| Port 3000 is busy              | Use the URL printed in the terminal or `npm run dev -- -p 3001`.                                                                                                                                      |
| Old or broken styles           | Compare a private window. Stop the server, remove generated `.next` and `.next-dev` folders, then restart. For an old deployment clear the site's cached files and unregister the old service worker. |

## 2. Personalize the sample

Open [app/template/config.ts](../app/template/config.ts). Edit individual values in `site`, keeping the quotes, commas and surrounding braces. Save with Ctrl+S or ⌘S. For a site called Ann's Notes:

| Field                               | Example or instructions                                                                                                                                                                                            | Check                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `title`, `shortName`, `description` | `"Ann's Notes"`, `"Ann"`, `"Design and code by Ann."`                                                                                                                                                              | Header and page metadata                             |
| `author`                            | `name: "小安"`, `aliases: ["Ann"]`, `handle: "@ann"`. Edit `introduction`, `about` and `joined`. Only enter information you want public.                                                                           | `/` and `/about`                                     |
| `greeting`, `quote`, `en`           | Edit the welcome and quote, then set `en.author.name` to `"Ann"` and edit the corresponding English text.                                                                                                          | `/en`                                                |
| `avatar`, `banner`, `shareImage`    | Put files in `public/assets/template/`. Set `avatar: "/assets/template/ann.webp"` without `public`. Use a square avatar and a 768×432 PNG or JPG for sharing.                                                      | Open `/assets/template/ann.webp`, then refresh home. |
| `socials`, `featuredLinks`          | Use `[{ icon: "github", label: "GitHub", href: "https://github.com/YOUR_NAME" }]` and `[{ label: "Work", href: "/projects" }]`. Keep the type annotations. Other icons: instagram, linkedin, x, discord, telegram. | Footer                                               |
| `url`                               | Enter your final HTTPS address without a trailing slash after deployment.                                                                                                                                          | `/sitemap.xml` and `/en/writing/feed.xml`            |

In [theme.css](../app/template/theme.css) try `--blue: #b7e4ce;` under `:root` for a mint accent. Use `#206048` under `:root[data-theme="light"]` for light mode. `--bg` controls the background, `--panel` the cards and `--tx` the text. Keep layout variables in `globals.css`. If you see a red error screen, undo the last edit and check for missing commas or quotes.

## 3. Add a post and project

Create `content/blog/hello.md`, including the opening `---`:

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

Create `content/blog/en/hello.md` with the same filename. The original supplies the date and shared metadata. Check `/writing/hello` and `/en/writing/hello`, then click a heading in the contents list. Use letters, digits, hyphens and underscores in filenames. Choose a date no later than today.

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

In [projects.ts](../app/data/projects.ts) paste the following before the first entry in the `PROJECTS` array, including the trailing comma:

```ts
{
  slug: "ann-notes", category: "development", kicker: "WEB", color: "blue",
  title: "小安的筆記", desc: "我的第一個網站", tags: ["Next.js"], icon: "ts",
  cover: "/assets/template/banner.svg",
  content: "## 緣起\n\n想記錄學習過程。\n\n## 使用心得\n\n我學會部署網站了。",
},
```

After `= {` in [projects-a.ts](../app/data/en/projects-a.ts), add `"ann-notes": { title: "Ann’s notes", desc: "My first site", content: "## Why\n\nTo learn.\n\n## Result\n\nIt’s live!" },`. Visit `/en/projects/ann-notes`. Use a unique slug. Two or more headings enable the contents list. For a cover at `public/assets/projects/ann.webp`, run `npm run images:thumbs`. Upload the original and generated `thumbs/` and `large/` files together.

Duplicate an existing entry to add other content:

| Page          | Original under `app/data/`                                                                       | English under `app/data/en/`                 |
| ------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| `/likes`      | `likes.ts`: category `key`, `label`, `items`. Each item needs a `title`; try `cover` and `note`. | `likes.ts`: category key then original title |
| `/links`      | `links.ts`: `name`, `handle`, `href`, optional avatar and description                            | `misc.ts`: `LINKS_EN` keyed by exact URL     |
| `/experience` | `experience.ts`: `period`, `title`, `category` from `EXPERIENCE_SECTIONS`                        | `misc.ts`: `EXPERIENCE_EN` keyed by `title   | org`, keeping the pipe even without an organization |

## 4. Publish and update

1. Stop the development server. Run `npm run build`. A successful build lists routes. Preview it with `npm start`, then stop with Ctrl+C.
2. Create a [GitHub](https://github.com/) account and install [GitHub Desktop](https://desktop.github.com/). For a ZIP download, sign in → File → Add Local Repository → choose `my-site` → follow the prompt to create a repository there. Check that `package.json` is at the root. Verify Changes excludes `.env.local`, `node_modules` and `.next`. Enter a summary, commit and Publish repository. Private repositories work. If you cloned with Git, first point the remote to your own empty repository.
3. Sign in to [Vercel](https://vercel.com/new) with GitHub. Import your repository, choose Next.js and the folder containing `package.json`, then Deploy. Check Production Branch in project settings: usually `main` for a fresh ZIP repository or `template` for an existing template branch. The sample needs no environment variables.
4. Visit the assigned `.vercel.app` URL and save it as `site.url`. For every edit, commit in Desktop and Push origin. Watch Deployments for Ready. Optional: add a domain under Settings → Domains, follow the DNS instructions at your registrar, then update `site.url` and OAuth callbacks.
5. Bad deployment? Find the previous working deployment and choose Rollback or Promote to Production. Revert the bad commit in GitHub Desktop's History and push to fix future deployments too.

## Switch reference

Edit `features` in `app/template/config.ts`. `true` enables, `false` disables; no quotes. **Try `publicApi: true` first.** Restart, visit `/api`, then turn it off and confirm 404. Change one feature at a time.

| Switch                | Default | Requirement and verification                                           |
| --------------------- | ------- | ---------------------------------------------------------------------- |
| `watercolorSelection` | On      | Select text. Disable for native selection.                             |
| `publicApi`           | Off     | `/api`, `/en/api` and blog badge. Other APIs have their own gates.     |
| `github`              | Off     | `githubUsername`; home calendar, project stars and writing updates     |
| `discord`             | Off     | `discordUserId` and Lanyard; home presence and playback status         |
| `spotify`             | Off     | Three Spotify variables; `/likes/music` and `/api/now-playing`         |
| `threads`             | Off     | `THREADS_ACCESS_TOKEN`; updates below `/writing`                       |
| `liveThoughts`        | Off     | Redis list; updates below `/writing`                                   |
| `guestbook`           | Off     | Redis; comments near the bottom of home. Login and email are optional. |
| `impressions`         | Off     | Redis; visitor tags on home                                            |
| `reactions`           | Off     | Redis and an updates source; like buttons on updates                   |
| `visitorCounter`      | Off     | Redis; estimated visitors in the footer                                |
| `vtuberLive`          | Off     | `vtuber` category and channels; `/api/vtuber-live`                     |
| `vercelAnalytics`     | Off     | Enable Web Analytics in Vercel and check its dashboard.                |

### Where credentials go

Only when needed, copy [.env.example](../.env.example) to `.env.local` beside `package.json`. PowerShell: `Copy-Item .env.example .env.local`. macOS: `cp .env.example .env.local`. If the file exists, edit it instead. Enter one `NAME=value` per line, for example `VISITOR_COUNT_BASE=0`. Leave unused entries blank. Never put secrets in public config, screenshots, documentation or Git. In Vercel → Settings → Environment Variables, add names and values separately, choose Production or Preview, save and redeploy. Use a separate database for previews.

Restart locally with Ctrl+C and `npm run dev`. In production, push public settings and redeploy. To disconnect a feature set its flag to `false`, redeploy, then remove and revoke unused credentials. Keep shared Redis and playback credentials while other features use them. Disabling a feature does not erase data.

### Accounts and activity

- **GitHub:** Set `githubUsername` without `@` and enable `github`. Use full repository URLs for project `href`. Check `/api/github-contributions` for `contributions`. The calendar uses a third-party public data service. For GitHub API rate limits, create a read-only public-data token under Settings → Developer settings → Personal access tokens and set `GITHUB_TOKEN`. No public events means no updates to show.
- **Discord:** Join the server linked by [Lanyard](https://github.com/Phineas/lanyard). Enable Developer Mode in Discord's Advanced settings, right-click yourself and copy User ID. Paste that public ID as a string in `discordUserId`. Enable `discord` and check home. Verify membership, ID and activity sharing if missing.
- **Spotify:** Create a Web API app in the [dashboard](https://developer.spotify.com/dashboard). Register exactly `http://127.0.0.1:8888/callback`, not localhost. Set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` locally. Run `node --env-file=.env.local scripts/spotify-refresh-token.mjs`, open the printed URL, allow top tracks and current playback, and save the resulting `SPOTIFY_REFRESH_TOKEN`. Enable `spotify`, play a track and visit `/api/now-playing`. Check the exact callback if authorization fails. For empty charts check permissions and `app/data/music.ts` fallback content. Discord can also supply playback; disable both to turn off the shared endpoint.
- **Threads:** In [Meta for Developers](https://developers.facebook.com/apps/) create an app supporting Threads API, add and authorize your test account and obtain a user access token with `threads_basic`. Set `THREADS_ACCESS_TOKEN` and enable `threads`. Check the bottom of `/writing`. Verify that posts exist, renew expired tokens and allow up to an hour for cached content.
- **Live channels:** In `likes.ts` create a category with `key: "vtuber"` and `layout: "circle"`. Use real `https://www.youtube.com/channel/UC...` URLs in item `href`, or provide `channelId` for handles. Enable `vtuberLive`. In `/api/vtuber-live`, `{}` means no configured channels were found; `live: false` means no stream detected.
- **Analytics:** Enable Web Analytics in Vercel, turn on `vercelAnalytics` and deploy. Visit production and check the dashboard. It does not load locally and is independent of the footer counter.

### Redis features

Create a Redis database at [Upstash](https://console.upstash.com/). Copy its REST API HTTPS URL and read/write token to `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Do not use a `redis://` connection string or read-only token. Enable only what you need:

1. `guestbook`: check `/api/guestbook?path=/` for `entries`, submit a home comment and reload. Ordinary comments work without OAuth.
2. `impressions`: leave a tag on home and check `/api/impressions`. Repeated submissions may hit a cooldown.
3. `liveThoughts`: reads the first 50 items in the Redis list `thoughts`. It does not import Discord automatically. Try this Redis CLI command: `LPUSH thoughts '{"id":"note-1","text":"My first update","timestamp":"2026-01-01T12:00:00Z"}'`. Use unique IDs. Rebuild or wait for cache refresh and check `/writing`.
4. `reactions`: first show at least one GitHub, Threads or Redis update. Like it and check `/api/reactions?ids=note-1`, substituting the actual ID. No updates means no buttons.
5. `visitorCounter`: inspect `count` at `/api/visitors`. A random `site-visitor-id` is saved in localStorage. HyperLogLog estimates distinct IDs. Reloading usually does not add a visitor; unavailable storage makes the counter read-only. Clearing storage or switching devices may count twice. `VISITOR_COUNT_BASE` adds a nonnegative display offset without changing Redis. Legacy totals are not imported automatically.

For a gated API returning 404, check its flag and required variables. For 503 check service availability and matching database credentials. If reads work but writes fail check token permissions. For 429 wait before trying again.

### Guestbook extras and cache refresh

- **GitHub login:** Settings → Developer settings → OAuth Apps → New OAuth App. Use your live URL and callback `https://your-domain.example/api/auth/github/callback`. Set `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET`. Generate `GUESTBOOK_GH_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Login should return to the same page. Match the protocol, host and callback exactly; use a separate app for localhost.
- **Reply email:** Verify a sending domain in [Resend](https://resend.com/), create a sending key for `RESEND_API_KEY`, and set `RESEND_FROM` to an address on that domain. Leave a comment with your email and reply. Check inbox, spam and Resend logs. Remove mail settings to stop notifications.
- **Refresh writing:** Only for server automation, set a separate `REVALIDATE_SECRET`. From a trusted server POST to `/api/revalidate` with that value in `x-revalidate-secret`. Success returns `revalidated: true`; unset returns 404. Markdown changes still need deployment.

## Upgrading from v1.1.0

Back up content and settings. Extract the new ZIP separately and run the sample first. Bring over your posts, images, data and translations. Merge your custom values into the new `config.ts` and `theme.css` field by field. Keep the new switches, global layout CSS and font files. Regenerate project thumbnails. Set Redis credentials and any historical offset before re-enabling visitor counts. Never copy `.next` or `node_modules`.

Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build` and `npm start`. Check both languages, centered desktop layout, mobile overflow, light-mode contrast, project and article contents, preserved filters and disabled integrations. Verify a Preview deployment before promoting to production.
