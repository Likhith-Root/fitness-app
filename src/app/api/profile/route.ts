import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userProfile } from "@/db/schema";
import { badRequest, json, readJson } from "@/lib/http";
import { ensureProfile, serializeProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

export async function GET() {
  const profile = await ensureProfile();
  return json({ profile });
}

export async function PUT(request: Request) {
  const existing = await ensureProfile();
  const body = await readJson<Record<string, unknown>>(request);

  const next = {
    bodyweight: body.bodyweight != null ? Number(body.bodyweight) : existing.bodyweight,
    dailyCalorieTarget:
      body.daily_calorie_target != null ? Number(body.daily_calorie_target) : existing.daily_calorie_target,
    proteinTarget: body.protein_target != null ? Number(body.protein_target) : existing.protein_target,
    carbTarget: body.carb_target != null ? Number(body.carb_target) : existing.carb_target,
    fatTarget: body.fat_target != null ? Number(body.fat_target) : existing.fat_target,
    bmr: body.bmr != null ? Number(body.bmr) : existing.bmr,
  };

  if (Object.values(next).some((value) => !Number.isFinite(value) || value <= 0)) {
    return badRequest("profile fields must be positive numbers");
  }

  const updated = await db.update(userProfile).set(next).where(eq(userProfile.id, existing.id)).returning();
  return json({ profile: serializeProfile(updated[0]) });
}
