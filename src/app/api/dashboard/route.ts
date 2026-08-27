import { getDashboard } from "@/lib/dashboard";
import { resolveDateParam } from "@/lib/dates";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = resolveDateParam(url.searchParams.get("date"));
  const dashboard = await getDashboard(date);
  return json(dashboard);
}
