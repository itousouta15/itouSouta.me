import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { localizePath, type Locale } from "../../lib/i18n";

/** Render the project story on the server; the Markdown parser stays out of
 * the gallery/search client bundles. The page already owns the only h1. */
export default function ProjectMarkdown({
  content,
  locale = "zh",
}: {
  content: string;
  locale?: Locale;
}) {
  return (
    <div className="project-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          a: ({ href, title, children }) => {
            const external = /^https?:\/\//i.test(href ?? "");
            return (
              <a
                href={href ? localizePath(href, locale) : href}
                title={title}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div
              className="project-markdown-table"
              tabIndex={0}
              role="region"
              aria-label={
                locale === "en" ? "Project content table" : "專案內容表格"
              }
            >
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
