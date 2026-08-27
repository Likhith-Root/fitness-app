"use client";

import { Suspense, useState } from "react";
import { FoodLogger } from "@/app/food/FoodLogger";
import { TodayCalorieSummary } from "@/app/food/TodayCalorieSummary";

export default function FoodPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main>
      <h1>Log Food</h1>
      <TodayCalorieSummary refreshKey={refreshKey} />
      <Suspense fallback={<p>Loading…</p>}>
        <FoodLogger onSaved={() => setRefreshKey((key) => key + 1)} />
      </Suspense>
    </main>
  );
}
