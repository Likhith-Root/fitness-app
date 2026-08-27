import { db } from "@/db";
import { userProfile } from "@/db/schema";
import type { UserProfile } from "@/lib/types";

const DEFAULT_PROFILE = {
  bodyweight: 70,
  dailyCalorieTarget: 2200,
  proteinTarget: 140,
  carbTarget: 250,
  fatTarget: 70,
  bmr: 1690,
};

export function serializeProfile(row: typeof userProfile.$inferSelect): UserProfile {
  return {
    id: row.id,
    bodyweight: row.bodyweight,
    daily_calorie_target: row.dailyCalorieTarget,
    protein_target: row.proteinTarget,
    carb_target: row.carbTarget,
    fat_target: row.fatTarget,
    bmr: row.bmr,
  };
}

export async function ensureProfile(): Promise<UserProfile> {
  const existing = await db.select().from(userProfile).limit(1);
  if (existing[0]) {
    return serializeProfile(existing[0]);
  }

  const inserted = await db.insert(userProfile).values(DEFAULT_PROFILE).returning();
  return serializeProfile(inserted[0]);
}
