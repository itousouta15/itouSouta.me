"use client";

import { RefObject, useEffect } from "react";

// 臨界阻尼：單次滾動約 150ms 走完 95%，不超過目標位置。
const OMEGA = 0.032; // ms⁻¹
const EPSILON = 0.5;

function canScrollInside(event: WheelEvent, row: HTMLElement) {
  let node = event.target instanceof Element ? event.target : null;
  while (node && node !== row) {
    const max = node.scrollHeight - node.clientHeight;
    if (
      max > 0 &&
      (event.deltaY > 0 ? node.scrollTop < max - 1 : node.scrollTop > 0)
    ) {
      const { overflowY } = getComputedStyle(node);
      if (overflowY === "auto" || overflowY === "scroll") return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function useHorizontalWheelScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const originalSnap = el.style.scrollSnapType;
    let frame: number | null = null;
    let lastTime = 0;
    let position = 0;
    let target = 0;
    let velocity = 0;

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      velocity = 0;
    }

    const step = (now: number) => {
      // 用實際幀距解阻尼方程，保留浮點位置，避免 scrollLeft 取整累積誤差。
      // 載入下一批卡片若遇到長幀，不一次補完所有位移。
      const dt = Math.min(32, Math.max(0, now - lastTime));
      lastTime = now;
      const offset = position - target;
      const slope = velocity + OMEGA * offset;
      const decay = Math.exp(-OMEGA * dt);
      position = target + (offset + slope * dt) * decay;
      velocity = (velocity - OMEGA * slope * dt) * decay;

      if (Math.abs(target - position) < EPSILON) {
        el.scrollLeft = target;
        frame = null;
        return;
      }
      el.scrollLeft = position;
      frame = requestAnimationFrame(step);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || !event.cancelable) return;
      const { deltaMode, deltaX, deltaY } = event;
      if (event.shiftKey || Math.abs(deltaX) >= Math.abs(deltaY)) {
        stop();
        el.style.scrollSnapType = "none";
        return;
      }
      if (canScrollInside(event, el)) return;

      const max = el.scrollWidth - el.clientWidth;
      const left = el.scrollLeft;
      // 反向時從畫面上的位置重新起步，丟掉上一方向尚未走完的距離。
      if (frame !== null && (target - position) * deltaY < 0) stop();
      if (deltaY > 0 ? left >= max - EPSILON : left <= EPSILON) return;

      const unit =
        deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? el.clientWidth
          : deltaMode === WheelEvent.DOM_DELTA_LINE
            ? parseFloat(getComputedStyle(el).lineHeight) || 16
            : 1;
      event.preventDefault();
      el.style.scrollSnapType = "none";
      if (frame === null) {
        position = target = left;
        velocity = 0;
        lastTime = performance.now();
      }
      target = Math.max(0, Math.min(max, target + deltaY * unit));
      if (reducedMotion.matches) {
        stop();
        el.scrollLeft = target;
      } else if (frame === null) {
        frame = requestAnimationFrame(step);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      stop();
      if (event.pointerType === "touch") el.style.scrollSnapType = originalSnap;
    };

    // 原生手勢、程式捲動與分批載入卡片都會改變兩側可捲動的距離。
    const updateEdges = () => {
      const left = el.scrollLeft;
      const remaining = el.scrollWidth - el.clientWidth - left;
      el.toggleAttribute("data-fade-left", left > 1);
      el.toggleAttribute("data-fade-right", remaining > 1);
    };
    const resize = new ResizeObserver(updateEdges);
    const items = new MutationObserver(updateEdges);
    resize.observe(el);
    items.observe(el, { childList: true });
    updateEdges();
    el.addEventListener("scroll", updateEdges, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onPointerDown);
    return () => {
      stop();
      el.style.scrollSnapType = originalSnap;
      resize.disconnect();
      items.disconnect();
      el.removeEventListener("scroll", updateEdges);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onPointerDown);
    };
  }, [ref]);
}
