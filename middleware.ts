import { NextResponse, type NextRequest } from "next/server";
import { localeFromPath, localizePath } from "./app/lib/i18n";
import { findProject } from "./app/lib/projectRoutes";
import { projectPath } from "./app/lib/projectUrls";

// 舊版專案網址是 /projects?project=<slug>（彈窗），現在每個專案有自己的詳細頁。
// 這個轉址原本寫在頁面裡讀 searchParams，會讓整個 /projects 變成每次請求都 SSR；
// 移到 middleware 後列表頁就能靜態預渲染。matcher 只涵蓋兩個列表路由。
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const legacySlug = searchParams.get("project");
  if (!legacySlug) return NextResponse.next();
  const project = findProject(legacySlug);
  if (!project) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = localizePath(projectPath(project), localeFromPath(pathname));
  const params = new URLSearchParams();
  const query = searchParams.get("q");
  if (query) params.set("q", query);
  if (searchParams.get("view") === "design") params.set("view", "design");
  url.search = params.size ? `?${params}` : "";
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/projects", "/en/projects"],
};
