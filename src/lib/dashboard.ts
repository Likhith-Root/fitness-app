import { and, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { foodLogs, supplementLog, workoutLogs } from "@/db/schema";
import { addDays, dateRangeInclusive } from "@/lib/dates";
import { ensureProfile } from "@/lib/profile";
import { serializeFoodLog, serializeWorkoutLog } from "@/lib/serializers";
import type { DashboardPayload, OverUnderFlag, TrendDay } from "@/lib/types";

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function pct(part: number, whole: number): number {
  if (whole <= 0) {
    return 0;
  }
  return round1((part / whole) * 100);
}

export async function getSupplementStreak(throughDate: string): Promise<number> {
  const rows = await db
    .select()
    .from(supplementLog)
    .where(lte(supplementLog.date, throughDate));

  const taken = new Set(rows.filter((row) => row.taken).map((row) => row.date));
  let streak = 0;
  let cursor = throughDate;

  if (!taken.has(cursor)) {
    cursor = addDays(cursor, -1);
  }

  while (taken.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export async function getDashboard(date: string): Promise<DashboardPayload> {
  const profile = await ensureProfile();

  const foods = await db
    .select()
    .from(foodLogs)
    .where(eq(foodLogs.logDate, date))
    .orderBy(desc(foodLogs.timestamp));

  const workouts = await db
    .select()
    .from(workoutLogs)
    .where(eq(workoutLogs.logDate, date))
    .orderBy(desc(workoutLogs.timestamp));

  const supplement = await db
    .select()
    .from(supplementLog)
    .where(eq(supplementLog.date, date))
    .limit(1);

  const caloriesEaten = foods.reduce((sum, row) => sum + row.calories, 0);
  const protein = foods.reduce((sum, row) => sum + row.protein, 0);
  const carbs = foods.reduce((sum, row) => sum + row.carbs, 0);
  const fat = foods.reduce((sum, row) => sum + row.fat, 0);
  const caloriesBurned = workouts.reduce((sum, row) => sum + row.estCaloriesBurned, 0);

  const proteinKcal = protein * 4;
  const carbsKcal = carbs * 4;
  const fatKcal = fat * 9;
  const macroTotal = proteinKcal + carbsKcal + fatKcal;

  const remaining = profile.daily_calorie_target - caloriesEaten;
  const maintenance = profile.bmr + caloriesBurned;
  const delta = caloriesEaten - maintenance;

  let flag: OverUnderFlag = "on_target";
  if (delta > 50) {
    flag = "over";
  } else if (delta < -50) {
    flag = "under";
  }

  const taken = supplement[0]?.taken ?? false;
  const streak = await getSupplementStreak(date);

  return {
    date,
    calories_eaten: round1(caloriesEaten),
    calories_burned: round1(caloriesBurned),
    net: round1(caloriesEaten - caloriesBurned),
    protein: round1(protein),
    carbs: round1(carbs),
    fat: round1(fat),
    targets: profile,
    macro_pie: {
      protein_kcal: round1(proteinKcal),
      carbs_kcal: round1(carbsKcal),
      fat_kcal: round1(fatKcal),
      protein_pct: pct(proteinKcal, macroTotal),
      carbs_pct: pct(carbsKcal, macroTotal),
      fat_pct: pct(fatKcal, macroTotal),
    },
    calorie_budget: {
      eaten: round1(caloriesEaten),
      remaining: round1(remaining),
      target: profile.daily_calorie_target,
      remaining_pct: pct(Math.max(remaining, 0), profile.daily_calorie_target),
      eaten_pct: pct(Math.min(caloriesEaten, profile.daily_calorie_target), profile.daily_calorie_target),
    },
    over_under: {
      flag,
      eaten: round1(caloriesEaten),
      maintenance: round1(maintenance),
      delta: round1(delta),
    },
    supplement: {
      taken,
      streak,
    },
    food_logs: foods.map(serializeFoodLog),
    workout_logs: workouts.map(serializeWorkoutLog),
  };
}

export async function getTrends(endDate: string, days = 14): Promise<TrendDay[]> {
  const startDate = addDays(endDate, -(days - 1));
  const lookbackStart = addDays(startDate, -6);

  const foods = await db
    .select()
    .from(foodLogs)
    .where(and(gte(foodLogs.logDate, lookbackStart), lte(foodLogs.logDate, endDate)));

  const workouts = await db
    .select()
    .from(workoutLogs)
    .where(and(gte(workoutLogs.logDate, lookbackStart), lte(workoutLogs.logDate, endDate)));

  const byDate = new Map<
    string,
    { calories: number; protein: number; carbs: number; fat: number; calories_burned: number }
  >();

  for (const date of dateRangeInclusive(lookbackStart, endDate)) {
    byDate.set(date, { calories: 0, protein: 0, carbs: 0, fat: 0, calories_burned: 0 });
  }

  for (const row of foods) {
    const bucket = byDate.get(row.logDate);
    if (!bucket) continue;
    bucket.calories += row.calories;
    bucket.protein += row.protein;
    bucket.carbs += row.carbs;
    bucket.fat += row.fat;
  }

  for (const row of workouts) {
    const bucket = byDate.get(row.logDate);
    if (!bucket) continue;
    bucket.calories_burned += row.estCaloriesBurned;
  }

  const allDates = dateRangeInclusive(lookbackStart, endDate);
  const series: TrendDay[] = [];

  for (let index = 0; index < allDates.length; index += 1) {
    const date = allDates[index];
    const current = byDate.get(date)!;
    const window = allDates.slice(Math.max(0, index - 6), index + 1).map((d) => byDate.get(d)!);
    const count = window.length;
    const avg = (key: keyof typeof current) =>
      round1(window.reduce((sum, day) => sum + day[key], 0) / count);

    series.push({
      date,
      calories: round1(current.calories),
      protein: round1(current.protein),
      carbs: round1(current.carbs),
      fat: round1(current.fat),
      calories_burned: round1(current.calories_burned),
      calories_avg7: avg("calories"),
      protein_avg7: avg("protein"),
      carbs_avg7: avg("carbs"),
      fat_avg7: avg("fat"),
    });
  }

  return series.filter((day) => day.date >= startDate);
}
