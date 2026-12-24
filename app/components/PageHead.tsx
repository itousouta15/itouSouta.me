import type { ReactNode } from "react";

interface PageHeadProps {
  title: string;
  /** 頁面右上角的功能連結（例如履歷、RSS）。沒有就不畫這一列。 */
  action?: ReactNode;
}

/**
 * 分頁不再畫標題列與返回鈕（回上一層走導覽列）。標題只留給螢幕閱讀器和
 * 搜尋引擎當 h1；有 action 的頁面（關於、經歷、文章）才在右上角放那顆連結。
 */
export default function PageHead({ title, action }: PageHeadProps) {
  return (
    <>
      <h1 className="sr-only">{title}</h1>
      {action && (
        <div className="page-head">
          <div className="page-head-action">{action}</div>
        </div>
      )}
    </>
  );
}
