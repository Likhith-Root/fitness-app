import { and, eq, gte, ilike } from "drizzle-orm";
import { db } from "@/db";
import { knownItems } from "@/db/schema";
import type { FoodParseResult } from "@/lib/types";

type FoodRef = {
  aliases: string[];
  item: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

const HOSTEL_FOOD: FoodRef[] = [
  {
    aliases: ["dosa", "dosai", "dosas"],
    item: "hostel dosa",
    grams: 80,
    calories: 133,
    protein: 2.6,
    carbs: 22,
    fat: 3.8,
  },
  {
    aliases: ["idli", "idlis"],
    item: "idli",
    grams: 40,
    calories: 58,
    protein: 2,
    carbs: 12,
    fat: 0.3,
  },
  {
    aliases: ["chutney"],
    item: "coconut chutney",
    grams: 30,
    calories: 42,
    protein: 0.8,
    carbs: 2.2,
    fat: 3.6,
  },
  {
    aliases: ["sambar", "sambhar"],
    item: "sambar",
    grams: 150,
    calories: 78,
    protein: 3.5,
    carbs: 12,
    fat: 1.6,
  },
  {
    aliases: ["rice", "plain rice", "mess rice"],
    item: "mess rice",
    grams: 180,
    calories: 234,
    protein: 4.3,
    carbs: 51,
    fat: 0.4,
  },
  {
    aliases: ["dal", "daal", "sambar dal"],
    item: "dal",
    grams: 150,
    calories: 132,
    protein: 8,
    carbs: 18,
    fat: 3.2,
  },
  {
    aliases: ["roti", "chapati", "chapathi", "phulka"],
    item: "chapati",
    grams: 40,
    calories: 106,
    protein: 3.1,
    carbs: 18,
    fat: 2.4,
  },
  {
    aliases: ["egg", "eggs", "boiled egg"],
    item: "boiled egg",
    grams: 50,
    calories: 78,
    protein: 6.3,
    carbs: 0.6,
    fat: 5.3,
  },
  {
    aliases: ["omelette", "omelet"],
    item: "omelette",
    grams: 80,
    calories: 154,
    protein: 11,
    carbs: 1.2,
    fat: 12,
  },
  {
    aliases: ["chicken", "chicken curry"],
    item: "chicken curry",
    grams: 150,
    calories: 243,
    protein: 22,
    carbs: 6,
    fat: 14,
  },
  {
    aliases: ["paneer"],
    item: "paneer",
    grams: 80,
    calories: 212,
    protein: 14,
    carbs: 3,
    fat: 16,
  },
  {
    aliases: ["curd", "dahi", "yogurt"],
    item: "curd",
    grams: 100,
    calories: 61,
    protein: 3.5,
    carbs: 4.7,
    fat: 3.3,
  },
  {
    aliases: ["banana", "bananas"],
    item: "banana",
    grams: 118,
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
  },
  {
    aliases: ["milk", "toned milk"],
    item: "milk",
    grams: 200,
    calories: 102,
    protein: 6.8,
    carbs: 10,
    fat: 4.2,
  },
  {
    aliases: ["whey", "protein shake", "whey shake"],
    item: "whey shake",
    grams: 30,
    calories: 120,
    protein: 24,
    carbs: 3,
    fat: 1.5,
  },
  {
    aliases: ["poha"],
    item: "poha",
    grams: 160,
    calories: 250,
    protein: 5,
    carbs: 42,
    fat: 7,
  },
  {
    aliases: ["upma"],
    item: "upma",
    grams: 180,
    calories: 210,
    protein: 5,
    carbs: 34,
    fat: 6,
  },
  {
    aliases: ["maggi", "noodles"],
    item: "maggi",
    grams: 140,
    calories: 310,
    protein: 7,
    carbs: 42,
    fat: 12,
  },
];

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function extractQty(text: string): number {
  const leading = text.match(/^(\d+(?:\.\d+)?)\s*(x|×)?\s*/i);
  if (leading) {
    return Number(leading[1]);
  }
  const ofMatch = text.match(/(\d+(?:\.\d+)?)\s+(plates?|bowls?|cups?|pieces?|pcs|servings?)/i);
  if (ofMatch) {
    return Number(ofMatch[1]);
  }
  return 1;
}

function findRefs(text: string): FoodRef[] {
  const lower = text.toLowerCase();
  return HOSTEL_FOOD.filter((ref) =>
    ref.aliases.some((alias) => new RegExp(`\\b${alias}\\b`, "i").test(lower)),
  );
}

function mockParseFood(text: string): FoodParseResult {
  const qty = extractQty(text.trim());
  const refs = findRefs(text);

  if (refs.length > 0) {
    const primary = refs[0];
    const extras = refs.slice(1);
    const calories = primary.calories * qty + extras.reduce((sum, ref) => sum + ref.calories, 0);
    const protein = primary.protein * qty + extras.reduce((sum, ref) => sum + ref.protein, 0);
    const carbs = primary.carbs * qty + extras.reduce((sum, ref) => sum + ref.carbs, 0);
    const fat = primary.fat * qty + extras.reduce((sum, ref) => sum + ref.fat, 0);
    const grams = primary.grams * qty + extras.reduce((sum, ref) => sum + ref.grams, 0);
    const extrasLabel = extras.map((ref) => `with ${ref.item}`).join(" ");
    return {
      item: extrasLabel ? `${primary.item} ${extrasLabel}` : primary.item,
      qty,
      estimated_grams: round1(grams),
      calories: round1(calories),
      protein: round1(protein),
      carbs: round1(carbs),
      fat: round1(fat),
      confidence: extras.length > 0 ? 0.72 : 0.8,
    };
  }

  const cleaned = text.replace(/^\d+(?:\.\d+)?\s*(x|×)?\s*/i, "").trim() || "hostel meal";
  return {
    item: cleaned.slice(0, 80),
    qty,
    estimated_grams: 250 * qty,
    calories: 350 * qty,
    protein: 12 * qty,
    carbs: 45 * qty,
    fat: 12 * qty,
    confidence: 0.35,
  };
}

async function lookupKnownItem(text: string): Promise<FoodParseResult | null> {
  const qty = extractQty(text.trim());
  const cleaned = text
    .toLowerCase()
    .replace(/^\d+(?:\.\d+)?\s*(x|×)?\s*/i, "")
    .trim();

  if (!cleaned) {
    return null;
  }

  const cached = await db
    .select()
    .from(knownItems)
    .where(and(ilike(knownItems.name, cleaned), gte(knownItems.confirmCount, 3)))
    .limit(1);

  if (cached.length === 0) {
    return null;
  }

  const item = cached[0];
  return {
    item: item.name,
    qty,
    estimated_grams: round1(100 * qty),
    calories: round1(item.calories * qty),
    protein: round1(item.protein * qty),
    carbs: round1(item.carbs * qty),
    fat: round1(item.fat * qty),
    confidence: 0.95,
  };
}

export async function parse_food_entry(text: string): Promise<FoodParseResult> {
  const cached = await lookupKnownItem(text);
  if (cached) {
    return cached;
  }

  // TODO: wire real OpenRouter call here
  // return await callOpenRouter<FoodParseResult>([
  //   { role: "system", content: "Extract a food log as JSON..." },
  //   { role: "user", content: text },
  // ]);

  return mockParseFood(text);
}

export async function confirmKnownItem(parsed: FoodParseResult): Promise<void> {
  const name = parsed.item.trim().toLowerCase();
  const perUnit = {
    calories: parsed.qty ? parsed.calories / parsed.qty : parsed.calories,
    protein: parsed.qty ? parsed.protein / parsed.qty : parsed.protein,
    carbs: parsed.qty ? parsed.carbs / parsed.qty : parsed.carbs,
    fat: parsed.qty ? parsed.fat / parsed.qty : parsed.fat,
  };

  const existing = await db.select().from(knownItems).where(eq(knownItems.name, name)).limit(1);

  if (existing.length === 0) {
    await db.insert(knownItems).values({
      name,
      calories: perUnit.calories,
      protein: perUnit.protein,
      carbs: perUnit.carbs,
      fat: perUnit.fat,
      confirmCount: 1,
    });
    return;
  }

  await db
    .update(knownItems)
    .set({
      calories: perUnit.calories,
      protein: perUnit.protein,
      carbs: perUnit.carbs,
      fat: perUnit.fat,
      confirmCount: existing[0].confirmCount + 1,
    })
    .where(eq(knownItems.id, existing[0].id));
}
