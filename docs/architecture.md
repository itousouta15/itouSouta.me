# Template architecture

The Next.js App Router provides page and API boundaries. Customize public, serializable settings in `app/template/config.ts`; it is imported by both server and client components, so **never put credentials there**. `app/template/availability.ts` combines switches with server environment variables; server-rendered pages and API routes use it to keep disabled integrations hidden and return 404 before contacting upstreams.

Content lives in `app/data/` (typed entries split by domain) and `content/blog/*.md` (articles). When adding a project, its `slug` becomes `/projects/[slug]`; like categories likewise produce `/likes/[category]`. Keep identifiers URL-friendly. Sample images live in `public/assets/template/`; artwork can be replaced without changing component code.

`app/template/theme.css` owns dark/light design tokens. `app/globals.css` contains common layout, animations and feature sections; article-only styles live in `app/components/writing/writing.css`. UI components live in feature folders (`home/`, `projects/`, `likes/`, `writing/`, `guestbook/` and `chrome/`). The site title, metadata, feeds, manifest, sitemap and JSON-LD consume the same config, rather than duplicating author information.

The default configuration turns off optional network calls, KV writes, social polling, OAuth and notifications. Toggle features individually and supply credentials via the host's environment variables. `publicApi` only controls the API index page; search/RSS and content endpoints may remain available to the site itself. Validate both a no-credentials build and any integrations you enable using the commands in the README.

## English site

Traditional Chinese keeps its original URLs and the English site lives under `/en` (`/en/about`, `/en/projects/{slug}`, `/en/writing/{slug}`, and so on).

- Each language has its own root layout through route groups: `app/(zh)/` for Chinese pages and `app/(en)/` for English pages under `/en`. Both render `app/RootDocument.tsx`, so the server HTML already carries the right `<html lang>`. Each group has a catch-all page that turns unknown URLs into that language's 404 page.
- `app/lib/i18n.ts` maps paths between languages (`localizePath`, `stripLocale`, `counterpartPath`). The header switch keeps the same page, query and hash.
- Page bodies live in `app/views/*`; the Chinese and English routes are thin wrappers that pass `locale`.
- English text for the sample data lives in `app/data/en/`, keyed by project slug, like category and item title, link URL, and `title|org` for experience. Entries without a translation fall back to the Chinese text.
- English text for the site settings lives in `site.en` inside `app/template/config.ts`.
- English articles are Markdown files in `content/blog/en/<same filename>.md` with only `title`, optional `description`, `categories` and `tags` in the front matter. Untranslated articles show the Chinese text under `/en` with a notice.
- The guestbook uses the Chinese path as its thread key, so both languages share one thread.
- `npm run test:i18n` checks path mapping and that every project, favorite, link, experience entry and article has English text.
