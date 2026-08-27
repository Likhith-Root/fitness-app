import type { foodLogs, workoutLogs, favorites, habits } from "@/db/schema";
import type { Favorite, FoodLog, Habit, WorkoutLog } from "@/lib/types";

export function serializeFoodLog(row: typeof foodLogs.$inferSelect): FoodLog {
  return {
    id: row.id,
    timestamp: row.timestamp.toISOString(),
    log_date: row.logDate,
    item: row.item,
    qty: row.qty,
    estimated_grams: row.estimatedGrams,
    calories: row.calories,
    protein: row.protein,
    carbs: row.carbs,
    fat: row.fat,
    confidence: row.confidence,
    raw_input: row.rawInput,
  };
}

export function serializeWorkoutLog(row: typeof workoutLogs.$inferSelect): WorkoutLog {
  return {
    id: row.id,
    timestamp: row.timestamp.toISOString(),
    log_date: row.logDate,
    exercise: row.exercise,
    sets: row.sets,
    reps: row.reps,
    muscle_group: row.muscleGroup,
    est_calories_burned: row.estCaloriesBurned,
    weight: row.weight,
    raw_input: row.rawInput,
  };
}

export function serializeHabit(row: typeof habits.$inferSelect): Habit {
  return {
    id: row.id,
    name: row.name,
    goal: row.goal,
  };
}

export function serializeFavorite(row: typeof favorites.$inferSelect): Favorite {
  return {
    id: row.id,
    type: row.type === "workout" ? "workout" : "food",
    label: row.label,
    payload_json: row.payloadJson,
  };
}

export function payloadsDiffer(
  original: Record<string, unknown> | null | undefined,
  corrected: Record<string, unknown>,
): boolean {
  if (!original) {
    return false;
  }
  return JSON.stringify(original) !== JSON.stringify(corrected);
}
