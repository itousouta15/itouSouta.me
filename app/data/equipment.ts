/**
 * 關於頁的「裝備」區塊。
 *
 * 新增一項：在對應分類的 items 補一筆。
 * - image：放在 public/assets/equipment/ 的圖，建議去背 PNG/WebP；沒有就不填，會顯示名稱縮寫。
 *   換圖時請用新的檔名：Service Worker（public/sw.js）會先回傳同網址的舊快取
 * - spec：規格，一行就好
 * - note：一句心得或吐槽，中英文分開寫；英文沒寫會沿用中文
 * 新增分類：在 EQUIPMENT 陣列補一組 { key, label, items }。
 */

export interface Localized {
  zh: string;
  en?: string;
}

export interface EquipmentItem {
  name: string;
  image?: string;
  spec?: Localized;
  note?: Localized;
  /** 產品圖往上抬幾 px（扁的圖貼在地面線上會顯得太低時用），陰影會一起抬 */
  lift?: number;
}

export interface EquipmentGroup {
  key: string;
  label: Localized;
  /** row：橫向大卡（左圖右文），一排兩張；grid：上圖下文的小卡，一排四格 */
  layout?: "row" | "grid";
  items: EquipmentItem[];
}

export const EQUIPMENT: EquipmentGroup[] = [
  {
    key: "devices",
    label: { zh: "", en: "" },
    items: [
      {
        name: "Lenovo LOQ 15IAX9E",
        image: "/assets/equipment/lenovo-loq-15iax9e.webp",
        spec: {
          zh: "Intel 第 12 代 Core HX · NVIDIA GeForce RTX 4050 Ti",
          en: "12th Gen Intel Core HX · NVIDIA GeForce RTX 4050 Ti",
        },
      },
      {
        name: "Nothing Phone (2a)",
        image: "/assets/equipment/nothing-phone-2a.webp",
        spec: {
          zh: "MediaTek Dimensity 7200 Pro · Mali-G610 MC4",
          en: "MediaTek Dimensity 7200 Pro · Mali-G610 MC4",
        },
      },
    ],
  },
  {
    key: "peripherals",
    label: { zh: "", en: "" },
    layout: "grid",
    items: [
      // 配件只放名稱，不寫規格
      {
        name: "Nothing Ear (3)",
        image: "/assets/equipment/nothing-ear-3.webp",
      },
      {
        name: "SteelSeries Apex 7 TKL Ghost",
        image: "/assets/equipment/steelseries-apex-7-tkl.webp",
        lift: 18,
      },
      {
        name: "SteelSeries Aerox 3 Snow",
        image: "/assets/equipment/steelseries-aerox-3-snow.webp",
      },
      {
        name: "CMF Watch 3 Pro",
        image: "/assets/equipment/cmf-watch-3-pro.webp",
      },
    ],
  },
];
