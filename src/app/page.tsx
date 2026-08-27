"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PieChart } from "@/components/Charts";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";
import { AppleActivityCard, type ActivityRingData } from "@/components/ui/activity-rings";
import { localToday } from "@/lib/client-date";
import type { DashboardPayload } from "@/lib/types";

// No workout-burn target exists in the profile schema yet, so a sensible fixed
// daily goal is used for the "Burned" ring until that becomes configurable.
const WORKOUT_BURN_GOAL = 400;

export default function DashboardPage() {
  const [date, setDate] = useState(localToday());
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async (nextDate: string) => {
    setError("");
    const response = await fetch(`/api/dashboard?date=${nextDate}`);
    const payload = (await response.json()) as DashboardPayload & { error?: string };
    if (!response.ok) {
      setError(payload.error || "Failed to load dashboard");
      return;
    }
    setData(payload);
  }, []);

  useEffect(() => {
    void load(date);
  }, [date, load]);

  async function toggleSupplement() {
    if (!data) return;
    const response = await fetch("/api/supplement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, taken: !data.supplement.taken }),
    });
    if (response.ok) {
      await load(date);
    }
  }

  const activities: ActivityRingData[] = data
    ? [
        {
          label: "EATEN",
          value: Math.min((data.calories_eaten / Math.max(data.targets.daily_calorie_target, 1)) * 100, 100),
          color: "#FF2D55",
          size: 180,
          current: Math.round(data.calories_eaten),
          target: data.targets.daily_calorie_target,
          unit: "KCAL",
        },
        {
          label: "PROTEIN",
          value: Math.min((data.protein / Math.max(data.targets.protein_target, 1)) * 100, 100),
          color: "#A3F900",
          size: 140,
          current: Math.round(data.protein),
          target: data.targets.protein_target,
          unit: "G",
        },
        {
          label: "BURNED",
          value: Math.min((data.calories_burned / WORKOUT_BURN_GOAL) * 100, 100),
          color: "#04C7DD",
          size: 100,
          current: Math.round(data.calories_burned),
          target: WORKOUT_BURN_GOAL,
          unit: "KCAL",
        },
      ]
    : [];

  return (
    <main>
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-border">
        <AnimatedGradientBackground Breathing startingGap={90} breathingRange={8} />
        <div className="relative z-10 flex flex-col gap-3 px-5 py-6">
          <p className="m-0 text-xs font-semibold uppercase tracking-wide text-white/70">HostelFit</p>
          <h1 className="text-white">Today&apos;s Dashboard</h1>
          <label className="text-white/80">
            Date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
        </div>
      </div>

      {error ? <p>{error}</p> : null}

      {!data ? (
        <p>Loading…</p>
      ) : (
        <>
          <AppleActivityCard activities={activities} />

          <section>
            <h2>Over / under target</h2>
            <p className="m-0">
              You&apos;re{" "}
              <strong
                className={
                  data.over_under.flag === "over"
                    ? "text-[#FF2D55]"
                    : data.over_under.flag === "under"
                      ? "text-[#04C7DD]"
                      : "text-primary"
                }
              >
                {data.over_under.flag.replace("_", " ")}
              </strong>{" "}
              — eaten {data.over_under.eaten} kcal vs BMR + workouts {data.over_under.maintenance} kcal (delta{" "}
              {data.over_under.delta > 0 ? "+" : ""}
              {data.over_under.delta})
            </p>
          </section>

          <section className="flex-row flex-wrap items-start justify-around gap-6">
            <PieChart
              title="Macro breakdown"
              slices={[
                { label: "Protein", value: data.macro_pie.protein_kcal },
                { label: "Carbs", value: data.macro_pie.carbs_kcal },
                { label: "Fat", value: data.macro_pie.fat_kcal },
              ]}
            />
            <PieChart
              title="Calorie budget"
              slices={[
                { label: "Eaten", value: Math.max(data.calorie_budget.eaten, 0) },
                { label: "Remaining", value: Math.max(data.calorie_budget.remaining, 0) },
              ]}
            />
          </section>

          <section className="flex-row items-center justify-between">
            <div>
              <h2>Creatine / supplement</h2>
              <p className="m-0">Streak: {data.supplement.streak} day(s)</p>
            </div>
            <label>
              <input type="checkbox" checked={data.supplement.taken} onChange={() => void toggleSupplement()} />
              Taken today
            </label>
          </section>

          <section>
            <div className="flex flex-row items-center justify-between">
              <h2>Food logs</h2>
              <Link href="/food" className="text-xs font-semibold">
                Log more →
              </Link>
            </div>
            {data.food_logs.length === 0 ? (
              <p>None yet.</p>
            ) : (
              <ul>
                {data.food_logs.map((log) => (
                  <li key={log.id} className="flex items-center justify-between">
                    <span>{log.item}</span>
                    <span className="text-muted-foreground">
                      {log.calories} kcal · {log.protein}p/{log.carbs}c/{log.fat}f
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <div className="flex flex-row items-center justify-between">
              <h2>Workout logs</h2>
              <Link href="/workout" className="text-xs font-semibold">
                Log more →
              </Link>
            </div>
            {data.workout_logs.length === 0 ? (
              <p>None yet.</p>
            ) : (
              <ul>
                {data.workout_logs.map((log) => (
                  <li key={log.id} className="flex items-center justify-between">
                    <span>
                      {log.exercise} {log.sets}x{log.reps}
                      {log.weight ? ` @ ${log.weight}` : ""}
                    </span>
                    <span className="text-muted-foreground">{log.est_calories_burned} kcal</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}
