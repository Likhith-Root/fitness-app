import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { corrections, foodLogs } from "@/db/schema";
import { confirmKnownItem } from "@/lib/ai";
import { resolveDateParam } from "@/lib/dates";
import { badRequest, json, readJson } from "@/lib/http";
import { payloadsDiffer, serializeFoodLog } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date");

  const rows = date
    ? await db
        .select()
        .from(foodLogs)
        .where(eq(foodLogs.logDate, resolveDateParam(date)))
        .orderBy(desc(foodLogs.timestamp))
    : await db.select().from(foodLogs).orderBy(desc(foodLogs.timestamp)).limit(100);

  return json({ food_logs: rows.map(serializeFoodLog) });
}

type SaveFoodBody = {
  item?: string;
  qty?: number;
  estimated_grams?: number;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  confidence?: number;
  raw_input?: string;
  log_date?: string;
  original?: Record<string, unknown>;
};

export async function POST(request: Request) {
  try {
    const body = await readJson<SaveFoodBody>(request);
    if (!body.item || body.qty == null || body.calories == null) {
      return badRequest("item, qty, and calories are required");
    }

    const parsed = {
      item: String(body.item),
      qty: Number(body.qty),
      estimated_grams: Number(body.estimated_grams ?? 0),
      calories: Number(body.calories),
      protein: Number(body.protein ?? 0),
      carbs: Number(body.carbs ?? 0),
      fat: Number(body.fat ?? 0),
      confidence: Number(body.confidence ?? 1),
    };

    const inserted = await db
      .insert(foodLogs)
      .values({
        item: parsed.item,
        qty: parsed.qty,
        estimatedGrams: parsed.estimated_grams,
        calories: parsed.calories,
        protein: parsed.protein,
        carbs: parsed.carbs,
        fat: parsed.fat,
        confidence: parsed.confidence,
        rawInput: body.raw_input?.trim() || parsed.item,
        logDate: resolveDateParam(body.log_date),
      })
      .returning();

    await confirmKnownItem(parsed);

    if (payloadsDiffer(body.original, parsed)) {
      await db.insert(corrections).values({
        type: "food",
        rawInput: body.raw_input?.trim() || parsed.item,
        originalPayload: body.original ?? {},
        correctedPayload: parsed,
      });
    }

    return json({ food_log: serializeFoodLog(inserted[0]) }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save food log";
    return json({ error: message }, 500);
  }
}
