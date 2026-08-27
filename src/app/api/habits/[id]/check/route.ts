import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { habitChecks, habits } from "@/db/schema";
import { isValidISODate } from "@/lib/dates";
import { badRequest, json, notFound, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const { id } = await context.params;
  const habitId = Number(id);
  if (!Number.isInteger(habitId)) {
    return notFound("Invalid habit id");
  }

  const existing = await db.select().from(habits).where(eq(habits.id, habitId)).limit(1);
  if (!existing[0]) {
    return notFound("Habit not found");
  }

  const body = await readJson<{ date?: string; checked?: boolean }>(request);
  if (!body.date || !isValidISODate(body.date)) {
    return badRequest("date must be YYYY-MM-DD");
  }

  const checked = body.checked ?? true;
  const current = await db
    .select()
    .from(habitChecks)
    .where(and(eq(habitChecks.habitId, habitId), eq(habitChecks.date, body.date)))
    .limit(1);

  if (current[0]) {
    const updated = await db
      .update(habitChecks)
      .set({ checked })
      .where(eq(habitChecks.id, current[0].id))
      .returning();
    return json({ check: updated[0] });
  }

  const inserted = await db
    .insert(habitChecks)
    .values({
      habitId,
      date: body.date,
      checked,
    })
    .returning();

  return json({ check: inserted[0] }, 201);
}
