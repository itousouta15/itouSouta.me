"use client";

import "./links-self.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export interface SelfLink {
  name: string;
  url: string;
  desc: string;
  avatar: string;
}

const TEXT = {
  zh: {
    title: "我的友鏈資料",
    hint: "想交換友鏈的話，複製下面的資料加到你的網站，再留言跟我說一聲 (ゝ∀･)",
    fields: { name: "名稱", url: "網址", desc: "介紹", avatar: "頭像" },
    copy: "複製",
    copied: "已複製",
    copyAll: "複製全部",
    copyFailed: "複製失敗，請手動選取",
    format: "格式",
  },
  en: {
    title: "My link info",
    hint: "Want to swap links? Copy the details below onto your site, then leave me a message (ゝ∀･)",
    fields: { name: "Name", url: "URL", desc: "Description", avatar: "Avatar" },
    copy: "Copy",
    copied: "Copied",
    copyAll: "Copy all",
    copyFailed: "Couldn't copy, please select it manually",
    format: "Format",
  },
};

type Key = keyof SelfLink;
const KEYS: Key[] = ["name", "url", "desc", "avatar"];

/** YAML 的值含 : 或 # 才需要加引號，其他照原樣，比較像大家手寫的樣子 */
const yamlValue = (v: string) => (/[:#]/.test(v) ? JSON.stringify(v) : v);

/* 常見的友鏈格式：「複製全部」複製的是目前選中的這一種 */
const FORMATS: {
  id: string;
  label: string;
  render: (s: SelfLink) => string;
}[] = [
  {
    id: "yaml",
    label: "YAML",
    render: (s) => KEYS.map((k) => `${k}: ${yamlValue(s[k])}`).join("\n"),
  },
  {
    id: "json",
    label: "JSON",
    render: (s) => JSON.stringify(s, null, 2),
  },
  {
    // Hexo Butterfly 主題 source/_data/link.yml 的單筆格式
    id: "butterfly",
    label: "Butterfly",
    render: (s) =>
      [
        `- name: ${yamlValue(s.name)}`,
        `  link: ${yamlValue(s.url)}`,
        `  avatar: ${yamlValue(s.avatar)}`,
        `  descr: ${yamlValue(s.desc)}`,
      ].join("\n"),
  },
  {
    id: "markdown",
    label: "MD",
    render: (s) =>
      `[![${s.name}](${s.avatar})](${s.url})\n[${s.name}](${s.url}) — ${s.desc}`,
  },
  {
    id: "html",
    label: "HTML",
    render: (s) =>
      [
        `<a href="${s.url}" target="_blank" rel="noopener">`,
        `  <img src="${s.avatar}" alt="${s.name}" width="48" height="48" />`,
        `  <span>${s.name}</span>`,
        `  <small>${s.desc}</small>`,
        `</a>`,
      ].join("\n"),
  },
];

/** 友鏈頁最下面：自己的友鏈資料，每一欄都能複製，也能整段複製成幾種常見格式。 */
export default function LinksSelfCard({
  self,
  previewAvatar,
  locale,
}: {
  self: SelfLink;
  /** 預覽用站內相對路徑：絕對網址在本機開發時會被 CSP 的 img-src 'self' 擋掉 */
  previewAvatar: string;
  locale: "zh" | "en";
}) {
  const t = TEXT[locale];
  // 剛複製的是哪一欄（"all" 代表全部），用來顯示「已複製」
  const [copied, setCopied] = useState<Key | "all" | "failed" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const [formatId, setFormatId] = useState(FORMATS[0].id);
  const format = FORMATS.find((f) => f.id === formatId) ?? FORMATS[0];
  const snippet = format.render(self);

  /*
   * 不同格式的行數不一樣，切換時整列（三欄等高）會變高或變矮。這裡把程式碼區塊的
   * 高度從舊值補間到新值：整列跟著平滑伸縮，中間欄位的間距（space-between）也
   * 跟著平滑拉開。高度是 auto 沒辦法直接 transition，所以先量、再寫死、動畫完放回 auto。
   */
  const blockRef = useRef<HTMLPreElement>(null);
  const lastHeight = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = blockRef.current;
    if (!el) return;
    // 上一段動畫還沒播完就又切換：從目前播到的高度接著動，不要跳回上一個目標值
    const animating = el.style.height !== "";
    const current = el.offsetHeight;
    el.style.transition = "";
    el.style.height = "";
    const to = el.offsetHeight;
    const from = animating ? current : lastHeight.current;
    lastHeight.current = to;
    if (
      from == null ||
      from === to ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    el.style.height = `${from}px`;
    void el.offsetHeight; // 先讓瀏覽器套用起點，transition 才會從這裡開始
    el.style.transition = "height 0.35s cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.height = `${to}px`;
    const done = (e: TransitionEvent) => {
      if (e.target !== el) return;
      el.style.transition = "";
      el.style.height = "";
      el.removeEventListener("transitionend", done);
    };
    el.addEventListener("transitionend", done);
    return () => el.removeEventListener("transitionend", done);
  }, [formatId]);

  const copy = async (what: Key | "all") => {
    const text = what === "all" ? snippet : self[what];
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      setCopied("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <section className="links-self" aria-labelledby="links-self-title">
      <div className="links-self-head">
        <div>
          <h2 id="links-self-title" className="links-self-title">
            {t.title}
          </h2>
          <p className="links-self-hint">{t.hint}</p>
        </div>
        {/* 格式切換放在卡片右上角（標題那一列右邊本來是空的），
            下面的程式碼區塊和「複製全部」跟著切換 */}
        <div className="links-self-formats" role="group" aria-label={t.format}>
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              className="links-self-format"
              aria-pressed={f.id === formatId}
              onClick={() => {
                setFormatId(f.id);
                if (copied === "all") setCopied(null);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="links-self-body">
        {/* 預覽：別人的友鏈頁上大概會長這樣 */}
        <div className="links-self-preview" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewAvatar} alt="" width={56} height={56} />
          <div>
            <div className="links-self-preview-name">{self.name}</div>
            <div className="links-self-preview-desc">{self.desc}</div>
          </div>
        </div>
        <dl className="links-self-fields">
          {KEYS.map((k) => (
            <div className="links-self-field" key={k}>
              <dt>{t.fields[k]}</dt>
              <dd>
                <code>{self[k]}</code>
                <button
                  type="button"
                  className="links-self-copy"
                  onClick={() => copy(k)}
                  aria-label={`${t.copy} ${t.fields[k]}`}
                >
                  {copied === k ? t.copied : t.copy}
                </button>
              </dd>
            </div>
          ))}
        </dl>
        {/* 第三欄：選一種格式，「複製全部」會複製出去的內容直接顯示出來 */}
        <div className="links-self-code">
          <div className="links-self-code-head">
            <span className="links-self-code-label">{format.label}</span>
            <button
              type="button"
              className={`links-self-copy-all${copied === "all" ? " is-done" : ""}`}
              onClick={() => copy("all")}
            >
              <span className="links-self-copy-all-icon" aria-hidden="true">
                {copied === "all" ? (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="9" width="12" height="12" rx="2.5" />
                    <path d="M15 9V5.5A2.5 2.5 0 0 0 12.5 3h-7A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15H9" />
                  </svg>
                )}
              </span>
              {copied === "all" ? t.copied : t.copyAll}
            </button>
          </div>
          <pre className="links-self-code-block" tabIndex={0} ref={blockRef}>
            {/* 換格式時重新掛載，觸發淡入 */}
            <code key={formatId}>{snippet}</code>
          </pre>
          {/* 成功時按鈕本身就會顯示「已複製」，這裡只在失敗時才看得到；
              成功的訊息仍然唸給螢幕報讀器 */}
          <span
            className={`links-self-status${copied === "failed" ? "" : " sr-only"}`}
            role="status"
            aria-live="polite"
          >
            {copied === "failed" ? t.copyFailed : copied ? t.copied : ""}
          </span>
        </div>
      </div>
    </section>
  );
}
