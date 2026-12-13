import { notFound } from "next/navigation";

/* 多個根 layout 時，沒有對應路由的網址不會套用任何 layout 的 not-found，
   用這個 catch-all 把未知網址導進本語言的 404 頁。 */
export default function UnknownPage() {
  notFound();
}
