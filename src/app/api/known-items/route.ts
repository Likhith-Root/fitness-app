import { desc } from "drizzle-orm";
import { db } from "@/db";
import { knownItems } from "@/db/schema";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(knownItems).orderBy(desc(knownItems.confirmCount));
  return json({
    known_items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      calories: row.calories,
      protein: row.protein,
      carbs: row.carbs,
      fat: row.fat,
      confirm_count: row.confirmCount,
    })),
  });
}
