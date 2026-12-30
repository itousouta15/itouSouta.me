"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// A range spanning several elements also includes their entire border boxes.
// Measure just the text runs so selecting a card doesn't paint its image.
function visibleLines(range: Range) {
  const root = range.commonAncestorContainer;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const part = document.createRange();
  const lines: DOMRect[] = [];
  let node: Node | null =
    root.nodeType === Node.TEXT_NODE ? root : walker.nextNode();
  for (; node; node = walker.nextNode()) {
    if (!range.intersectsNode(node) || !node.textContent?.trim()) continue;
    part.selectNodeContents(node);
    if (node === range.startContainer) part.setStart(node, range.startOffset);
    if (node === range.endContainer) part.setEnd(node, range.endOffset);
    for (const rect of Array.from(part.getClientRects())) {
      if (
        !rect.width ||
        !rect.height ||
        rect.bottom < 0 ||
        rect.top > innerHeight ||
        rect.right < 0 ||
        rect.left > innerWidth
      )
        continue;
      const last = lines[lines.length - 1];
      if (
        last &&
        Math.abs(last.top - rect.top) < 2 &&
        Math.abs(last.right - rect.left) < 4
      ) {
        last.width = rect.right - last.left;
      } else lines.push(rect);
    }
  }
  return lines;
}

function paintLine(
  ctx: CanvasRenderingContext2D,
  line: DOMRect,
  spread: number
) {
  const h = line.height;
  const mid = line.top + h / 2;
  const left = Math.max(-h, line.left);
  const right = Math.min(innerWidth + h, line.right);
  const steps = Math.ceil((right - left) / 5);
  const offset = Math.round(line.top + scrollY) * 7;
  // Keep the paper grain stable as the selection grows and dries.
  const wave = (x: number) =>
    Math.sin(x * 0.043) + 0.5 * Math.sin(x * 0.13) + 0.22 * Math.sin(x * 0.59);
  const wash = ctx.createLinearGradient(left, mid, right, mid);
  wash.addColorStop(0, "#839afa");
  wash.addColorStop(0.45, "#709ff5");
  wash.addColorStop(1, "#9a95f4");
  ctx.fillStyle = wash;
  for (let layer = 0; layer < 4; layer++) {
    ctx.beginPath();
    for (const side of [-1, 1]) {
      const end = side < 0 ? left : right;
      const tip = end + side * h * 0.12;
      if (side < 0) ctx.moveTo(tip, mid);
      ctx.quadraticCurveTo(
        tip,
        mid + side * h * 0.36,
        end,
        mid + side * h * 0.36
      );
      for (let i = 0; i <= steps; i++) {
        const t = side < 0 ? i / steps : 1 - i / steps;
        const x = left + t * (right - left);
        const seed = offset + x - line.left + side * 49;
        const radius =
          h *
          (0.34 +
            spread * 0.12 -
            layer * 0.045 +
            wave(seed) * 0.023 +
            wave(seed + layer * 71) * 0.012);
        ctx.lineTo(x, mid + side * radius);
      }
      const farTip = (side < 0 ? right : left) - side * h * 0.12;
      ctx.quadraticCurveTo(farTip, mid + side * h * 0.36, farTip, mid);
    }
    ctx.closePath();
    ctx.globalAlpha = [0.06, 0.11, 0.13, 0.055][layer];
    ctx.fill();
  }
  ctx.globalAlpha = 0.08;
  for (let x = left; x < right; x += 2) {
    const grain = wave(offset + x - line.left);
    ctx.fillRect(x, mid + grain * h * 0.21, 1 + Math.abs(grain), 1);
  }
}

export default function WatercolorSelection() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const contrast = matchMedia("(forced-colors: active)");
    const body = document.body;
    let lines: DOMRect[] = [];
    let frame = 0;
    let started = 0;
    let dirty = true;

    function clear() {
      cancelAnimationFrame(frame);
      frame = started = 0;
      lines = [];
      delete body.dataset.wash;
      canvas.hidden = true;
      canvas.width = 0;
    }

    const draw = (now: number) => {
      frame = 0;
      const selection = window.getSelection();
      if (
        !selection?.rangeCount ||
        selection.isCollapsed ||
        contrast.matches ||
        ctx.isContextLost?.() ||
        document.activeElement?.matches("input, textarea, [contenteditable]")
      )
        return clear();
      if (dirty) {
        dirty = false;
        lines = visibleLines(selection.getRangeAt(0));
        if (!lines.length) return clear();
        canvas.hidden = false;
        const bounds = canvas.getBoundingClientRect();
        const scale = Math.min(devicePixelRatio, 1.5);
        const width = Math.round(bounds.width * scale);
        const height = Math.round(bounds.height * scale);
        if (!width || !height) return clear();
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        ctx.setTransform(
          scale,
          0,
          0,
          scale,
          -bounds.left * scale,
          -bounds.top * scale
        );
        body.dataset.wash = "light";
        started ||= now;
      }
      const spread = reduced.matches
        ? 1
        : 1 - Math.max(0, 1 - (now - started) / 420) ** 3;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const line of lines) paintLine(ctx, line, spread);
      if (spread < 1) frame = requestAnimationFrame(draw);
    };

    function update() {
      dirty = true;
      if (!frame && (started || !window.getSelection()?.isCollapsed))
        frame = requestAnimationFrame(draw);
    }

    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("selectionchange", update, { signal });
    window.addEventListener("scroll", update, {
      signal,
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", update, { signal });
    reduced.addEventListener("change", update, { signal });
    contrast.addEventListener("change", update, { signal });
    canvas.addEventListener("contextlost", clear, { signal });
    document.fonts.addEventListener("loadingdone", update, { signal });
    update();
    return () => {
      controller.abort();
      clear();
    };
  }, [pathname]);
  return (
    <canvas className="selection-wash" aria-hidden="true" hidden ref={ref} />
  );
}
