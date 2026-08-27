import { db } from "@/db";
import {
  corrections,
  dailySummaries,
  favorites,
  foodLogs,
  habitChecks,
  habits,
  knownItems,
  supplementLog,
  userProfile,
  workoutLogs,
} from "@/db/schema";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

/**
 * Weekly auto-export hook. Returns a full JSON dump of local data.
 * A cron job can later hit this and persist the file.
 */
export async function GET() {
  const [
    food,
    workouts,
    items,
    habitRows,
    checkRows,
    favoriteRows,
    profileRows,
    supplementRows,
    summaryRows,
    correctionRows,
  ] = await Promise.all([
    db.select().from(foodLogs),
    db.select().from(workoutLogs),
    db.select().from(knownItems),
    db.select().from(habits),
    db.select().from(habitChecks),
    db.select().from(favorites),
    db.select().from(userProfile),
    db.select().from(supplementLog),
    db.select().from(dailySummaries),
    db.select().from(corrections),
  ]);

  return json({
    exported_at: new Date().toISOString(),
    // TODO: write this payload to object storage / email on a weekly cron
    tables: {
      food_logs: food,
      workout_logs: workouts,
      known_items: items,
      habits: habitRows,
      habit_checks: checkRows,
      favorites: favoriteRows,
      user_profile: profileRows,
      supplement_log: supplementRows,
      daily_summaries: summaryRows,
      corrections: correctionRows,
    },
  });
}
