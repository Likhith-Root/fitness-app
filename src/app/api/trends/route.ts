import { desc } from "drizzle-orm";
import { db } from "@/db";
import { workoutLogs } from "@/db/schema";
import { getTrends } from "@/lib/dashboard";
import { resolveDateParam } from "@/lib/dates";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = resolveDateParam(url.searchParams.get("date"));
  const days = Number(url.searchParams.get("days") || 14);
  const daysSafe = Number.isFinite(days) ? Math.min(Math.max(days, 7), 60) : 14;

  const daysSeries = await getTrends(date, daysSafe);
  const workouts = await db
    .select({ exercise: workoutLogs.exercise })
    .from(workoutLogs)
    .orderBy(desc(workoutLogs.timestamp))
    .limit(200);

  const exercises = Array.from(new Set(workouts.map((row) => row.exercise)));
  return json({ days: daysSeries, exercises });
}
