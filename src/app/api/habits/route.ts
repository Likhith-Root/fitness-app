import { eq } from "drizzle-orm";
import { db } from "@/db";
import { habitChecks, habits } from "@/db/schema";
import { resolveDateParam, startOfWeekMonday, weekDates } from "@/lib/dates";
import { badRequest, json, readJson } from "@/lib/http";
import { serializeHabit } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const weekStart = startOfWeekMonday(resolveDateParam(url.searchParams.get("week_start")));
  const dates = weekDates(weekStart);

  const habitRows = await db.select().from(habits);
  const checkRows = await db.select().from(habitChecks);

  const checksByHabit = new Map<number, Record<string, boolean>>();
  for (const habit of habitRows) {
    checksByHabit.set(habit.id, Object.fromEntries(dates.map((date) => [date, false])));
  }
  for (const check of checkRows) {
    const bucket = checksByHabit.get(check.habitId);
    if (bucket && check.date in bucket) {
      bucket[check.date] = check.checked;
    }
  }

  return json({
    week_start: weekStart,
    dates,
    habits: habitRows.map((habit) => ({
      ...serializeHabit(habit),
      checks: checksByHabit.get(habit.id) ?? {},
    })),
  });
}

export async function POST(request: Request) {
  const body = await readJson<{ name?: string; goal?: number }>(request);
  const name = body.name?.trim();
  const goal = Number(body.goal);

  if (!name) {
    return badRequest("name is required");
  }
  if (!Number.isFinite(goal) || goal < 0) {
    return badRequest("goal must be a number");
  }

  const inserted = await db.insert(habits).values({ name, goal }).returning();
  return json({ habit: serializeHabit(inserted[0]) }, 201);
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return badRequest("id is required");
  }

  await db.delete(habitChecks).where(eq(habitChecks.habitId, id));
  const deleted = await db.delete(habits).where(eq(habits.id, id)).returning();
  if (!deleted[0]) {
    return json({ error: "Habit not found" }, 404);
  }
  return json({ ok: true });
}
