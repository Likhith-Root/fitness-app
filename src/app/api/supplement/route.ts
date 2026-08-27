import { eq } from "drizzle-orm";
import { db } from "@/db";
import { supplementLog } from "@/db/schema";
import { getSupplementStreak } from "@/lib/dashboard";
import { isValidISODate, resolveDateParam } from "@/lib/dates";
import { badRequest, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = resolveDateParam(url.searchParams.get("date"));
  const row = await db.select().from(supplementLog).where(eq(supplementLog.date, date)).limit(1);
  const streak = await getSupplementStreak(date);
  return json({
    date,
    taken: row[0]?.taken ?? false,
    streak,
  });
}

export async function POST(request: Request) {
  const body = await readJson<{ date?: string; taken?: boolean }>(request);
  const date = body.date ?? resolveDateParam(null);
  if (!isValidISODate(date)) {
    return badRequest("date must be YYYY-MM-DD");
  }

  const existing = await db.select().from(supplementLog).where(eq(supplementLog.date, date)).limit(1);
  const taken = body.taken ?? !(existing[0]?.taken ?? false);

  if (existing[0]) {
    await db.update(supplementLog).set({ taken }).where(eq(supplementLog.id, existing[0].id));
  } else {
    await db.insert(supplementLog).values({ date, taken });
  }

  const streak = await getSupplementStreak(date);
  return json({ date, taken, streak });
}
