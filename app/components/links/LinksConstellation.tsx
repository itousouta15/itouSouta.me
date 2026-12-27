"use client";

import "./links-constellation.css";
import { useEffect, useMemo, useRef } from "react";
import type { LinkItem } from "../../data/links";
import { avatarThumb } from "../../lib/imageThumb";

/*
 * 友鏈星座圖：你在中間，朋友們用向日葵螺旋（黃金角）鋪在一個橢圓裡，各自連到最近的
 * 兩個鄰居、最內圈幾位再連回中心，整片慢慢自轉、每顆輕輕上下漂。頭像可以拖，放開
 * 會沿彈簧回到自己的位置，靠太近的會互相推開。
 *
 * 每一幀的位置直接寫進 DOM（transform、line 的 x1/y1…），不走 React state——三十
 * 幾顆節點每秒 60 次 re-render 太浪費。React 只負責 hover 連動（highlight 下方卡片）。
 *
 * 整塊對螢幕報讀器隱藏、不能 tab：同樣的連結下方列表都有，這裡純粹是視覺。
 */

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const INNER_LINKS = 6; // 連回中心的最內圈人數
const SPIN = 0.035; // 整片自轉速度（rad/s）

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 螺旋上的半徑比例與角度，home 位置每幀由這兩個加上自轉算出 */
  r: number;
  a: number;
  bob: number;
}

function siteZoom() {
  return parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
}

export default function LinksConstellation({
  links,
  me,
  meAlt,
  hovered,
  onHover,
}: {
  links: LinkItem[];
  me: string;
  meAlt: string;
  hovered: number | null;
  onHover: (index: number | null) => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const meRef = useRef<HTMLDivElement>(null);
  const nodeEls = useRef<(HTMLAnchorElement | null)[]>([]);
  const lineEls = useRef<(SVGLineElement | null)[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  // 連線清單：[a, b]，-1 代表中心的你。依螺旋位置算一次就好（自轉不會改變相對位置）
  const n = links.length;
  const edges = useMemo(() => {
    const list: [number, number][] = [];
    const pts = links.map((_, i) => {
      const r = Math.sqrt((i + 1.5) / (n + 1.5));
      return { x: r * Math.cos(i * GOLDEN), y: r * Math.sin(i * GOLDEN) };
    });
    const seen = new Set<string>();
    const add = (a: number, b: number) => {
      const k = a < b ? `${a},${b}` : `${b},${a}`;
      if (seen.has(k)) return;
      seen.add(k);
      list.push([a, b]);
    };
    pts.forEach((p, i) => {
      pts
        .map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 }))
        .filter(({ j }) => j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2)
        .forEach(({ j }) => add(i, j));
    });
    for (let i = 0; i < Math.min(INNER_LINKS, n); i++) add(-1, i);
    return list;
  }, [links, n]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let w = box.offsetWidth;
    let h = box.offsetHeight;
    const nodes: Node[] = links.map((_, i) => ({
      x: w / 2,
      y: h / 2,
      vx: 0,
      vy: 0,
      // 最內圈留給中心的你，所以半徑從 0.3 起跳
      r: 0.3 + 0.7 * Math.sqrt((i + 1.5) / (n + 1.5)),
      a: i * GOLDEN,
      bob: Math.random() * Math.PI * 2,
    }));
    const home = (node: Node, t: number) => {
      const a = node.a + (reduced ? 0 : t * SPIN);
      const pad = 34;
      const rx = w / 2 - pad;
      const ry = h / 2 - pad;
      const bob = reduced ? 0 : Math.sin(t * 0.9 + node.bob) * 4;
      return {
        x: w / 2 + rx * node.r * Math.cos(a),
        y: h / 2 + ry * node.r * Math.sin(a) + bob,
      };
    };
    // 一開始直接擺在 home，避免第一幀全部從中心炸開
    nodes.forEach((node) => Object.assign(node, home(node, 0)));

    let drag: {
      index: number;
      id: number;
      ox: number;
      oy: number;
      moved: boolean;
    } | null = null;
    let suppressClick = false;

    const toLocal = (e: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      const z = siteZoom();
      return { x: (e.clientX - rect.left) / z, y: (e.clientY - rect.top) / z };
    };

    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-node]");
      if (!el) return;
      const index = Number(el.dataset.node);
      const p = toLocal(e);
      drag = {
        index,
        id: e.pointerId,
        ox: p.x - nodes[index].x,
        oy: p.y - nodes[index].y,
        moved: false,
      };
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = toLocal(e);
      const node = nodes[drag.index];
      const nx = p.x - drag.ox;
      const ny = p.y - drag.oy;
      if (Math.hypot(nx - node.x, ny - node.y) > 3) drag.moved = true;
      node.x = Math.min(Math.max(nx, 20), w - 20);
      node.y = Math.min(Math.max(ny, 20), h - 20);
      node.vx = node.vy = 0;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      // 有拖動就不要觸發連結
      suppressClick = drag.moved;
      drag = null;
    };
    const onClick = (e: MouseEvent) => {
      if (suppressClick) {
        e.preventDefault();
        suppressClick = false;
      }
    };
    box.addEventListener("pointerdown", onDown);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerup", onUp);
    box.addEventListener("pointercancel", onUp);
    box.addEventListener("click", onClick, true);

    const resize = new ResizeObserver(() => {
      w = box.offsetWidth;
      h = box.offsetHeight;
      svgRef.current?.setAttribute("viewBox", `0 0 ${w} ${h}`);
    });
    resize.observe(box);
    svgRef.current?.setAttribute("viewBox", `0 0 ${w} ${h}`);

    let raf = 0;
    let running = false;
    let last = performance.now();
    let t = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const step = dt * 60;
      // 彈簧拉回 home＋阻尼
      nodes.forEach((node, i) => {
        if (drag?.index === i) return;
        const target = home(node, t);
        node.vx += (target.x - node.x) * 0.012 * step;
        node.vy += (target.y - node.y) * 0.012 * step;
      });
      // 靠太近的互相推開（包含中心的你）
      const all = [...nodes, { x: w / 2, y: h / 2 } as Node];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const a = nodes[i];
          const b = all[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const min = j === nodes.length ? 70 : 46;
          const d2 = dx * dx + dy * dy;
          if (d2 > min * min || d2 === 0) continue;
          const d = Math.sqrt(d2);
          const push = ((min - d) / d) * 0.04 * step;
          a.vx += dx * push;
          a.vy += dy * push;
          if (j < nodes.length) {
            b.vx -= dx * push;
            b.vy -= dy * push;
          }
        }
      }
      const damping = Math.pow(0.86, step);
      nodes.forEach((node, i) => {
        if (drag?.index === i) return;
        node.vx *= damping;
        node.vy *= damping;
        node.x += node.vx * step;
        node.y += node.vy * step;
      });

      // 寫回 DOM
      nodes.forEach((node, i) => {
        const el = nodeEls.current[i];
        if (el) el.style.transform = `translate(${node.x}px, ${node.y}px)`;
      });
      if (meRef.current)
        meRef.current.style.transform = `translate(${w / 2}px, ${h / 2}px)`;
      const pos = (k: number) => (k === -1 ? { x: w / 2, y: h / 2 } : nodes[k]);
      edges.forEach(([a, b], k) => {
        const line = lineEls.current[k];
        if (!line) return;
        const p = pos(a);
        const q = pos(b);
        line.setAttribute("x1", String(p.x));
        line.setAttribute("y1", String(p.y));
        line.setAttribute("x2", String(q.x));
        line.setAttribute("y2", String(q.y));
      });

      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    // 不在畫面上或分頁在背景時停下來
    let visible = false;
    const sync = () =>
      visible && document.visibilityState === "visible" ? start() : stop();
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(box);
    document.addEventListener("visibilitychange", sync);
    // 先畫一幀，就算還沒進畫面也有正確位置
    frame(performance.now());

    return () => {
      stop();
      io.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", sync);
      box.removeEventListener("pointerdown", onDown);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerup", onUp);
      box.removeEventListener("pointercancel", onUp);
      box.removeEventListener("click", onClick, true);
    };
  }, [links, n, edges]);

  return (
    <div
      className={`links-sky${hovered != null ? " has-hover" : ""}`}
      ref={boxRef}
      aria-hidden="true"
    >
      <svg className="links-sky-lines" ref={svgRef}>
        {edges.map(([a, b], k) => (
          <line
            key={`${a}-${b}`}
            ref={(el) => {
              lineEls.current[k] = el;
            }}
            className={
              hovered != null && (a === hovered || b === hovered)
                ? "is-lit"
                : undefined
            }
          />
        ))}
      </svg>
      <div className="links-sky-me" ref={meRef}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={me} alt={meAlt} draggable={false} />
      </div>
      {links.map((link, i) => (
        <a
          key={`${link.href}-${i}`}
          ref={(el) => {
            nodeEls.current[i] = el;
          }}
          className={`links-sky-node${hovered === i ? " is-lit" : ""}`}
          data-node={i}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          draggable={false}
          onPointerEnter={() => onHover(i)}
          onPointerLeave={() => onHover(null)}
        >
          {link.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarThumb(link.avatar)}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          ) : (
            <span className="links-sky-initial">{link.name[0]}</span>
          )}
          <span className="links-sky-name">{link.name}</span>
        </a>
      ))}
    </div>
  );
}
