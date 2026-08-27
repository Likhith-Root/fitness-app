import { Suspense } from "react";
import { WorkoutLogger } from "@/app/workout/WorkoutLogger";
import { RestTimer } from "@/components/ui/rest-timer";

export default function WorkoutPage() {
  return (
    <main>
      <h1>Log Workout</h1>
      <RestTimer />
      <Suspense fallback={<p>Loading…</p>}>
        <WorkoutLogger />
      </Suspense>
    </main>
  );
}
