"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { weekdayLabel } from "@/lib/client-date";

type HabitRow = {
  id: number;
  name: string;
  goal: number;
  checks: Record<string, boolean>;
};

export default function HabitsPage() {
  const [weekStart, setWeekStart] = useState<string>("");
  const [dates, setDates] = useState<string[]>([]);
  const [rows, setRows] = useState<HabitRow[]>([]);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(7);
  const [message, setMessage] = useState("");

  const load = useCallback(async (start?: string) => {
    const query = start ? `?week_start=${start}` : "";
    const response = await fetch(`/api/habits${query}`);
    const payload = (await response.json()) as {
      week_start: string;
      dates: string[];
      habits: HabitRow[];
    };
    setWeekStart(payload.week_start);
    setDates(payload.dates);
    setRows(payload.habits);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function addHabit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const response = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, goal }),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setMessage(payload.error || "Could not add habit");
      return;
    }
    setName("");
    setGoal(7);
    await load(weekStart);
  }

  async function toggleCheck(habitId: number, date: string, checked: boolean) {
    await fetch(`/api/habits/${habitId}/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, checked }),
    });
    setRows((current) =>
      current.map((row) =>
        row.id === habitId ? { ...row, checks: { ...row.checks, [date]: checked } } : row,
      ),
    );
  }

  async function removeHabit(habitId: number) {
    await fetch(`/api/habits/${habitId}`, { method: "DELETE" });
    await load(weekStart);
  }

  function shiftWeek(days: number) {
    if (!weekStart) return;
    const [year, month, day] = weekStart.split("-").map(Number);
    const next = new Date(year, month - 1, day + days);
    const iso = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
    void load(iso);
  }

  return (
    <main>
      <h1>Habit Tracker</h1>
      <p>
        <button type="button" onClick={() => shiftWeek(-7)}>
          Prev week
        </button>{" "}
        <button type="button" onClick={() => shiftWeek(7)}>
          Next week
        </button>{" "}
        Week of {weekStart || "…"}
      </p>

      <table>
        <thead>
          <tr>
            <th>Habit</th>
            <th>Goal</th>
            {dates.map((date) => (
              <th key={date}>{weekdayLabel(date)}</th>
            ))}
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={dates.length + 3}>No habits yet. Add one below.</td>
            </tr>
          ) : (
            rows.map((habit) => (
              <tr key={habit.id}>
                <td>{habit.name}</td>
                <td>{habit.goal}</td>
                {dates.map((date) => (
                  <td key={date}>
                    <input
                      type="checkbox"
                      checked={Boolean(habit.checks[date])}
                      onChange={(event) => void toggleCheck(habit.id, date, event.target.checked)}
                    />
                  </td>
                ))}
                <td>
                  <button type="button" onClick={() => void removeHabit(habit.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <form onSubmit={(event) => void addHabit(event)}>
        <h2>Add Habit</h2>
        <p>
          <label>
            Name <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
        </p>
        <p>
          <label>
            Goal{" "}
            <input
              type="number"
              min={0}
              value={goal}
              onChange={(event) => setGoal(Number(event.target.value))}
              required
            />
          </label>
        </p>
        <button type="submit">Add Habit</button>
      </form>
      {message ? <p>{message}</p> : null}
    </main>
  );
}
