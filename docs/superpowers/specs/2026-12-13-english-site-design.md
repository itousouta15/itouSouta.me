# English version of itouSouta.me

## Scope

Keep Traditional Chinese at the existing URLs and add English under `/en`.
Translate the public interface and authored content for the homepage, About,
Experience, Favorites, Links, Projects, Writing, and API documentation. Include
the existing English résumé in the site-wide switch. Translate the existing
published Markdown articles in full, preserving original identifiers, code,
math, and media. Keep user comments, external service data, names, and titles
without an established English name in their original form.

## Routes and language switching

The English homepage is `/en`. Main pages and detail routes have corresponding
English paths, such as `/en/projects`, `/en/projects/{slug}`, and
`/en/writing/{slug}`. Keep `/resume/en` as the English résumé's canonical URL.
Desktop and mobile navigation link to the equivalent page in the other language,
including project, collection, and article details. Keep applicable search and
filter parameters; a direct link always opens in its URL's language. No forced
redirect based on browser preferences.

Use server-rendered routes with language-aware shared components and reuse the
existing styles, data fetching, and interaction logic. This keeps both versions
linkable and indexable without maintaining a separate copy of the entire app.
Use locale-specific navigation, dates and accessibility labels, with language
metadata for screen readers and search engines.

## Content and existing features

Keep English copy alongside the existing content sources and match localized
entries using stable slugs or keys. Store English article Markdown separately
from the Chinese originals while inheriting shared publication metadata and
visibility. Future articles without translations should be marked as Chinese
originals in English discovery and link to the original page. Unlisted articles
remain unlisted in both languages.

Localize on-site search, filters, empty and error states, and guestbook controls.
Use the same guestbook threads for both languages of a page; existing comments
stay with their original content. Preserve current API URLs, response contracts,
legacy redirects, and Chinese RSS. Provide English article RSS for translated
posts. Include corresponding canonical URLs and language alternates in metadata
and sitemap entries where both versions exist.

## Verification

Check that Chinese URLs and legacy redirects still work. Verify English routes
and counterpart switching on desktop and mobile, including detail pages and
active filters. Check article visibility, preserved Markdown rendering, localized
search, shared guestbook threads, RSS, and metadata. Run the project's format,
type, lint, feature, blog, and production build checks.
