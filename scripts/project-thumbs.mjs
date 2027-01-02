// 為 public/assets/projects/*.webp 產生縮小版：
// - thumbs/（640px 寬）：專案卡片與圖庫縮圖只顯示約 640px 寬。
// - large/（1600px 寬）：圖庫主圖最寬約 1000px，搭配 srcset 給高解析度螢幕用；
//   全螢幕檢視才載入原圖。原圖多為 1800–2600px，直接載入浪費頻寬。
// 動態 WebP（例如由 GIF 轉來的封面）縮圖後仍會動；它每一格都要存，檔案大得多，
// 所以縮得更小、品質低一點（卡片上只顯示約 260–370px 寬）。
// 新增專案圖片後執行：npm run images:thumbs
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = path.join(process.cwd(), "public/assets/projects");
const VARIANTS = [
  {
    dir: "thumbs",
    still: { width: 640, quality: 80 },
    animated: { width: 480, quality: 60 },
  },
  {
    dir: "large",
    still: { width: 1600, quality: 80 },
    animated: { width: 800, quality: 60 },
  },
];

for (const { dir, ...settings } of VARIANTS) {
  const target = path.join(source, dir);
  await mkdir(target, { recursive: true });
  for (const file of await readdir(source)) {
    if (!file.endsWith(".webp")) continue;
    const input = path.join(source, file);
    const { pages = 1 } = await sharp(input).metadata();
    const { width, quality } = pages > 1 ? settings.animated : settings.still;
    const out = path.join(target, file);
    // 動態圖應該直接從原始 GIF 轉出各尺寸（有損 WebP 再壓一次會變大很多）；
    // 已經有的就不重做，要更新時先刪掉 thumbs/、large/ 裡對應的檔案。
    if (pages > 1 && (await stat(out).catch(() => null))) {
      console.log(`${dir}/${file} (${pages} frames): kept`);
      continue;
    }
    await sharp(input, { animated: pages > 1 })
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: pages > 1 ? 4 : 5 })
      .toFile(out);
    console.log(
      `${dir}/${file}${pages > 1 ? ` (${pages} frames)` : ""}: ${Math.round((await stat(out)).size / 1024)} KB`
    );
  }
}
