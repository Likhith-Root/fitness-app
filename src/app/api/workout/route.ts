import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { corrections, workoutLogs } from "@/db/schema";
import { resolveDateParam } from "@/lib/dates";
import { badRequest, json, readJson } from "@/lib/http";
import { payloadsDiffer, serializeWorkoutLog } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date");

  const rows = date
    ? await db
        .select()
        .from(workoutLogs)
        .where(eq(workoutLogs.logDate, resolveDateParam(date)))
        .orderBy(desc(workoutLogs.timestamp))
    : await db.select().from(workoutLogs).orderBy(desc(workoutLogs.timestamp)).limit(100);

  return json({ workout_logs: rows.map(serializeWorkoutLog) });
}

type SaveWorkoutBody = {
  exercise?: string;
  sets?: number;
  reps?: number;
  muscle_group?: string;
  est_calories_burned?: number;
  weight?: number | null;
  raw_input?: string;
  log_date?: string;
  original?: Record<string, unknown>;
};

export async function POST(request: Request) {
  try {
    const body = await readJson<SaveWorkoutBody>(request);
    if (!body.exercise || body.sets == null || body.reps == null) {
      return badRequest("exercise, sets, and reps are required");
    }

    const parsed = {
      exercise: String(body.exercise),
      sets: Number(body.sets),
      reps: Number(body.reps),
      muscleGroup: String(body.muscle_group || "full body"),
      estCaloriesBurned: Number(body.est_calories_burned ?? 0),
      weight: body.weight == null || body.weight === undefined ? null : Number(body.weight),
    };

    const inserted = await db
      .insert(workoutLogs)
      .values({
        ...parsed,
        rawInput: body.raw_input?.trim() || parsed.exercise,
        logDate: resolveDateParam(body.log_date),
      })
      .returning();

    const correctedPayload = {
      exercise: parsed.exercise,
      sets: parsed.sets,
      reps: parsed.reps,
      muscle_group: parsed.muscleGroup,
      est_calories_burned: parsed.estCaloriesBurned,
      weight: parsed.weight,
    };

    if (payloadsDiffer(body.original, correctedPayload)) {
      await db.insert(corrections).values({
        type: "workout",
        rawInput: body.raw_input?.trim() || parsed.exercise,
        originalPayload: body.original ?? {},
        correctedPayload,
      });
    }

    return json({ workout_log: serializeWorkoutLog(inserted[0]) }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save workout log";
    return json({ error: message }, 500);
  }
}
