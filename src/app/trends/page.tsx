"use client";

import { useCallback, useEffect, useState } from "react";
import { LineChart } from "@/components/Charts";
import { localToday } from "@/lib/client-date";
import type { TrendDay, WorkoutLog } from "@/lib/types";

export default function TrendsPage() {
  const [date, setDate] = useState(localToday());
  const [days, setDays] = useState<TrendDay[]>([]);
  const [exercises, setExercises] = useState<string[]>([]);
  const [selected, setSelected] = useState("");
  const [logs, setLogs] = useState<WorkoutLog[]>([]);

  const load = useCallback(async (endDate: string) => {
    const response = await fetch(`/api/trends?date=${endDate}&days=14`);
    const payload = (await response.json()) as { days: TrendDay[]; exercises: string[] };
    setDays(payload.days ?? []);
    setExercises(payload.exercises ?? []);
    setSelected((current) => current || payload.exercises[0] || "");
  }, []);

  useEffect(() => {
    void load(date);
  }, [date, load]);

  useEffect(() => {
    if (!selected) {
      setLogs([]);
      return;
    }
    void (async () => {
      const response = await fetch(`/api/trends/exercise?name=${encodeURIComponent(selected)}`);
      const payload = (await response.json()) as { logs: WorkoutLog[] };
      setLogs(payload.logs ?? []);
    })();
  }, [selected]);

  const last7 = days.slice(-7);

  return (
    <main>
      <h1>Trends</h1>
      <p>
        <label>
          Through{" "}
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </p>

      <LineChart
        title="7-day rolling average — calories and macros"
        points={last7}
        series={[
          { key: "calories_avg7", label: "Calories avg" },
          { key: "protein_avg7", label: "Protein avg" },
          { key: "carbs_avg7", label: "Carbs avg" },
          { key: "fat_avg7", label: "Fat avg" },
        ]}
      />

      <section>
        <h2>Progressive overload</h2>
        {exercises.length === 0 ? (
          <p>No exercises logged yet.</p>
        ) : (
          <p>
            <label>
              Exercise{" "}
              <select value={selected} onChange={(event) => setSelected(event.target.value)}>
                {exercises.map((exercise) => (
                  <option key={exercise} value={exercise}>
                    {exercise}
                  </option>
                ))}
              </select>
            </label>
          </p>
        )}
        {logs.length === 0 ? (
          <p>No sets logged for this exercise.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Sets</th>
                <th>Reps</th>
                <th>Weight</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.log_date}</td>
                  <td>{log.sets}</td>
                  <td>{log.reps}</td>
                  <td>{log.weight ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
