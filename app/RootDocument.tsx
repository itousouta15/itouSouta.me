import { preload } from "react-dom";
import { Analytics } from "@vercel/analytics/react";
import { LINE_SEED_PRELOAD } from "./line-seed.generated";
import "./line-seed.generated.css";
import "./globals.css";
import "./template/theme.css";
// 文章專用的 writing.css 與 KaTeX 只在文章頁載入（見 WritingViews.tsx）
import "./components/writing/writing-shared.css";
import "./components/chrome/interactive-effects.css";
import ThemeProvider from "./components/ThemeProvider";
import Header from "./components/chrome/Header";
import Footer from "./components/chrome/Footer";
import PageTransition from "./components/chrome/PageTransition";
import DeferredMount from "./components/chrome/DeferredMount";
import SiteLoader from "./components/chrome/SiteLoader";
import CommandPalette from "./components/command-palette/CommandPalette";
import GravityModeLoader from "./components/easter-eggs/GravityModeLoader";
import SmoothScroll from "./components/chrome/SmoothScroll";
import SquirclePolyfill from "./components/chrome/SquirclePolyfill";
import { NowPlayingProvider } from "./components/status/LanyardCards";
import NowPlayingBar from "./components/status/NowPlayingBar";
import NoiseOverlay from "./components/chrome/NoiseOverlay";
import WatercolorSelection from "./components/chrome/WatercolorSelection";
import ServiceWorkerRegistration from "./components/chrome/ServiceWorkerRegistration";
import GuestbookSection from "./components/guestbook/GuestbookSection";
import ChapterNavigation from "./components/chrome/ChapterNavigation";
import SkipLink from "./components/chrome/SkipLink";
import { HTML_LANG, type Locale } from "./lib/i18n";
import { features, site } from "./template/config";
import { available } from "./template/availability";
import {
  SITE_URL,
  SITE_TITLE,
  SITE_DESCRIPTION,
  SITE_DESCRIPTION_EN,
} from "./lib/seo";

/** 兩個語言各自有根 layout（見 app/(zh)、app/(en)），共用這份 <html> 內容，
    讓伺服器端輸出的 lang 就是正確的。 */
export default function RootDocument({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const description = locale === "en" ? SITE_DESCRIPTION_EN : SITE_DESCRIPTION;
  // LINE Seed 第 0 片每頁都會用到：不等 CSS 解析、排版算出用字才開始抓
  for (const href of LINE_SEED_PRELOAD)
    preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={HTML_LANG[locale]} suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint to avoid a dark→light flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
  var t=localStorage.getItem('theme');
  if(t!=='light'&&t!=='dark')t='dark';
  document.documentElement.setAttribute('data-theme',t);
}catch(e){}})();`,
          }}
        />

        {/* Reveal the splash once the document is parsed. The loader only
            covers FOUC and the theme is already applied above, so there is no
            reason to wait for React hydration: the slide runs in parallel with
            hydration (Lighthouse 量到的 LCP render delay 有 ~2s 都卡在這裡）。
            時序分成三段，還原「遮罩先滑走、header 才掉下來」的進場節奏：
              1. 雙 rAF   → site-loading（等首幀畫完才上毛玻璃 blur，避開黑閃）
              2. DCL+300  → site-revealing（遮罩開始上滑，450ms）
              3. DCL+750  → site-revealed（header 進場、捲動解鎖）
            DOM 解析完後多停 300ms，讓遮罩不會閃一下就消失。 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
  function add(c){try{document.body.classList.add(c);}catch(e){}}
  function has(c){try{return document.body.classList.contains(c);}catch(e){return false;}}
  requestAnimationFrame(function(){requestAnimationFrame(function(){add('site-loading');});});
  function schedule(){
    if(document.readyState!=='loading'){setTimeout(function(){add('site-revealing');setTimeout(function(){add('site-revealed');},450);},300);}
    else document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){add('site-revealing');setTimeout(function(){add('site-revealed');},450);},300);});
  }
  schedule();
  setTimeout(function(){if(!has('site-revealing'))add('site-revealing');if(!has('site-revealed'))add('site-revealed');},2000);
})();`,
          }}
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`${SITE_TITLE} 文章`}
          href="/writing/feed.xml"
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`${SITE_TITLE} articles (English)`}
          href="/en/writing/feed.xml"
        />
      </head>
      <body>
        {/* Describe the site and its author using one configurable identity. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  url: SITE_URL,
                  name: SITE_TITLE,
                  alternateName: site.author.aliases,
                  inLanguage: HTML_LANG[locale],
                  description,
                  publisher: { "@id": `${SITE_URL}/#person` },
                },
                {
                  "@type": "Person",
                  "@id": `${SITE_URL}/#person`,
                  name: site.author.name,
                  alternateName: site.author.aliases,
                  url: SITE_URL,
                  image: `${SITE_URL}${site.avatar}`,
                  description,
                  sameAs: site.socials.map(({ href }) => href),
                },
              ],
            }),
          }}
        />
        <ThemeProvider>
          <NowPlayingProvider enabled={available.spotify || available.discord}>
            <SkipLink />
            <SiteLoader />
            <Header />
            <main className="main" id="main" tabIndex={-1}>
              <PageTransition>{children}</PageTransition>
              {/* 留言板：每一頁的內容底下都有，滾到頁底才載入 Waline */}
              {available.guestbook && <GuestbookSection />}
              <ChapterNavigation />
            </main>
            <Footer showVisitors={available.visitorCounter} />
            <DeferredMount name="backToTop" />
            <CommandPalette />
            <GravityModeLoader />
            <SmoothScroll />
            <SquirclePolyfill />
            <NoiseOverlay />
            <DeferredMount name="konami" />
            <DeferredMount name="confetti" />
            <DeferredMount name="scrollReveal" />
            {(available.spotify || available.discord) && <NowPlayingBar />}
            <ServiceWorkerRegistration />
          </NowPlayingProvider>
        </ThemeProvider>
        {features.watercolorSelection && <WatercolorSelection />}
        {features.vercelAnalytics && process.env.VERCEL === "1" && (
          <Analytics />
        )}
      </body>
    </html>
  );
}
