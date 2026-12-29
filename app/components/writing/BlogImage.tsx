"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale } from "../../lib/useLocale";

interface Props {
  src: string;
  original: string;
  fullSrc?: string;
  alt: string;
  title?: string;
  width?: number;
  height?: number;
  srcSet?: string;
}
const TEXT = {
  zh: {
    image: "文章圖片",
    enlarge: "放大圖片：",
    close: "關閉圖片",
    original: "開啟原圖 ↗",
  },
  en: {
    image: "Article image",
    enlarge: "Enlarge image: ",
    close: "Close image",
    original: "Open original ↗",
  },
};

/**
 * Caption shown under an article image: the Markdown title (`![alt](src
 * "caption")`) if given, otherwise the alt text when it reads like a sentence.
 * Most imported alts are file names ("image", "AIS3 3", "{GUID}",
 * "截圖 2026-01-05 00.25.06"), which would be noise as captions, so those
 * and ASCII alts of one or two words are skipped.
 */
export function imageCaption(alt: string, title?: string) {
  if (title?.trim()) return title.trim();
  const text = alt.trim();
  if (!text) return "";
  if (
    /^(截圖|螢幕擷取畫面|螢幕快照|screenshot|image|img)[\s_-]*[\d\s._:-]*$/i.test(
      text
    )
  )
    return "";
  if (/[^\x00-\x7f]/.test(text)) return text;
  return text.split(/\s+/).length >= 3 && !/^\{[\w-]+\}$/.test(text)
    ? text
    : "";
}

export default function BlogImage({
  src,
  original,
  fullSrc,
  alt,
  title,
  width,
  height,
  srcSet,
}: Props) {
  const t = TEXT[useLocale()];
  const [open, setOpen] = useState(false);
  const caption = imageCaption(alt, title);
  const dialog = useRef<HTMLDialogElement>(null);

  async function closeViewer() {
    const element = dialog.current;
    if (!element?.open || element.classList.contains("is-closing")) return;
    element.classList.add("is-closing");
    const animations = element.getAnimations({ subtree: true });
    await Promise.allSettled(animations.map((animation) => animation.finished));
    if (element.open) element.close();
  }

  useEffect(() => {
    if (!open || !dialog.current) return;
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = overflow;
    };
  }, [open]);
  return (
    <span className="blog-image">
      <button
        type="button"
        className="blog-image-open"
        aria-label={`${t.enlarge}${alt || t.image}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <img
          src={src}
          srcSet={srcSet}
          sizes="(max-width: 760px) calc(100vw - 40px), 520px"
          alt={alt}
          title={title}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
        />
      </button>
      {caption && <span className="blog-image-caption">{caption}</span>}
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="blog-image-dialog"
            aria-label={alt || t.image}
            onClose={(event) => {
              if (!event.currentTarget.open) setOpen(false);
            }}
            onCancel={(event) => {
              event.preventDefault();
              closeViewer();
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeViewer();
            }}
            data-lenis-prevent
          >
            <div className="blog-image-dialog-head">
              <span>{alt}</span>
              <button type="button" aria-label={t.close} onClick={closeViewer}>
                ✕
              </button>
            </div>
            <img src={fullSrc ?? original} alt={alt} />
            <a href={original} target="_blank" rel="noopener noreferrer">
              {t.original}
            </a>
          </dialog>,
          document.body
        )}
    </span>
  );
}
