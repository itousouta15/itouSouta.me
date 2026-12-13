export const PROJECTS_EN_B: Record<
  string,
  {
    title: string;
    desc: string;
    content?: string;
    screenshots?: { alt: string; caption?: string }[];
  }
> = {
  itousandbox: {
    title: "itouSandBox",
    desc: "A Linux judging sandbox built from scratch",
    content: `## Overview

**itouSandBox / sandbox-runner** is a Linux judging sandbox I built for itouOJ. Its core is written in **C**, and it compiles and runs user-submitted programs inside a restricted environment. It handles all C, C++, Python, and JavaScript submissions and test runs on the production site, replacing the Piston evaluation service that was used before.

## Three Layers of Isolation and Limits

- **Linux namespaces**: isolate the file system, processes, and other system resources a program can see.
- **cgroup v2**: limits memory and process count, and can clean up the whole job group on timeout or stop.
- **seccomp-bpf**: uses a different syscall allowlist for each language to control what the program can do while running.

Isolation, privilege dropping, capability removal, and applying the allowlist all follow a fixed initialization order. C/C++ compilation also happens in its own sandbox, and a fresh jail is created for every test case run.

## Judging Service and Interactive Execution

The HTTP service keeps the main fields of Piston's execution interface so that the OJ can plug in easily. C/C++ supports reusing compile results through a compiled handle, so multiple test cases for the same source code don't need to be compiled again; standard input, output, and error are multiplexed to keep the pipes from waiting on each other.

The desktop Terminal calls the same jail through a separate interactive service. It keeps the program running and supports line-by-line input, EOF, stopping, and cleanup on disconnect. Java no longer accepts new submissions, but its history is still kept in the OJ.

## Verification and Trade-offs

The allowlists are tuned against actual programs and syscall traces, and verified with historical submission replays, isolation checks, resource-limit checks, and interactive service tests. Heavy input in Python and the threading needs of Node.js are very different from a simple Hello World.

For example, Node.js needs thread-related calls to be allowed, so process creation can't be restricted by seccomp alone; the cgroup process-count limit has to constrain it as well. The point of this project is to fit the needs of different languages into one execution boundary that is easy to understand and test.`,
  },
  itoumd: {
    title: "itouMD",
    desc: "A modern Markdown viewer for mobile devices",
    content: `## Overview

**itouMD** is a Markdown reading and editing app built with **Flutter / Dart**. It integrates **HackMD** and GitHub so you can keep reading, editing, and syncing documents on your phone. The home, cloud, and settings areas each have their own tab, and opening a document brings up a full-screen reading / editing interface.

## Reading and Editing

- Supports **GitHub Flavored Markdown, LaTeX, HackMD containers, tables of contents, and GitHub-style alert blocks**.
- Code blocks come with syntax highlighting, line numbers, and a copy button; images can be enlarged and pinch-zoomed.
- You can create a new document, paste text, open a local file, or fetch content from a GitHub, Gist, or HackMD URL.
- The editor has a formatting toolbar, scroll-synced line numbers, and list continuation; after you finish editing, it returns you to the matching reading position.
- Supports saving files, adjusting the reading font and font size, custom fonts, and separate color settings for light and dark themes.

## Cloud Sync and Conflict Handling

HackMD lets you browse personal and team notes, and caches the list and contents for offline reading. Before writing back, it compares versions, merges remote changes through a **three-way merge**, and then lets you resolve conflicts one by one; after syncing, there is also a short-lived undo option.

GitHub uses **OAuth Device Flow** for sign-in. You can open a repository's README directly and write your edits back to the file. Before writing, it checks the file SHA to detect version changes, and conflicts go through the same merge flow.

## AI Assistant and Collaboration Experiments

The AI assistant offers shortcut commands such as polishing, translating, and summarizing, plus multi-turn streaming chat. It includes the document and your selection as context, and shows a diff preview before anything is applied. You can use the built-in quota or configure your own OpenAI-compatible endpoint.

There is also a **Yjs / CodeMirror local collaboration prototype**: the browser side uses real-time CRDT collaboration, while the Flutter side keeps offline drafts and syncs manually through version checks and three-way merge. This prototype has its own collaboration rooms and is not connected to HackMD or GitHub.

## Challenges

Markdown on a phone is more than turning text into a rendered view: I also had to handle scrolling in long documents, math and container syntax, mapping edit positions, and changes to cloud versions. The project separates Markdown conversion, diff computation, source fetching, and sync services; the merge algorithm uses a custom Myers diff and three-way merge, verified with unit tests.

Android ships a properly signed APK with in-app updates; iOS / iPadOS currently ships preview builds that you need to re-sign yourself.`,
    screenshots: [
      { alt: "Screenshot of the promotional website" },
      { alt: "Rendering features showcase" },
      { alt: "Editing features showcase" },
      { alt: "Cloud features showcase" },
      { alt: "Customization features showcase" },
    ],
  },
  "verify.scaict.org": {
    title: "SCAICT Certificate Verification System",
    desc: "A web system for verifying the authenticity of certificates issued by SCAICT",
    content: `## Overview

The **SCAICT Certificate Verification System** is built on SCAICT's certificate numbering rules. Recipients and verifiers can use a certificate number, a verification link, or a QR Code to confirm the certificate's category, issue date, and current status.

## Verification and Digital Copies

The verification page shows a status such as **valid, revoked, or reissued**, and the holder's name is displayed masked. For valid certificates that have a digital copy, there is also a password download section: holders enter the personal password they received at issuance to download their own PDF.

## Static Site and Data Processing

It currently uses **Astro**. At build time it reads the Google Sheets registry and generates a static page for each entry, then deploys to GitHub Pages. Name masking and removal of non-public fields happen as soon as the data is fetched, so full names are never written into the site's build output.

Verification URLs use opaque codes generated from the certificate number and a private key; the home page finds the matching page through a hash index of the numbers. The site also handles legacy verification links, so certificates that were already printed still connect to the new URL format.

## How PDFs Are Delivered

The build step fetches PDFs from a private Google Drive and encrypts each one with that certificate's password; the site publishes only the ciphertext. After the holder enters the password, the browser decrypts it locally with **Web Crypto, PBKDF2, and AES-GCM**, and the password is never sent to the site's server.

Data updates trigger a rebuild through pushes, manual runs, or a schedule, so that issuance, revocation, and reissue statuses in the registry are reflected on the public verification pages.`,
  },
  "115-summer-camp": {
    title: "115-summer-camp",
    desc: "Official website for SCAICT 2026 Summer Camp",
    content: `## Overview

The **SCAICT 115 Summer Camp website** is the introduction and information hub for SCAICT's 2026 summer event. Built with **Vite / React**, it organizes the courses, instructors, schedule, team, and registration details into an event site that you can skim quickly first and then dig into.

## How Event Information Is Presented

- **Courses and instructors**: introduces the four-day course lineup, from Go syntax and the Telegram API to a team hackathon.
- **Schedule and registration**: gathers the timeline, pricing plans, lodging, and notes in one place, then links to KKTIX for registration.
- **Team and clubs**: introduces the staff, partner clubs, and supporting organizations.
- **Event highlights**: uses photos, results from past editions, and participant feedback to show what the event is really like.

## Connecting the Home Page and Detail Pages

The home page is a long page with section-based navigation, while courses, team, clubs, and photos each have a detail page. Detail pages are lazy-loaded, and going back to the home page returns you to the matching section so visitors can pick up where they left off.

The visual style uses a dark background, warm accent colors, and large photos, with different information density for desktop and mobile; for example, registration plans are compared in a table on desktop and become cards on mobile.

## Build and Deployment

The repository provides Docker, GitLab CI, and platform service configuration, and starts the frontend on the port assigned by the deployment platform. Site content is organized separately from page components, which makes it easy to keep updating as event details change.`,
  },
  wintercamp2026: {
    title: "WinterCamp2026",
    desc: "Official website for SCIST x SCAICT 2026 Winter Camp",
    content: `## Overview

The **SCIST × SCAICT 2026 Joint Winter Camp website** is an event site that kaiyasi, Maxhu787, and I built together. It gathers the courses, schedule, registration fees, staff, and photos from past events, so participants can get to know the camp from a single entry point.

## Event Information and Navigation

The home page presents the main visual, introduction, courses, schedule, team, and partner clubs; courses, photo album, fees, the full team, and the admitted list each have their own detail page.

Team data supports grouping and role ordering, and partner clubs are shown in a continuous carousel that also handles pause interactions for mouse and touch. The pages adjust their content and navigation to mobile screen sizes.

## Separating Data from Layout

Staff, partner clubs, the schedule, albums, and FAQs are kept in JSON files, so maintaining content doesn't require editing entire pages. The home page shows only a summary, and the detailed data is presented on the corresponding pages.

## Technology and Image Processing

The project uses **Next.js 16, React 19, Tailwind CSS, Framer Motion, and Lenis**, which handle pages, styling, and motion interactions respectively.

The album also has a build-time image pipeline that turns the source photos into WebP / AVIF in multiple sizes, so the frontend can load images according to screen size and fit the static-export deployment.`,
  },
  itoucards: {
    title: "itouCards",
    desc: "A business card showcase page made with plain HTML / CSS / JavaScript",
    content: `## Overview

**itouCards** is a small project that shows the front and back of physical business cards on a web page. It is made with **HTML, CSS, and vanilla JavaScript**, and lets you switch between my personal card and the SCAICT card.

## Card Interactions

- **Click to flip**: view the front and back of the card; Enter or Space also works.
- **Tilt and glare**: as the cursor moves, the card tilts with its position and the surface sheen changes with it.
- **Idle rotation**: when there is no input, it switches to a spinning display, and returns to tilt interaction once the cursor comes back.
- **Zoom**: use the scroll wheel on desktop or a two-finger pinch on touch devices to resize.
- **Keyboard controls**: arrow keys adjust the angle, and the tabs also support left / right keys to switch.

## Implementation Details

The card's aspect ratio is derived from the image, so there's no need to hard-code a layout for every set of assets. The front and back are loaded before being shown, and a status is displayed if loading fails; switching cards also resets the flip and tilt, so the interaction doesn't carry over the previous card's position.

CSS handles the 3D transforms and visual styling, while JavaScript manages loading, animation state, and interaction feedback. The whole site needs no build tools, and can be opened directly in a browser or deployed to a static host.`,
  },
  tesiis: {
    title: "TESIIS Taiwan Emergency Shelter Map",
    desc: "An integrated lookup for shelter facility information during disasters",
    content: `## Overview

**TESIIS** is a map tool for finding emergency shelters across Taiwan. It grew out of the work of Team 30 at the 2025 Taipei Codefest TownPass Micro-service Hackathon, and is now maintained by me and twcat0503.

The project has been reorganized into an independently deployable **Flutter Web + Dart Shelf API**, with no dependency on the TaipeiPASS SDK, login state, or a Google Maps API key. Beyond finding nearby facilities, it adds favorites, offline data, and family evacuation preparation features.

## Finding Nearby Shelters

- Search by name, address, county / township, and category, and see the nearest facilities.
- Markers are loaded in clusters based on the map viewport and zoom level, which reduces how much data is loaded at once.
- Without GPS, you can long-press, right-click, or pick a location to look things up for family members elsewhere.
- Details include the address, phone number, coordinate source, and quality information; you can copy the data or open an external map for navigation.
- The base map uses the NLSC WMTS and can switch between electronic, terrain, and orthophoto layers.

## Preparation and Offline Use

You can favorite facilities, create groups and private notes, compare candidate locations, or share a single facility through a link and QR Code. The family plan lets you organize primary / backup meeting points, emergency contact information, and a preparation checklist, and generates an evacuation card that can be saved offline and printed.

Users can download a full district's data package and keep searching, filtering, clustering, and computing distances on their device; the Web version also has a build process for offline startup resources. The interface offers a compact list, large-text mode, and light / dark themes to suit different situations.

## Regional Disaster Information

The alert feature connects to **official NCDR Atom / CAP announcements**. You can look up by county / township, save areas you follow, view announcement updates, cancellations, and expiry status, and then go back to the map to find facilities in that area.

If the deployment is configured with TDX credentials, facility details can also show nearby bus, TRA, and THSR stops; this is optional extra information, and the main map lookup still works without it.

## Data Quality and Service Architecture

The main points come from the **Ministry of the Interior's National Fire Agency shelter data**. The backend handles normalization, coordinate checks, and runtime caching, and when the upstream source fails or returns an abnormal count, it falls back to the verified nationwide snapshot in the repository. The coordinate source and precision are shown as well, so users can understand what the data behind a map marker represents.

The site integrates the frontend, API, and Nginx with Docker Compose. CI covers Dart / Flutter checks, tests, Web builds, and browser end-to-end verification, along with periodic data and service health checks.`,
    screenshots: [{ alt: "Screenshot of the TESIIS home page" }],
  },
  "townpass-care-assistant": {
    title: "TownPass Care Assistant",
    desc: "Find accessibility facilities and reach Taipei Pass services by voice or text. Honorable Mention at the 2026 TownPass Micro-service Hackathon.",
    content: `## Overview

 **Care Assistant (用得了：城市通安心助手)** , an **Honorable Mention at the 2026 Taipei Autumn Codefest · TownPass Micro-service Hackathon**.

City services are sometimes not hard to find so much as hard to reach: too many entry points, text that is too small, or forms that are hard to fill in. We put an assistant inside the TownPass app so that seniors, people with disabilities, and caregivers can speak, type, or tap a suggestion to look up nearby facilities or find the entry point for the service they need.

## What It Can Do

- Uses Taipei City open data to find nearby accessible restrooms, priority parking for people with disabilities and pregnant women, and real-time YouBike availability, and shows the data source and time.
- Before going to Taipei Pass services such as paying a water bill, it can first confirm which fields to fill in; the assistant never submits a form on the user's behalf.
- Supports voice input, read-aloud, haptic feedback, and font sizes up to 200%. In an emergency, it shows help hotline numbers that can be dialed directly.

## Technology and Open Source

The assistant interface uses **Vue 3 and TypeScript**, and is integrated into the **Flutter** TownPass app through a WebView. Inside the Android app, the language model runs on the phone, so conversations are never sent to a cloud model. The cover image is from the browser rule-simulation mode, but the queries still use real open data.

A cleaned-up post-competition version is on GitHub; the full development history is kept in the [team's original repository](https://github.com/Twcat0503/2026_taipei_codefest).`,
  },
};
