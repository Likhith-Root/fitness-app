import { eq } from "drizzle-orm";
import { db } from "@/db";
import { foodLogs } from "@/db/schema";
import { confirmKnownItem } from "@/lib/ai";
import { json, notFound, readJson } from "@/lib/http";
import { serializeFoodLog } from "@/lib/serializers";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const foodId = Number(id);
  if (!Number.isInteger(foodId)) {
    return notFound("Invalid food log id");
  }

  const existing = await db.select().from(foodLogs).where(eq(foodLogs.id, foodId)).limit(1);
  if (!existing[0]) {
    return notFound("Food log not found");
  }

  const body = await readJson<Record<string, unknown>>(request);
  const next = {
    item: body.item != null ? String(body.item) : existing[0].item,
    qty: body.qty != null ? Number(body.qty) : existing[0].qty,
    estimatedGrams: body.estimated_grams != null ? Number(body.estimated_grams) : existing[0].estimatedGrams,
    calories: body.calories != null ? Number(body.calories) : existing[0].calories,
    protein: body.protein != null ? Number(body.protein) : existing[0].protein,
    carbs: body.carbs != null ? Number(body.carbs) : existing[0].carbs,
    fat: body.fat != null ? Number(body.fat) : existing[0].fat,
    confidence: body.confidence != null ? Number(body.confidence) : existing[0].confidence,
  };

  const updated = await db.update(foodLogs).set(next).where(eq(foodLogs.id, foodId)).returning();
  await confirmKnownItem({
    item: next.item,
    qty: next.qty,
    estimated_grams: next.estimatedGrams,
    calories: next.calories,
    protein: next.protein,
    carbs: next.carbs,
    fat: next.fat,
    confidence: next.confidence,
  });

  return json({ food_log: serializeFoodLog(updated[0]) });
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const foodId = Number(id);
  if (!Number.isInteger(foodId)) {
    return notFound("Invalid food log id");
  }

  const deleted = await db.delete(foodLogs).where(eq(foodLogs.id, foodId)).returning();
  if (!deleted[0]) {
    return notFound("Food log not found");
  }

  return json({ ok: true });
}
