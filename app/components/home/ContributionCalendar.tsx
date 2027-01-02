"use client";

import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  contributionCells,
  contributionLabel as zhContributionLabel,
  type ContributionDay,
} from "../../lib/contributions";
import { createContributionRoute } from "../../lib/contributionSnake";
import { useLocale } from "../../lib/useLocale";

const TEXT = {
  zh: {
    summary: (total: number) =>
      `最近一年 ${total.toLocaleString("zh-TW")} 次貢獻`,
    help: "以左右方向鍵移動一週，上下方向鍵移動一天；Home、End 跳到第一天或最後一天。",
    to: "至",
    legend: "顏色由淺至深表示貢獻次數由少至多；點色塊可以只顯示該等級的日子",
    less: "少",
    more: "多",
    filter: (level: number) =>
      level === 0 ? "只顯示沒有貢獻的日子" : `只顯示第 ${level} 級的日子`,
    filtered: (level: number, n: number) =>
      level === 0
        ? `${n.toLocaleString("zh-TW")} 天沒有貢獻`
        : `${n.toLocaleString("zh-TW")} 天落在這個顏色`,
    count: (n: number) =>
      n === 0 ? "沒有貢獻" : `${n.toLocaleString("zh-TW")} 次貢獻`,
    dateLocale: "zh-TW",
  },
  en: {
    summary: (total: number) =>
      `${total.toLocaleString("en-US")} contributions in the last year`,
    help: "Use the left and right arrow keys to move by a week, up and down to move by a day; Home and End jump to the first or last day.",
    to: "to",
    legend:
      "Darker colors mean more contributions; click a swatch to show only that level",
    less: "Less",
    more: "More",
    filter: (level: number) =>
      level === 0
        ? "Show only days with no contributions"
        : `Show only level ${level} days`,
    filtered: (level: number, n: number) =>
      level === 0
        ? `${n.toLocaleString("en-US")} ${n === 1 ? "day" : "days"} with no contributions`
        : `${n.toLocaleString("en-US")} ${n === 1 ? "day" : "days"} at this level`,
    count: (n: number) =>
      n === 0
        ? "No contributions"
        : `${n.toLocaleString("en-US")} ${n === 1 ? "contribution" : "contributions"}`,
    dateLocale: "en-US",
  },
};

/** 桌面版 <html> 有 zoom；量到的螢幕像素要除回樣式座標才能拿來定位。 */
function siteZoom() {
  return parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
}

export default function ContributionCalendar({
  days,
}: {
  days: ContributionDay[];
}) {
  const locale = useLocale();
  const t = TEXT[locale];
  const id = `contribution-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const cells = useMemo(() => contributionCells(days), [days]);
  const [selected, setSelected] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(days.length - 1);
  // 圖例篩選：只亮出某個等級的日子，再點一次同一格取消
  const [levelFilter, setLevelFilter] = useState<number | null>(null);
  const rects = useRef<(SVGRectElement | null)[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const width = Math.max(3, cells[cells.length - 1].x + 1) * 16;
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const levelCounts = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const day of days) counts[day.level]++;
    return counts;
  }, [days]);
  const motion = useMemo(() => {
    const { points, visits } = createContributionRoute(cells);
    if (points.length < 2) return null;
    const steps = points.length - 1;
    const percent = (step: number) => `${((step / steps) * 100).toFixed(5)}%`;
    let css = `@keyframes ${id}-move{${points.map((p, i) => `${percent(i)}{transform:translate(${p.x * 16}px,${p.y * 16}px)}`).join("")}}`;
    let collected = 0;
    let bar = "";
    const food = cells
      .filter((c) => visits.has(`${c.x},${c.y}`))
      .sort(
        (a, b) => visits.get(`${a.x},${a.y}`)! - visits.get(`${b.x},${b.y}`)!
      );
    for (const cell of food) {
      const step = visits.get(`${cell.x},${cell.y}`)!;
      css += `@keyframes ${id}-eat-${step}{0%,${percent(step - 0.01)}{fill:var(--gh-color)}${percent(step)},100%{fill:var(--gh-0)}}`;
      bar += `${percent(step - 0.01)}{transform:scaleX(${collected / total})}`;
      collected += cell.count;
      bar += `${percent(step)}{transform:scaleX(${collected / total})}`;
    }
    css += `@keyframes ${id}-collect{0%{transform:scaleX(0)}${bar}100%{transform:scaleX(${collected / total})}}`;
    return { css, visits, duration: steps * 0.1, start: points[0] };
  }, [cells, id, total]);
  const summary = t.summary(total);
  const contributionLabel = (day: ContributionDay) =>
    locale === "en"
      ? `${day.date} · ${day.count.toLocaleString("en-US")} ${day.count === 1 ? "contribution" : "contributions"}`
      : zhContributionLabel(day);
  const selectedCell = selected == null ? null : cells[selected];
  const tipDate = selectedCell
    ? new Date(`${selectedCell.date}T00:00:00Z`).toLocaleDateString(
        t.dateLocale,
        {
          year: "numeric",
          month: locale === "en" ? "short" : "long",
          day: "numeric",
          weekday: "short",
          timeZone: "UTC",
        }
      )
    : "";

  /*
   * 浮動提示框放在捲動容器外面（不然會被 overflow 裁掉），位置用格子的實際座標
   * 換算。上面兩排的格子往下顯示，免得提示框頂出卡片；左右夾在外框範圍內。
   */
  const placeTip = useCallback(() => {
    const tip = tipRef.current;
    const wrap = wrapRef.current;
    if (!tip || !wrap || selected == null) return;
    const rect = rects.current[selected];
    if (!rect) return;
    const z = siteZoom();
    const r = rect.getBoundingClientRect();
    const w = wrap.getBoundingClientRect();
    const below = cells[selected].y < 2;
    const half = tip.offsetWidth / 2;
    const wrapW = w.width / z;
    const center = (r.left + r.width / 2 - w.left) / z;
    const left = Math.min(Math.max(center, half), wrapW - half);
    tip.style.left = `${left}px`;
    tip.style.top = `${((below ? r.bottom : r.top) - w.top) / z}px`;
    tip.dataset.below = String(below);
    // 箭頭對準格子中心，就算提示框被夾住也一樣
    tip.style.setProperty("--tip-arrow", `${center - left}px`);
  }, [cells, selected]);

  useLayoutEffect(() => {
    placeTip();
  }, [placeTip]);

  return (
    <>
      <p className="sr-only" id={`${id}-help`}>
        {t.help}
      </p>
      <div className="github-calendar-wrap" ref={wrapRef}>
        <div
          className="github-calendar-scroll"
          onPointerLeave={() => setSelected(null)}
          onScroll={placeTip}
        >
          <svg
            className={`github-calendar${selected != null ? " has-cross" : ""}${levelFilter != null ? " has-filter" : ""}`}
            viewBox={`-24 -32 ${width + 48} 202`}
            role="group"
            aria-label={`${summary}${locale === "en" ? ", " : "，"}${days[0].date} ${t.to} ${days[days.length - 1].date}`}
            aria-describedby={`${id}-help`}
          >
            {motion && <style>{motion.css}</style>}
            {cells.map((cell, i) => {
              const step = motion?.visits.get(`${cell.x},${cell.y}`);
              // 十字準線：同一週（直排）或同一個星期幾（橫排）保持原色
              const inCross =
                selectedCell != null &&
                (cell.x === selectedCell.x || cell.y === selectedCell.y);
              const dim =
                (levelFilter != null && cell.level !== levelFilter) ||
                (selectedCell != null && !inCross);
              return (
                <rect
                  key={cell.date}
                  ref={(el) => {
                    rects.current[i] = el;
                  }}
                  x={cell.x * 16}
                  y={cell.y * 16}
                  width={12}
                  height={12}
                  rx={2}
                  className={`github-day github-level-${cell.level}${dim ? " is-dim" : ""}${i === selected ? " is-selected" : ""}`}
                  role="button"
                  aria-label={contributionLabel(cell)}
                  tabIndex={i === focusIndex ? 0 : -1}
                  style={
                    step != null && motion
                      ? {
                          animationName: `${id}-eat-${step}`,
                          animationDuration: `${motion.duration}s`,
                        }
                      : undefined
                  }
                  onPointerEnter={() => setSelected(i)}
                  onClick={() => {
                    setFocusIndex(i);
                    setSelected(i);
                    rects.current[i]?.focus({ preventScroll: true });
                  }}
                  onFocus={() => {
                    setFocusIndex(i);
                    setSelected(i);
                  }}
                  onBlur={() => setSelected(null)}
                  onKeyDown={(event) => {
                    const offsets: Record<string, number> = {
                      ArrowLeft: -7,
                      ArrowRight: 7,
                      ArrowUp: -1,
                      ArrowDown: 1,
                    };
                    let next = i;
                    if (event.key in offsets)
                      next = Math.max(
                        0,
                        Math.min(cells.length - 1, i + offsets[event.key])
                      );
                    else if (event.key === "Home") next = 0;
                    else if (event.key === "End") next = cells.length - 1;
                    else if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelected(i);
                      return;
                    } else return;
                    event.preventDefault();
                    rects.current[next]?.focus({ preventScroll: true });
                    rects.current[next]?.scrollIntoView({
                      block: "nearest",
                      inline: "nearest",
                    });
                  }}
                />
              );
            })}
            {motion && (
              <g
                className="github-snake-decoration"
                aria-hidden="true"
                pointerEvents="none"
              >
                <rect
                  className="github-snake-track"
                  x={0}
                  y={144}
                  width={width - 4}
                  height={6}
                  rx={2}
                />
                <rect
                  className="github-snake-progress"
                  x={0}
                  y={144}
                  width={width - 4}
                  height={6}
                  rx={2}
                  style={{
                    animationName: `${id}-collect`,
                    animationDuration: `${motion.duration}s`,
                  }}
                />
                {[3, 2, 1, 0].map((segment) => (
                  <rect
                    key={segment}
                    className="github-snake"
                    x={-1}
                    y={-1}
                    width={14 - segment}
                    height={14 - segment}
                    rx={4}
                    style={{
                      animationName: `${id}-move`,
                      animationDuration: `${motion.duration}s`,
                      animationDelay: `${-motion.duration + segment * 0.1}s`,
                      transform: `translate(${motion.start.x * 16}px,${motion.start.y * 16}px)`,
                      opacity: 1 - segment * 0.15,
                    }}
                  />
                ))}
              </g>
            )}
          </svg>
        </div>
        <div
          ref={tipRef}
          className={`github-tip${selectedCell ? " is-visible" : ""}`}
          aria-hidden="true"
        >
          {selectedCell && (
            <>
              <span className="github-tip-count">
                <i className={`github-level-${selectedCell.level}`} />
                {t.count(selectedCell.count)}
              </span>
              <span className="github-tip-date">{tipDate}</span>
            </>
          )}
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {selectedCell ? contributionLabel(selectedCell) : ""}
      </p>
      <div className="github-calendar-footer">
        <span aria-live="polite">
          {levelFilter != null
            ? t.filtered(levelFilter, levelCounts[levelFilter])
            : summary}
        </span>
        <span className="github-legend" role="group" aria-label={t.legend}>
          {t.less}
          {[0, 1, 2, 3, 4].map((level) => (
            <button
              key={level}
              type="button"
              className={`github-legend-swatch github-level-${level}${levelFilter === level ? " is-active" : ""}`}
              aria-pressed={levelFilter === level}
              aria-label={t.filter(level)}
              title={t.filter(level)}
              onClick={() =>
                setLevelFilter((cur) => (cur === level ? null : level))
              }
            />
          ))}
          {t.more}
        </span>
      </div>
    </>
  );
}
