"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import PrintButton from "./PrintButton";
import { resumeLinks, type ResumeLanguage } from "./resumeLanguage";

const A4_WIDTH_PX = (210 * 96) / 25.4;

export default function ResumePreview({
  children,
  language,
}: {
  children: ReactNode;
  language: ResumeLanguage;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [showPaper, setShowPaper] = useState(false);
  const english = language === "en";
  const alternateLanguage = english ? "zh-TW" : "en";

  useEffect(() => {
    const container = ref.current;
    if (!container || !CSS.supports("zoom", "1")) return;

    let previousWidth = 0;
    const fitPaper = () => {
      const width = container.clientWidth;
      if (!width || width === previousWidth) return;
      previousWidth = width;
      container.style.setProperty(
        "--resume-preview-scale",
        String(width / A4_WIDTH_PX)
      );
    };

    fitPaper();
    const observer = new ResizeObserver(fitPaper);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="resume-page" lang={language} ref={ref}>
      <nav
        className="resume-toolbar"
        aria-label={english ? "Résumé actions" : "履歷操作"}
      >
        <Link href="/">← itouSouta.me</Link>
        <div className="resume-actions">
          <Link
            href={resumeLinks[alternateLanguage]}
            hrefLang={alternateLanguage}
            lang={alternateLanguage}
            className="resume-language"
          >
            {english ? "中文" : "English"}
          </Link>
          <PrintButton label={english ? "Print" : "列印"} />
          <a href={`/resume-${language}.pdf`} download>
            {english ? "Download PDF" : "下載 PDF"}
          </a>
        </div>
        <div
          className="resume-view-options"
          role="group"
          aria-label={english ? "Preview mode" : "預覽模式"}
        >
          <button
            type="button"
            aria-pressed={!showPaper}
            onClick={() => setShowPaper(false)}
          >
            {english ? "Reading view" : "手機閱讀"}
          </button>
          <button
            type="button"
            aria-pressed={showPaper}
            onClick={() => setShowPaper(true)}
          >
            {english ? "A4 preview" : "A4 預覽"}
          </button>
        </div>
      </nav>
      <article
        className="resume-sheet"
        aria-labelledby="resume-name"
        data-print-preview={showPaper ? "" : undefined}
      >
        {children}
      </article>
    </div>
  );
}
