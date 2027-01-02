/* 全站背景噪點（film grain），樣式見 globals.css 的 .noise-overlay。
   aria-hidden：純裝飾層，不進無障礙樹。 */
export default function NoiseOverlay() {
  return <div className="noise-overlay" aria-hidden="true" />;
}
