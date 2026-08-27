import { desc, ilike } from "drizzle-orm";
import { db } from "@/db";
import { workoutLogs } from "@/db/schema";
import { badRequest, json } from "@/lib/http";
import { serializeWorkoutLog } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const name = url.searchParams.get("name")?.trim();
  if (!name) {
    return badRequest("name is required");
  }

  const rows = await db
    .select()
    .from(workoutLogs)
    .where(ilike(workoutLogs.exercise, name))
    .orderBy(desc(workoutLogs.timestamp));

  return json({
    exercise: name,
    logs: rows.map(serializeWorkoutLog),
  });
}
