"use client";

import { useEffect, useRef, useState } from "react";

// 原生 lazy 仍會預抓一千多像素外的動圖。用既有 16:9 容器預留空間，
// 接近畫面再掛載圖片，離開後仍保留，避免動圖重新播放。
export default function BentoProjectCover({ src }: { src: string }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [nearby, setNearby] = useState(false);

  useEffect(() => {
    if (!frame.current) return;
    if (!("IntersectionObserver" in window)) {
      setNearby(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNearby(true);
      },
      { rootMargin: "350px 0px" }
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  // eslint-disable-next-line @next/next/no-img-element
  const image = <img src={src} alt="" loading="lazy" decoding="async" />;
  return (
    <span ref={frame} className="bento-project-cover">
      {nearby ? image : <noscript>{image}</noscript>}
    </span>
  );
}
