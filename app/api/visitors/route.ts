import { NextResponse } from "next/server";
import { getVisitorCount } from "../../lib/kv";
import { unavailable } from "../../template/availability";

export const dynamic = "force-dynamic";

// 切換前正式站的累計 UV，只在顯示時加一次，不寫入 KV。
const configured = Number(process.env.VISITOR_COUNT_BASE || 0);
const base =
  Number.isSafeInteger(configured) && configured >= 0 ? configured : 0;
const headers = { "Cache-Control": "no-store" };
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function respond(id?: string) {
  try {
    const count = await getVisitorCount(id);
    return NextResponse.json({ count: base + count }, { headers });
  } catch {
    return new NextResponse(null, { status: 503, headers });
  }
}

export function GET() {
  return unavailable("visitorCounter") ?? respond();
}

export async function POST(request: Request) {
  const disabled = unavailable("visitorCounter");
  if (disabled) return disabled;
  if (request.headers.get("content-type") !== "application/json") {
    return new NextResponse(null, { status: 415, headers });
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string" || !uuid.test(body.id)) {
    return new NextResponse(null, { status: 400, headers });
  }
  return respond(body.id.toLowerCase());
}
