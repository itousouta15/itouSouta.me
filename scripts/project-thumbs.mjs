// 為 public/assets/projects/*.webp 產生 640px 寬的縮圖到 thumbs/。
// 專案卡片與圖庫縮圖只顯示約 640px 寬，原圖多為 1800–2600px，直接載入浪費頻寬。
// 新增專案圖片後執行：npm run images:thumbs
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = path.join(process.cwd(), "public/assets/projects");
const target = path.join(source, "thumbs");
const WIDTH = 640;

await mkdir(target, { recursive: true });
for (const file of await readdir(source)) {
  if (!file.endsWith(".webp")) continue;
  const out = path.join(target, file);
  await sharp(path.join(source, file))
    .resize({ width: WIDTH, withoutEnlargement: true })
    .webp({ quality: 80, effort: 5 })
    .toFile(out);
  console.log(`${file}: ${Math.round((await stat(out)).size / 1024)} KB`);
}
