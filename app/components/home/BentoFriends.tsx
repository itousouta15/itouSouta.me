"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { avatarThumb } from "../../lib/imageThumb";
import type { LinkItem } from "../../data/links";

/**
 * 首頁朋友格：每次載入隨機挑 count 位。
 * 伺服器端／第一次渲染先用前 count 位（避免 hydration 不一致），
 * 掛載後再洗牌，所以每次進站看到的朋友都不同。
 */
export default function BentoFriends({
  friends,
  count,
  allHref,
  allLabel,
  label,
}: {
  friends: LinkItem[];
  count: number;
  allHref: string;
  allLabel: string;
  label: string;
}) {
  const [picked, setPicked] = useState(() => friends.slice(0, count));

  useEffect(() => {
    const pool = [...friends];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setPicked(pool.slice(0, count));
  }, [friends, count]);

  return (
    <section className="bento-panel bento-friends" aria-label={label}>
      <ul className="bento-friend-grid">
        {picked.map((friend) => (
          <li key={friend.href}>
            <a
              href={friend.href}
              target="_blank"
              rel="noopener noreferrer"
              title={
                friend.desc ? `${friend.name}・${friend.desc}` : friend.name
              }
            >
              {friend.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="bento-friend-avatar"
                  src={avatarThumb(friend.avatar)}
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="bento-friend-avatar" aria-hidden="true">
                  {friend.name[0]}
                </span>
              )}
              <span className="bento-friend-name">{friend.name}</span>
            </a>
          </li>
        ))}
        <li>
          <Link className="bento-friend-all" href={allHref}>
            <span
              className="bento-friend-avatar bento-friend-more"
              aria-hidden="true"
            >
              →
            </span>
            <span className="bento-friend-name">{allLabel}</span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
