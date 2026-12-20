"use client";

import { TILE_ICON_META } from "./tileIconMeta";

export default function TileIcon({
  kind,
  size = 52,
}: {
  kind: string;
  size?: number;
}) {
  const icon = TILE_ICON_META[kind];

  if (!icon) {
    return null;
  }

  const bg = icon.bg;
  const imgFilter = icon.filter;

  return (
    <div
      title={icon.label}
      style={{
        position: "absolute",
        inset: 0,
        background: bg,
        borderRadius: "inherit",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundImage: `url("${icon.src}")`,
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "contain",
          filter: imgFilter,
        }}
      />
    </div>
  );
}
