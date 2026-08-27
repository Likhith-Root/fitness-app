import { eq } from "drizzle-orm";
import { db } from "@/db";
import { dailySummaries } from "@/db/schema";
import { getDashboard } from "@/lib/dashboard";
import { resolveDateParam } from "@/lib/dates";
import { json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = resolveDateParam(url.searchParams.get("date"));
  const existing = await db.select().from(dailySummaries).where(eq(dailySummaries.date, date)).limit(1);

  return json({
    date,
    summary: existing[0]
      ? {
          content: existing[0].content,
          generated_at: existing[0].generatedAt.toISOString(),
        }
      : null,
  });
}

export async function POST(request: Request) {
  const body = await readJson<{ date?: string }>(request).catch(() => ({ date: undefined }));
  const date = resolveDateParam(body.date);
  const existing = await db.select().from(dailySummaries).where(eq(dailySummaries.date, date)).limit(1);

  if (existing[0]) {
    return json({
      date,
      summary: {
        content: existing[0].content,
        generated_at: existing[0].generatedAt.toISOString(),
      },
      reused: true,
    });
  }

  // TODO: wire real OpenRouter call here for nightly summary generation
  const dashboard = await getDashboard(date);
  const content = [
    `Nightly summary for ${date} (mock).`,
    `Ate ${dashboard.calories_eaten} kcal, burned ${dashboard.calories_burned} kcal, net ${dashboard.net}.`,
    `Macros: ${dashboard.protein}g P / ${dashboard.carbs}g C / ${dashboard.fat}g F.`,
    `Flag vs BMR+workouts: ${dashboard.over_under.flag} (${dashboard.over_under.delta} kcal).`,
    `Creatine streak: ${dashboard.supplement.streak} day(s).`,
  ].join(" ");

  const inserted = await db.insert(dailySummaries).values({ date, content }).returning();
  return json({
    date,
    summary: {
      content: inserted[0].content,
      generated_at: inserted[0].generatedAt.toISOString(),
    },
    reused: false,
  });
}
