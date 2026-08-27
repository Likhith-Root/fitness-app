import { eq } from "drizzle-orm";
import { db } from "@/db";
import { habitChecks, habits } from "@/db/schema";
import { badRequest, json, notFound, readJson } from "@/lib/http";
import { serializeHabit } from "@/lib/serializers";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const habitId = Number(id);
  if (!Number.isInteger(habitId)) {
    return notFound("Invalid habit id");
  }

  const existing = await db.select().from(habits).where(eq(habits.id, habitId)).limit(1);
  if (!existing[0]) {
    return notFound("Habit not found");
  }

  const body = await readJson<{ name?: string; goal?: number }>(request);
  const name = body.name?.trim();
  const goal = body.goal;

  if (name !== undefined && !name) {
    return badRequest("name cannot be empty");
  }
  if (goal !== undefined && (!Number.isFinite(Number(goal)) || Number(goal) < 0)) {
    return badRequest("goal must be a number");
  }

  const updated = await db
    .update(habits)
    .set({
      name: name ?? existing[0].name,
      goal: goal == null ? existing[0].goal : Number(goal),
    })
    .where(eq(habits.id, habitId))
    .returning();

  return json({ habit: serializeHabit(updated[0]) });
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const habitId = Number(id);
  if (!Number.isInteger(habitId)) {
    return notFound("Invalid habit id");
  }

  await db.delete(habitChecks).where(eq(habitChecks.habitId, habitId));
  const deleted = await db.delete(habits).where(eq(habits.id, habitId)).returning();
  if (!deleted[0]) {
    return notFound("Habit not found");
  }
  return json({ ok: true });
}
