// 導覽列「水滴」的輪廓，做法來自 SITCON 2027 CFP 的 navbar：整條導覽列的毛玻璃
// 只有一塊，用 clip-path: path() 裁出形狀，所以反光與模糊在各部分之間是連續的。
//
// 形狀由三個同方向的子路徑疊起來（nonzero 填色，重疊處不會互相抵銷）：
//   1. 長條：整條導覽列的膠囊；
//   2. 一個四角圓角可各自變化的圓角矩形：平常是長條下方分開的圓鈕，hover 時
//      長成貼著長條左緣的水滴（上緣深入長條內部，所以和長條無縫相連）；
//   3. 水滴右側與長條交接處的內凹圓角（平常大小為 0）。
// 三種狀態的指令結構完全相同，只有數值不同，瀏覽器才能對 clip-path 做補間：
//   hidden：圓鈕縮成一個點（剛進入／離開文章頁）；
//   circle：和長條分開、帶一點間距的圓鈕；
//   wide：和長條相連、撐寬的水滴。

export type DropMode = "hidden" | "circle" | "wide";

export type DropGeometry = {
  /** 導覽列整體寬度 */
  width: number;
  /** 導覽列（長條）高度，不含水滴 */
  height: number;
  /** wide：水滴在長條下方凸出的高度 */
  dropHeight: number;
  /** wide：水滴寬度（從導覽列左緣起算） */
  wideWidth: number;
  /** wide：水滴右側與長條交接處的內凹圓角 */
  shoulderRadius: number;
  /** circle：圓鈕直徑 */
  circleSize: number;
  /** circle：圓鈕與長條之間的間距 */
  circleGap: number;
  /** circle：圓鈕左緣離導覽列左緣的距離 */
  circleInset: number;
};

const K = 0.5522847498; // 四分之一圓的三次貝茲近似

type Rect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** 四個圓角：左上、右上、右下、左下 */
  radii: [number, number, number, number];
  /** 右側內凹圓角大小 */
  shoulder: number;
};

function rectFor(size: DropGeometry, mode: DropMode): Rect {
  const { height: h } = size;
  const pill = h / 2;
  const { circleSize: c, circleGap: gap, circleInset: inset } = size;

  if (mode === "wide") {
    const width = size.wideWidth;
    const top = h - pill; // 上緣深入長條，左緣才會和長條連成直線
    const bottom = h + size.dropHeight;
    const r = Math.min(pill, width / 2, (bottom - top) / 2);
    return {
      left: 0,
      right: width,
      top,
      bottom,
      radii: [0, 0, r, r],
      shoulder: Math.min(size.shoulderRadius, size.dropHeight / 2),
    };
  }

  const top = h + gap;
  if (mode === "circle") {
    return {
      left: inset,
      right: inset + c,
      top,
      bottom: top + c,
      radii: [c / 2, c / 2, c / 2, c / 2],
      shoulder: 0,
    };
  }
  // hidden：縮成圓鈕中心的一個點
  const cx = inset + c / 2;
  const cy = top + c / 2;
  return {
    left: cx,
    right: cx,
    top: cy,
    bottom: cy,
    radii: [0, 0, 0, 0],
    shoulder: 0,
  };
}

export function dropOutline(size: DropGeometry, mode: DropMode) {
  const { width: w, height: h } = size;
  const pill = h / 2;

  const bar = [
    `M ${pill} 0`,
    `H ${w - pill}`,
    `C ${w - pill + K * pill} 0 ${w} ${pill - K * pill} ${w} ${pill}`,
    `V ${h - pill}`,
    `C ${w} ${h - pill + K * pill} ${w - pill + K * pill} ${h} ${w - pill} ${h}`,
    `H ${pill}`,
    `C ${pill - K * pill} ${h} 0 ${h - pill + K * pill} 0 ${h - pill}`,
    `V ${pill}`,
    `C 0 ${pill - K * pill} ${pill - K * pill} 0 ${pill} 0`,
    "Z",
  ].join(" ");

  const { left, right, top, bottom, radii, shoulder } = rectFor(size, mode);
  const [tl, tr, br, bl] = radii;
  const drop = [
    `M ${left + tl} ${top}`,
    `H ${right - tr}`,
    `C ${right - tr + K * tr} ${top} ${right} ${top + tr - K * tr} ${right} ${top + tr}`,
    `V ${bottom - br}`,
    `C ${right} ${bottom - br + K * br} ${right - br + K * br} ${bottom} ${right - br} ${bottom}`,
    `H ${left + bl}`,
    `C ${left + bl - K * bl} ${bottom} ${left} ${bottom - bl + K * bl} ${left} ${bottom - bl}`,
    `V ${top + tl}`,
    `C ${left} ${top + tl - K * tl} ${left + tl - K * tl} ${top} ${left + tl} ${top}`,
    "Z",
  ].join(" ");

  // 內凹圓角：長條下緣、水滴右緣、一段凹弧圍成的小區塊。上緣往長條裡面多伸
  // 1px，和長條重疊，避免兩塊貼邊處出現細縫。
  const s = shoulder;
  const fillet = [
    `M ${right} ${h - 1}`,
    `H ${right + s}`,
    `V ${h}`,
    `C ${right + s - K * s} ${h} ${right} ${h + s - K * s} ${right} ${h + s}`,
    "Z",
  ].join(" ");

  return `path('${bar} ${drop} ${fillet}')`;
}
