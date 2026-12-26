"use client";

import { useState } from "react";
import type { LinkItem } from "../../data/links";
import { avatarThumb } from "../../lib/imageThumb";
import LinksConstellation from "./LinksConstellation";

/**
 * 友鏈頁：上面是星座圖，下面是原本的卡片列表。兩邊共用同一個 hovered：
 * hover 星座圖上的頭像會亮起下面對應的卡片，反過來 hover 卡片也會亮起星座圖的頭像。
 */
export default function LinksBoard({
  links,
  me,
  meAlt,
}: {
  links: LinkItem[];
  me: string;
  meAlt: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <>
      <LinksConstellation
        links={links}
        me={me}
        meAlt={meAlt}
        hovered={hovered}
        onHover={setHovered}
      />
      <div className="links-grid">
        {links.map((l, i) => (
          <a
            className={`link-card${hovered === i ? " is-linked" : ""}`}
            key={`${l.href}-${i}`}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={() => setHovered(i)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
          >
            <div className="link-card-head">
              {l.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="link-avatar"
                  src={avatarThumb(l.avatar)}
                  alt={l.name}
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="link-avatar link-avatar--placeholder">
                  {l.name[0]}
                </div>
              )}
              <div className="link-meta">
                <div className="link-name">{l.name}</div>
                <div className="link-handle">{l.handle}</div>
              </div>
            </div>
            {l.desc && <div className="link-desc">{l.desc}</div>}
            <span
              className="corner-notch corner-notch--top corner-notch--compact"
              aria-hidden="true"
            >
              <span className="notch-arrow">↗</span>
            </span>
          </a>
        ))}
      </div>
    </>
  );
}
