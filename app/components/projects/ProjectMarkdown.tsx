import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { articleHeadings, remarkArticleHeadings } from "../../lib/blogMarkdown";
import { localizePath, type Locale } from "../../lib/i18n";

export function projectHeadings(content: string) {
  return articleHeadings(
    unified().use(remarkParse).use(remarkGfm).parse(content)
  );
}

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
        remarkPlugins={[remarkGfm, remarkArticleHeadings]}
        skipHtml
        components={{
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
