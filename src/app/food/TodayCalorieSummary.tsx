"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UtensilsCrossed } from "lucide-react";
import { CalorieTrackerCard } from "@/components/ui/tracker-card";
import { localToday } from "@/lib/client-date";
import type { DashboardPayload } from "@/lib/types";

export function TodayCalorieSummary({ refreshKey }: { refreshKey: number }) {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);

  useEffect(() => {
    void (async () => {
      const response = await fetch(`/api/dashboard?date=${localToday()}`);
      if (!response.ok) return;
      const payload = (await response.json()) as DashboardPayload;
      setData(payload);
    })();
  }, [refreshKey]);

  if (!data) {
    return null;
  }

  const recentLogs = [...data.food_logs]
    .slice(0, 3)
    .map((log) => ({ name: log.item, calories: log.calories }));

  return (
    <CalorieTrackerCard
      icon={<UtensilsCrossed className="h-5 w-5" />}
      title="Daily Calories"
      subtitle="Calorie consumption today"
      currentCalories={data.calories_eaten}
      goalCalories={data.targets.daily_calorie_target}
      suggestions={recentLogs}
      suggestionsLabel="Logged today"
      actionLabel="+ View full dashboard"
      onRecord={() => router.push("/")}
      className="w-full max-w-none"
    />
  );
}
