export const PROJECTS_EN_A: Record<
  string,
  {
    title: string;
    desc: string;
    content?: string;
    screenshots?: { alt: string; caption?: string }[];
  }
> = {
  yetanotherbusapp: {
    title: "YetAnotherBusApp",
    desc: "A modern cross-platform app for real-time bus tracking",
    content: `## Why I built it

The worst part of waiting for a bus is not knowing whether it has actually arrived. Before leaving home you want to know how long you still have to wait; at the stop you want to know where the bus is right now; and when transferring you have to look up the next route all over again. These are everyday needs, and they should be quick to answer.

We wanted to build a bus lookup tool that is **open source, highly customizable, clean to look at, and cross-platform**. It brings routes, stops and real-time information together in one place, making it more intuitive to check on a bus and letting people who ride every day use it their own way.

## About the project

**YetAnotherBusApp (YABus)** is a cross-platform bus tracking app built with Flutter and Dart. It uses transportation data from the **TDX (Transport Data eXchange) service** to provide route search, stop lookup, bus positions and estimated arrival times.

Besides Android and iOS, it also runs on Windows, macOS, Linux and the Web. When you need to check a bus in a pinch, you can simply open the [web version](https://busapp.avianjay.sbs/).

## What you can do with it

- **Search routes and stop names**: Look up bus routes or stops from a single search box without switching modes; it supports Chinese and English stop names, as well as common variant spellings such as 台／臺.
- **Check real-time status**: See estimated arrival times, current vehicle positions and departure status, both before leaving home and while waiting.
- **Save favorite routes**: Add the buses you take for commuting or school to your favorites and jump to them from a personalized home page.
- **Understand routes on a map**: Route visualization and bus positions show how vehicles relate to stops; the map also supports rotation and returning to north-up.
- **Find a bus by stop name**: Without granting location permission, you can still type a stop name near your destination and find matching stops and route directions.

## Interface and experience

The interface uses **Material Design 3**, with dark mode and responsive layouts so that phones, desktops and browsers each fit their own screen sizes.

We want the home page to put frequently used information first, search results to clearly separate directions and stops, and a found route to lead straight into its live view. From opening the app, to finding the bus, to deciding when to leave, we try to keep every step easy to understand.

## Data lookup and connection handling

Stop search prefers offline data already on the device; the web version, or devices that haven't downloaded the database, can still look up stops through online search. Cross-region online queries are merged into one request, and if some regions fail to return data, the other results are still kept and a retry option is offered.

## Tech and open source

The project uses **Flutter/Dart** to maintain the cross-platform interface and is open source, so feature discussions, bug reports and code changes can continue within the community. You're welcome to raise usage questions or feature suggestions on GitHub, or to join the development.`,
    screenshots: [
      { alt: "Real-time bus tracking" },
      { alt: "Many styles, highly customizable" },
      { alt: "More than buses, multiple choices" },
      { alt: "Every bus, all in one place" },
    ],
  },
  "scaict-uwu": {
    title: "SCAICT-uwu",
    desc: "SCAICT-uwu: the SCAICT Discord bot",
    content: `## About the project

**SCAICT-uwu** (nicknamed "中電喵", the SCAICT cat) is an interactive bot living in the SCAICT Discord community, developed and maintained together by community members. It ties together daily activities, mini-games and a points shop, letting members take part in the community through commands and dedicated channels.

## What you can do in the community

- **Daily charge**: Use /charge in the designated channel to claim power points, which are the foundation for later interactions and redemptions.
- **Channel activities**: Activities like guessing colors and counting let members join in together beyond just chatting.
- **Points and shop**: Spend your accumulated power points on items such as stickers and USB drives; physical redemption follows the community's event arrangements.
- **Game entrance**: With tickets you can join interactions such as the slot machine, extending the bot's commands into a web service.

## Tech and service integration

The bot is written in **Python**, with a **Flask** web app powering the SCAICT shop and **MySQL** storing the data. The Discord channels, the bot and the shop each handle a different point of interaction, together forming SCAICT's points and activity system.

This is a project that the community keeps collaborating on, and its features evolve together with real events. To try it out, start from the [SCAICT Discord](https://dc.scaict.org).`,
  },
  "scaict-github-io": {
    title: "SCAICT.github.io",
    desc: "The official SCAICT website",
    content: `## About the project

The **official SCAICT website** was built together by members of SCAICT's third term, and serves as the community's public introduction and information portal. The project is handcrafted with **HTML, CSS and JavaScript** and can be deployed directly as a static site.

## Content and frontend maintained separately

The site's data lives in a separate [website-data](https://github.com/SCAICT/website-data) repository, while the frontend handles layout and interaction. This lets updates to announcements and site content be handled separately from visual and code changes, and makes it easier for different members to maintain it together.

The repository sets up workflows for content updates and frontend deployment, continuously presenting the data the community compiles on the public website.

## Implementation notes

This project builds the overall look and interaction with plain web technologies and no frontend framework. From page structure and styling to content loading, everything can be traced directly in the source code, which suits handing it over to multiple maintainers while keeping the simplicity of static deployment.`,
  },
  "west-link-tree": {
    title: "NCHU West Dorm | Dormitory Services Quick Access",
    desc: "Quick access to dormitory services for NCHU's West Dormitory",
    content: `## About the project

The **NCHU West Dorm Quick Access** page gathers the network and housing services that residents use most onto a single page. The home page organizes information around "what I want to do," so users can start from the need in front of them and find the matching service without first remembering the name of each system.

## Common services

- **Find documentation**: Open the built-in Wiki to read about the dorm network, housing and frequently asked questions.
- **Set up the dorm network**: Go to the device registration portal to handle network setup when first moving in.
- **Check network traffic**: Link to the dorm network usage ranking to see usage status.
- **Report problems**: Find network problem reports and handling instructions by building.
- **Look up housing info and rules**: Go to the official information and rules pages of the Housing Services Division.

## Site architecture

The site is built with **Astro**, with the documentation section using **Starlight**. The titles, descriptions, links and order of each home page section are kept in JSON data files, while documentation is maintained in Markdown/MDX, giving the entry page and the fuller how-to guides each a fitting place.

Motion effects use **GSAP** and adjust to the reduced-motion preference. The page is designed with progressive enhancement, keeping content and links as the core of the service.`,
  },
  "itousouta.me": {
    title: "itousouta.me",
    desc: "This is the place www",
    content: `## About the project

**This is the very site you're looking at right now.** It puts my projects, writing, activity history, favorites and friend links in one place, and also leaves room for live status and interactions, so a personal website can keep updating along with daily life.

## Content and live data

- **Personal status**: Shows my Discord status through Lanyard, with the music I'm playing fetched directly from Spotify first.
- **Writing**: Collects technical articles and life notes, with full-text search, tags and month filtering.
- **Things I like**: Organizes novels, manga, anime, VTubers and songs I often listen to on Spotify, keeping my own ratings and thoughts.
- **Project pages**: Introductions laid out in Markdown, with multi-image galleries, search and individual shareable URLs.
- **GitHub contribution graph**: A real-data, interactive calendar where a snake dynamically finds its path across the contribution cells.

## Visitors can take part too

The home page has a word cloud where you can leave an impression word, and the bottom of each page has a comment board with threaded replies. You can sign in with GitHub to comment, and if you leave an email you'll get a reply notification. Articles also have a like button, and the site keeps a quick search and a few Easter eggs to explore.

## Tech and maintenance

The site uses **Next.js App Router, React, TypeScript and plain CSS**, with data coming from Vercel KV, GitHub, Spotify and Lanyard, and reply notification emails handled by Resend.

Hand-curated data and external services are handled in separate layers; when credentials are missing or a source is temporarily down, each section falls back or shows an understandable state. Light and dark themes, keyboard navigation, mobile layouts and reduced-motion support are the shared interaction foundation of the whole site.`,
  },
  "thjcc-website": {
    title: "THJCC Official Website",
    desc: "Official website of THJCC, the 4th Taiwan High School Joint Cybersecurity Competition",
    content: `## About the project

The **THJCC official website** is the standing information portal of the Taiwan High School Joint Cybersecurity Competition. It currently uses the 4th edition's key visual to present the competition's philosophy, organizing team, supporting organizations and ways to cooperate. I was responsible for the site's design, development and subsequent maintenance.

## Site content

- **About THJCC**: Introduces the purpose of the competition and its student-led direction.
- **Organizing team**: Lists members, roles and concurrent positions by group; click an avatar to see their self-introduction and social links.
- **Partners**: Presents organizers, co-organizers and partners, with intro pop-ups and links to their official websites.
- **Sponsorship**: Explains what resources are used for, the ways to support (funding, goods, technical help and so on), and the process for getting in touch by email.

The home page gives a summary of each section, while the full content lives on four subpages — About, Team, Partners and Sponsorship — so visitors can share specific information directly.

## Design and interaction

Tablet and mobile versions were extended from the Figma desktop design, keeping visual elements such as the dark background, the metallic logo and asymmetric cards. The main logo shrinks and moves into the intro section as you scroll, and the hats on member avatars hide an Easter egg that can be dragged and operated by keyboard.

Member and organization pop-ups support Esc, focus trapping and focus restoration after closing; on mobile and in reduced-motion mode, scrolling and animations are adjusted accordingly.

## Tech and content maintenance

The site is built with **Next.js App Router, React, TypeScript and plain CSS**. Content lives in typed data files, with no dependency on a database or external API at startup. Member, partner and sponsor information can be updated separately, reducing the maintenance burden each time the event changes.`,
  },
  "sitcon-2027-cfp": {
    title: "SITCON 2027 CFP",
    desc: "SITCON 2027 CFP",
    content: `## About the project

The design mockups for the SITCON 2027 CFP (Call for Proposals) website. You can view them through the Figma link on the right.`,
  },
  itouslides: {
    title: "itouSlides",
    desc: "A public slide showcase built with Astro + Slidev",
    content: `## About the project

**itouSlides** is a public collection site for slide decks built with **Astro and Slidev**, organizing scattered presentations into a site you can browse, categorize and share.

The slides themselves and the site frontend are maintained separately: Slidev handles the content and presentation of each deck, while Astro provides the collection home page, layout and navigation.

## Showcase and organization

- The home page lists the slide data and offers a central place to browse.
- Filter by category to find related topics without digging through decks one by one.
- Dark mode is supported, keeping the slide list consistent with the site's look.
- To add a deck, put its content in the slides directory and update the corresponding data, and it joins the showcase flow.

## How it's built

The build script first processes the Slidev decks and generates data, and then Astro outputs the production site. The result can be deployed to static hosting, and the repository also provides configuration for Cloudflare Workers / Static Assets.

This gives adding slides, adjusting the site's visuals and deployment each a clear entry point, and makes it easier to keep accumulating new talks.`,
  },
  itouoj: {
    title: "itouOJ",
    desc: "My Online Judge",
    content: `## About the project

**itouOJ** is a self-hostable Online Judge that puts **programming practice, code reading, CTF practice, contests and courses** under a shared account system. Users can practice problems, write code, and browse submissions and editorials, while problem setters can organize the problem bank, schedule courses and host contests.

The site uses **Next.js 16, React 19 and TypeScript**, with **SQLite/Prisma** storing the problem bank, accounts and submissions; compiling and running code is handled by a custom-built Linux sandbox. You can use the [live site](https://oj.itousouta.me) directly, or follow the GitHub documentation to deploy your own.

## Practice and problem solving

- **Programming**: Supports C, C++, Python, JavaScript and Meow++ (喵++), with Markdown/math problem statements, sample test cases, subtask scoring, submission history and leaderboards.
- **Online editor**: Uses CodeMirror 6, so you can write code, test samples and submit on the problem page. On desktop you can drag to resize the problem and code panes; on mobile there is a dedicated editing interface with a symbol keyboard bar.
- **Account draft sync**: Each problem and each language has its own draft, which syncs between the website and the Android app; offline, drafts are saved on the device first, and when versions differ the user chooses which one to keep.
- **Interactive Terminal**: On desktop you can type line by line and see output in real time, supporting C, C++, Python and JavaScript, with the ability to send EOF or stop the run.
- **Code reading**: Practice reading code through multiple-choice questions, with instant answer checking, explanations, set progress and review history, handled separately from regular code submissions.
- **CTF practice**: Provides problem categories, attachments, flag submission, solve records and a scoreboard; some Web challenges even come with small practice sites you can interact with directly.

## Contests, courses and administration

Contests support **ICPC/IOI scoring, scoreboard freezing and reveal, join codes, language restrictions and PDF problem sets**. Courses can organize problems into a learning progression, making it easy to keep practicing and track solving progress.

The site also has discussions, editorials, announcements, in-site messages and profiles. The admin panel can review problem proposals and manage problems, CTFs, contests, courses and users, so setting problems, running events and day-to-day maintenance can all be done on the site.

## Custom judging and sandbox

Official submissions first enter a judging queue, are picked up by a worker, and then handed to **sandbox-runner** to execute. The sandbox uses **Linux namespaces, cgroup v2 and seccomp** to isolate the execution environment and limit resources and system calls; the interactive Terminal is kept connected for input and output by a separate interactive service.

Meow++ is integrated into the Node sandbox through a **WebAssembly build of its C++ core**, reusing the existing execution flow. New Java submissions are no longer accepted, but past submission records can still be viewed.

Judging also supports workers on other hosts picking up jobs through leases, with heartbeats, expired-lease reclamation and idempotent result writes to handle worker interruptions and retries.

## Mobile and offline contests

The **Android app** loads the website using Capacitor, providing a mobile editor, tabbed navigation and native notifications, and shares accounts and drafts with the site.

There is also a separate **Windows submission client** that lets contestants write code, save drafts and submit during offline contests, uploading later once the connection is restored. The Android app and the Windows client are available from [GitHub Releases](https://github.com/itousouta15/itouOJ/releases).

## Challenges

A judging system has to handle more than whether the answer is right. A submitted program may hang, exhaust memory, or try to access resources it shouldn't; compiling, official judging, sample testing and interactive execution each have different resource needs and lifecycles.

So besides sandbox isolation, I also had to handle job scheduling, timeouts, retries and result writing, so the service can keep processing submissions after an interruption. After adding code reading and CTF, I also had to keep the records, scores and leaderboard rules of the different problem types clearly separate. These behind-the-scenes parts are what keep the whole system usable over time.`,
    screenshots: [
      {
        alt: "The itouOJ submission client showing problem selection and code submission",
        caption:
          "Submission client: choose a problem, write code and submit it for judging.",
      },
      {
        alt: "The itouOJ web version showing problem content",
        caption:
          "Web version: browse problems, view test cases and submission history.",
      },
    ],
  },
};
