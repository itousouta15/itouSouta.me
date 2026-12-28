import { createRequire } from "node:module";
const articleRoutes = createRequire(import.meta.url)(
  "./content/blog/redirects.json"
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.scdn.co", pathname: "/image/*" },
    ],
    minimumCacheTTL: 86400,
  },
  // dev / build 分開；額外的測試 dev 也必須指定自己的目錄，避免不同 port
  // 的 webpack compiler 互相刪除或覆寫同名 chunks。
  distDir:
    process.env.NODE_ENV === "development"
      ? process.env.NEXT_DEV_DIST_DIR || ".next-dev"
      : ".next",
  async redirects() {
    return articleRoutes.flatMap(({ slug, legacyPath }) => [
      {
        source: legacyPath.replace(/\/$/, ""),
        has: [{ type: "host", value: "blog.itousouta.me" }],
        destination: `https://itousouta.me/writing/${slug}`,
        permanent: true,
      },
      {
        source: legacyPath.replace(/\/$/, ""),
        destination: `/writing/${slug}`,
        permanent: true,
      },
    ]);
  },
  async headers() {
    // next dev 的 webpack 用 eval sourcemap，CSP 沒放 unsafe-eval 會讓所有
    // chunk 執行失敗（頁面卡在 SiteLoader）；production 的 bundle 不用 eval，
    // 所以這個逃生門只在 dev 開。
    const scriptSrc = [
      "'self'",
      "'unsafe-inline'",
      ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : []),
      "https://va.vercel-scripts.com",
    ].join(" ");

    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              `script-src ${scriptSrc}`,
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data:",
              // 部分外部圖片走 wsrv.nl 代理；其他直接放行的網域（例如
              // Threads 媒體、Waline 頭像）逐一列出。技術 icon（TileIcon）與
              // footer 社群 icon 已自架到 /assets/icons，不再需要 jsdelivr /
              // simpleicons 兩個第三方 origin
              "img-src 'self' data: blob: https://wsrv.nl https://*.wsrv.nl https://acg.gamer.com.tw https://api.lanyard.rest https://avatars.githubusercontent.com https://bci.kinokuniya.com https://blog-lemontea.pages.dev https://blog.chummydns.com https://cdn.discordapp.com https://cdn.kdkw.jp https://cdn.rafled.com https://*.cdninstagram.com https://*.fbcdn.net https://encrypted-tbn0.gstatic.com https://github.com https://gravatar.com https://*.gravatar.com https://home.gamer.com.tw https://i.scdn.co https://im1.book.com.tw https://image.joox.com https://media.discordapp.net https://raw.githubusercontent.com https://s.eslite.com https://smallr-portfolio.vercel.app https://tw.linovelib.com https://upload.wikimedia.org https://wall.bahamut.com.tw https://wall.gamer.com.tw https://www.bilimanga.net https://www.books.com.tw https://www.youtube.com https://yt3.googleusercontent.com https://*.threads.net",
              "connect-src 'self' https://api.lanyard.rest https://va.vercel-scripts.com",
              // Phase 6 的 service worker 註冊
              "worker-src 'self'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
