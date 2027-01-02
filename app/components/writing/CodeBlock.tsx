"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "../../lib/useLocale";

const callbacks = new WeakMap<Element, () => void>();
let highlightObserver: IntersectionObserver | null = null;

function whenVisible(element: Element, callback: () => void) {
  if (typeof IntersectionObserver === "undefined") {
    callback();
    return () => {};
  }
  highlightObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        highlightObserver?.unobserve(entry.target);
        callbacks.get(entry.target)?.();
        callbacks.delete(entry.target);
      }
    },
    { rootMargin: "300px 0px" }
  );
  callbacks.set(element, callback);
  highlightObserver.observe(element);
  return () => {
    highlightObserver?.unobserve(element);
    callbacks.delete(element);
  };
}

/** Blocks longer than this start collapsed to COLLAPSED_LINES. */
const COLLAPSE_AFTER = 20;
const COLLAPSED_LINES = 12;

const LANGUAGE_NAMES: Record<string, string> = {
  cpp: "C++",
  c: "C",
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  py: "Python",
  python: "Python",
  sh: "Shell",
  bash: "Bash",
  powershell: "PowerShell",
  php: "PHP",
  yaml: "YAML",
  json: "JSON",
  html: "HTML",
  css: "CSS",
  // Unlabelled fences fall back to "text"; a label would just be noise.
  text: "",
  plaintext: "",
};

const TEXT = {
  zh: {
    expand: (n: number) => `展開全部 ${n} 行`,
    collapse: "收合程式碼",
    copyCode: "複製程式碼",
    copied: "已複製",
    failed: "複製失敗，請選取程式碼",
    copy: "複製",
  },
  en: {
    expand: (n: number) => `Show all ${n} lines`,
    collapse: "Collapse code",
    copyCode: "Copy code",
    copied: "Copied",
    failed: "Copy failed. Select the code instead.",
    copy: "Copy",
  },
};

export default function CodeBlock({
  code,
  deferredHighlight = false,
  language = "",
  lines = 1,
  children,
}: {
  code?: string;
  deferredHighlight?: boolean;
  language?: string;
  lines?: number;
  children: ReactNode;
}) {
  const t = TEXT[useLocale()];
  const collapsible = lines > COLLAPSE_AFTER;
  const [expanded, setExpanded] = useState(!collapsible);
  // Unknown languages show their own name; unlabelled blocks show none.
  const label = LANGUAGE_NAMES[language.toLowerCase()] ?? language;
  const [status, setStatus] = useState("");
  const block = useRef<HTMLDivElement>(null);
  const rawCode = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!deferredHighlight) return;
    const element = block.current?.querySelector("pre code");
    if (!element) return;
    const source = element.textContent ?? "";
    rawCode.current = source;
    let cancelled = false;
    const unobserve = whenVisible(element, () => {
      void import("./cppHighlight")
        .then(({ tokenizeCpp }) => {
          if (cancelled || !element.isConnected) return;
          const fragment = document.createDocumentFragment();
          for (const token of tokenizeCpp(source)) {
            if (token.kind) {
              const span = document.createElement("span");
              span.className = `cpp-${token.kind}`;
              span.textContent = token.text;
              fragment.appendChild(span);
            } else {
              fragment.appendChild(document.createTextNode(token.text));
            }
          }
          element.replaceChildren(fragment);
        })
        .catch(() => {});
    });
    return () => {
      cancelled = true;
      unobserve();
    };
  }, [deferredHighlight]);
  return (
    <div
      className={`blog-code-block${collapsible && !expanded ? " is-collapsed" : ""}`}
      ref={block}
      style={
        collapsible
          ? ({
              "--code-collapsed-lines": COLLAPSED_LINES,
              "--code-lines": lines,
            } as React.CSSProperties)
          : undefined
      }
      data-collapsible={collapsible || undefined}
    >
      <div className="blog-code-head">
        <span className="blog-code-lang">{label}</span>
        <button
          type="button"
          className="blog-code-copy"
          aria-label={t.copyCode}
          onClick={async () => {
            try {
              const element = block.current?.querySelector("pre code");
              const source = code ?? rawCode.current;
              const text = source ?? element?.textContent ?? "";
              await navigator.clipboard.writeText(text.replace(/\n$/, ""));
              setStatus(t.copied);
            } catch {
              setStatus(t.failed);
            }
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setStatus(""), 2200);
          }}
        >
          {status || t.copy}
        </button>
      </div>
      <span className="sr-only" role="status">
        {status}
      </span>
      <div className="blog-code-body">
        <span className="blog-code-lines" aria-hidden="true">
          {Array.from({ length: lines }, (_, index) => index + 1).join("\n")}
        </span>
        {children}
      </div>
      {collapsible && (
        <button
          type="button"
          className="blog-code-expand"
          aria-expanded={expanded}
          onClick={() => {
            setExpanded((value) => !value);
            if (!expanded) return;
            // Collapsing a long block would leave the reader far below it.
            const top = block.current?.getBoundingClientRect().top ?? 0;
            if (top < 0)
              block.current?.scrollIntoView({
                block: "start",
                behavior: "instant",
              });
          }}
        >
          {expanded ? t.collapse : t.expand(lines)}
        </button>
      )}
    </div>
  );
}
