import { eq } from "drizzle-orm";
import { db } from "@/db";
import { workoutLogs } from "@/db/schema";
import { json, notFound, readJson } from "@/lib/http";
import { serializeWorkoutLog } from "@/lib/serializers";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const workoutId = Number(id);
  if (!Number.isInteger(workoutId)) {
    return notFound("Invalid workout log id");
  }

  const existing = await db.select().from(workoutLogs).where(eq(workoutLogs.id, workoutId)).limit(1);
  if (!existing[0]) {
    return notFound("Workout log not found");
  }

  const body = await readJson<Record<string, unknown>>(request);
  const updated = await db
    .update(workoutLogs)
    .set({
      exercise: body.exercise != null ? String(body.exercise) : existing[0].exercise,
      sets: body.sets != null ? Number(body.sets) : existing[0].sets,
      reps: body.reps != null ? Number(body.reps) : existing[0].reps,
      muscleGroup: body.muscle_group != null ? String(body.muscle_group) : existing[0].muscleGroup,
      estCaloriesBurned:
        body.est_calories_burned != null ? Number(body.est_calories_burned) : existing[0].estCaloriesBurned,
      weight: body.weight === undefined ? existing[0].weight : body.weight == null ? null : Number(body.weight),
    })
    .where(eq(workoutLogs.id, workoutId))
    .returning();

  return json({ workout_log: serializeWorkoutLog(updated[0]) });
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const workoutId = Number(id);
  if (!Number.isInteger(workoutId)) {
    return notFound("Invalid workout log id");
  }

  const deleted = await db.delete(workoutLogs).where(eq(workoutLogs.id, workoutId)).returning();
  if (!deleted[0]) {
    return notFound("Workout log not found");
  }

  return json({ ok: true });
}
