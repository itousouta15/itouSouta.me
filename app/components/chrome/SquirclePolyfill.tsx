"use client";

import { useEffect } from "react";

/**
 * corner-shape 補丁：Firefox 等還不支援 corner-shape 的瀏覽器，圓角會退回普通
 * 圓弧，跟 Chrome 的 squircle／斜切角／內凹角看起來不一樣。
 *
 * 做法：替這些元素標上 data-sq，把 border-radius 歸零（見 globals.css 的
 * [data-sq]），再用 clip-path 畫出同樣的形狀。形狀公式跟規格一樣：每個角是
 * 一條 |x|^n + |y|^n = 1 的超橢圓，n = 2^K（squircle K=2、圓 K=1、斜切 K=0、
 * 內凹 K=-1）。
 *
 * 原本的圓角大小不能直接讀（已經被歸零），所以用「複製一份沒標記的元素」去
 * 量，這樣不會動到原本元素的 transition。
 *
 * 下面的選擇器要跟 globals.css、writing.css 裡 `@supports (corner-shape: …)`
 * 的清單保持一致。
 */
const SHAPES: { k: number; selector: string }[] = [
  {
    k: 2,
    selector: [
      ".card",
      ".profile-card",
      ".mini-card",
      ".card-likes",
      ".about-main",
      ".about-side",
      ".like-card:not(.like-card--circle, .like-card--book)",
      ".proj-card",
      ".link-card",
      ".thought-item",
      ".guestbook-panel",
      ".blog-empty",
      ".project-detail-sidebar",
      ".api-endpoint",
      ".proj-modal",
      ".like-modal",
      ".field",
      ".roles",
      ".badges",
      ".dc-act",
      ".proj-cover-wrap",
      ".project-gallery-stage",
      ".search-panel",
      ".writing-filters",
      ".writing-post-card",
      ".blog-article-cover-frame",
      ".blog-code-block",
    ].join(","),
  },
  { k: 0, selector: ".proj-tag,.thought-tag" },
  { k: -1, selector: ".stat" },
];
const ALL = SHAPES.map((shape) => shape.selector).join(",");

/** hover 時圓角會變形的元素（對應 globals.css 的 hover 規則），目標圓角由權杖算。 */
const HOVER_LEAF =
  ".proj-card,.link-card,.like-card:not(.like-card--circle, .like-card--book),.thought-item";
const HOVER_ROUND = ".about-grid > a";

const POINTS = 16;
const MORPH_MS = 500;

/** [tlx, tly, trx, try, brx, bry, blx, bly] */
type Radii = number[];

interface State {
  k: number;
  rest: Radii;
  cur: Radii;
  raf: number;
  ready: boolean;
}

/** cubic-bezier(0.34, 1.56, 0.64, 1)，跟 --spring 一樣（有過衝）。 */
function spring(x: number) {
  const [x1, y1, x2, y2] = [0.34, 1.56, 0.64, 1];
  const bez = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bez(mid, x1, x2) < x) lo = mid;
    else hi = mid;
  }
  return bez((lo + hi) / 2, y1, y2);
}

function buildPath(w: number, h: number, r: Radii, k: number): string {
  const [tlx, tly, trx, try_, brx, bry, blx, bly] = r;
  const f = Math.min(
    1,
    w / (tlx + trx),
    w / (blx + brx),
    h / (tly + bly),
    h / (try_ + bry)
  );
  const p = 2 ** (1 - k);
  const unit = (t: number): [number, number] => [
    1 - Math.cos(t) ** p,
    1 - Math.sin(t) ** p,
  ];
  const pts: string[] = [];
  const add = (x: number, y: number) =>
    pts.push(`${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100}`);
  // 順時針走一圈：左上 → 右上 → 右下 → 左下。reverse 表示曲線從 t=π/2 走到 0。
  const corner = (
    rx: number,
    ry: number,
    at: (ux: number, uy: number) => [number, number],
    reverse: boolean
  ) => {
    rx *= f;
    ry *= f;
    if (rx === 0 && ry === 0) {
      add(...at(0, 0));
      return;
    }
    for (let i = 0; i <= POINTS; i++) {
      const s = i / POINTS;
      const [ux, uy] = unit(((reverse ? 1 - s : s) * Math.PI) / 2);
      add(...at(ux * rx, uy * ry));
    }
  };
  corner(tlx, tly, (x, y) => [x, y], false);
  corner(trx, try_, (x, y) => [w - x, y], true);
  corner(brx, bry, (x, y) => [w - x, h - y], false);
  corner(blx, bly, (x, y) => [x, h - y], true);
  return `path("M ${pts.join(" L ")} Z")`;
}

function parseRadius(value: string, w: number, h: number): [number, number] {
  const [a, b = a] = value.split(" ");
  const num = (token: string, side: number) =>
    token.endsWith("%")
      ? (parseFloat(token) / 100) * side
      : parseFloat(token) || 0;
  return [num(a, w), num(b, h)];
}

/** 量出元素「原本」的圓角：複製一份沒標記的元素放在旁邊，量完就移除。 */
function probe(el: HTMLElement): Radii {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const clone = el.cloneNode(false) as HTMLElement;
  clone.removeAttribute("data-sq");
  clone.removeAttribute("id");
  clone.setAttribute("data-sq-probe", "");
  clone.style.cssText += `;position:absolute;left:0;top:0;margin:0;width:${w}px;height:${h}px;box-sizing:border-box;visibility:hidden;pointer-events:none;transition:none;animation:none;`;
  el.after(clone);
  const cs = getComputedStyle(clone);
  const out = [
    ...parseRadius(cs.borderTopLeftRadius, w, h),
    ...parseRadius(cs.borderTopRightRadius, w, h),
    ...parseRadius(cs.borderBottomRightRadius, w, h),
    ...parseRadius(cs.borderBottomLeftRadius, w, h),
  ];
  clone.remove();
  return out;
}

const token = (name: string) =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));

function hoverRadii(el: HTMLElement): Radii | null {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
    return null;
  if (el.matches(HOVER_LEAF)) {
    const xl = token("--r-xl");
    const sm = token("--r-sm");
    return [xl, xl, sm, sm, xl, xl, sm, sm];
  }
  if (el.matches(HOVER_ROUND)) {
    const lg = token("--r-lg");
    return Array<number>(8).fill(lg);
  }
  return null;
}

export default function SquirclePolyfill() {
  useEffect(() => {
    if (CSS.supports("corner-shape", "squircle")) return;

    const states = new Map<HTMLElement, State>();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const paint = (el: HTMLElement, st: State) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      el.style.setProperty("--sq-clip", buildPath(w, h, st.cur, st.k));
      el.setAttribute("data-sq", "");
    };

    const morph = (el: HTMLElement, st: State, to: Radii) => {
      cancelAnimationFrame(st.raf);
      if (reduceMotion) {
        st.cur = to.slice();
        paint(el, st);
        return;
      }
      const from = st.cur.slice();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / MORPH_MS);
        const e = spring(t);
        st.cur = from.map((v, i) => v + (to[i] - v) * e);
        paint(el, st);
        if (t < 1) st.raf = requestAnimationFrame(step);
      };
      st.raf = requestAnimationFrame(step);
    };

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const st = states.get(el);
        if (!st) continue;
        if (!st.ready && el.offsetWidth && el.offsetHeight) {
          st.rest = probe(el);
          st.cur = st.rest.slice();
          st.ready = true;
        }
        if (st.ready) paint(el, st);
      }
    });

    const register = (el: HTMLElement) => {
      if (states.has(el) || el.hasAttribute("data-sq-probe")) return;
      const shape = SHAPES.find((s) => el.matches(s.selector));
      if (!shape) return;
      const st: State = {
        k: shape.k,
        rest: [],
        cur: [],
        raf: 0,
        ready: false,
      };
      states.set(el, st);
      if (el.offsetWidth && el.offsetHeight) {
        st.rest = probe(el);
        st.cur = st.rest.slice();
        st.ready = true;
        paint(el, st);
      }
      ro.observe(el);
      if (el.matches(`${HOVER_LEAF},${HOVER_ROUND}`)) {
        el.addEventListener("pointerenter", () => {
          const to = hoverRadii(el);
          if (to && st.ready) morph(el, st, to);
        });
        el.addEventListener("pointerleave", () => {
          if (st.ready && hoverRadii(el)) morph(el, st, st.rest);
        });
      }
    };

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches(ALL)) register(root);
      root.querySelectorAll<HTMLElement>(ALL).forEach(register);
    };

    const prune = () => {
      for (const [el, st] of states) {
        if (el.isConnected) continue;
        cancelAnimationFrame(st.raf);
        ro.unobserve(el);
        states.delete(el);
      }
    };

    let pending = new Set<Node>();
    let frame = 0;
    const mo = new MutationObserver((records) => {
      for (const record of records)
        record.addedNodes.forEach((node) => {
          if (node.nodeType === 1) pending.add(node);
        });
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const nodes = pending;
        pending = new Set();
        nodes.forEach((node) => {
          if (node.isConnected) scan(node as HTMLElement);
        });
        prune();
      });
    });

    // 視窗大小改變時（斷點會換圓角大小）重新量一次。
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        for (const [el, st] of states) {
          if (!st.ready || !el.isConnected) continue;
          st.rest = probe(el);
          st.cur = st.rest.slice();
          paint(el, st);
        }
      }, 150);
    };

    // 等 React 水合完再動 DOM，避免開發模式出現屬性不一致的警告。
    const start = () => {
      scan(document.body);
      mo.observe(document.body, { childList: true, subtree: true });
      window.addEventListener("resize", onResize);
    };
    let startTimer = 0;
    const kickoff = () => {
      startTimer = window.setTimeout(start, 150);
    };
    if (document.readyState === "complete") kickoff();
    else window.addEventListener("load", kickoff, { once: true });

    return () => {
      window.removeEventListener("load", kickoff);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(startTimer);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(frame);
      mo.disconnect();
      ro.disconnect();
      for (const [el, st] of states) {
        cancelAnimationFrame(st.raf);
        el.removeAttribute("data-sq");
        el.style.removeProperty("--sq-clip");
      }
      states.clear();
    };
  }, []);

  return null;
}
