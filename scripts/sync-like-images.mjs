// 在 likes.ts / music.ts 填入圖片網址後執行 npm run images:likes。
// 只替換成功轉檔的 cover / avatar，保留作品連結與來源清單。
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const root = "/assets/likes/";
const manifest = "scripts/like-image-sources.json";
const sources = existsSync(manifest)
  ? JSON.parse(await readFile(manifest, "utf8"))
  : {};
const files = ["app/data/likes.ts", "app/data/music.ts"];
const field = /\b(cover|avatar):\s*"(https:\/\/[^"\s]+)"/g;
const pending = new Map();
await mkdir(`public${root}`, { recursive: true });

for (const file of files) {
  const text = await readFile(file, "utf8");
  for (const [, , url] of text.matchAll(field)) {
    const id = createHash("sha256").update(url).digest("hex").slice(0, 16);
    pending.set(url, `${root}${id}.webp`);
  }
}
for (const [path, url] of Object.entries(sources)) {
  if (!existsSync(`public${path}`)) pending.set(url, path);
}

const queue = pending.entries();
const done = new Map();
async function worker() {
  for (const [url, path] of queue) {
    try {
      // 誠品原站拒絕直接下載，僅同步時讀取既有的圖片代理。
      const source = url.startsWith("https://s.eslite.com/")
        ? `https://wsrv.nl/?${new URLSearchParams({ url })}`
        : url;
      const response = await fetch(source, {
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const image = sharp(await response.arrayBuffer()).rotate();
      const { width, height } = await image.metadata();
      if (Math.min(width, height) < 60)
        throw new Error("Unexpected image size");
      const webp = await image
        .resize({
          width: 640,
          height: 960,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 84 })
        .toBuffer();
      await writeFile(`public${path}`, webp);
      sources[path] = url;
      done.set(url, path);
    } catch (error) {
      console.error(url, error.message);
      process.exitCode = 1;
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
if (done.size) {
  const sorted = Object.fromEntries(Object.entries(sources).sort());
  await writeFile(manifest, JSON.stringify(sorted, null, 2) + "\n");
  for (const file of files) {
    const text = await readFile(file, "utf8");
    const local = text.replace(field, (match, key, url) =>
      done.has(url) ? `${key}: "${done.get(url)}"` : match
    );
    if (local !== text) await writeFile(file, local);
  }
}
console.log(`Synced ${done.size}/${pending.size} images.`);
