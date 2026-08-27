"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { localToday } from "@/lib/client-date";
import type { Favorite, WorkoutParseResult } from "@/lib/types";

const emptyWorkout: WorkoutParseResult = {
  exercise: "",
  sets: 3,
  reps: 8,
  muscle_group: "",
  est_calories_burned: 0,
  weight: null,
};

export function WorkoutLogger() {
  const searchParams = useSearchParams();
  const favoriteId = searchParams.get("favorite");
  const [text, setText] = useState("");
  const [date, setDate] = useState(localToday());
  const [parsed, setParsed] = useState<WorkoutParseResult | null>(null);
  const [original, setOriginal] = useState<WorkoutParseResult | null>(null);
  const [rawInput, setRawInput] = useState("");
  const [savedId, setSavedId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!favoriteId) {
      return;
    }

    void (async () => {
      const response = await fetch("/api/favorites");
      const payload = (await response.json()) as { favorites: Favorite[] };
      const favorite = payload.favorites.find((item) => String(item.id) === favoriteId && item.type === "workout");
      if (!favorite) {
        return;
      }
      const next = { ...emptyWorkout, ...(favorite.payload_json as Partial<WorkoutParseResult>) };
      setParsed(next);
      setOriginal(next);
      setRawInput(String(favorite.payload_json.raw_input || favorite.label));
      setText(String(favorite.payload_json.raw_input || favorite.label));
    })();
  }, [favoriteId]);

  async function parseEntry(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSavedId(null);
    try {
      const response = await fetch("/api/workout/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const payload = (await response.json()) as { parsed?: WorkoutParseResult; error?: string };
      if (!response.ok || !payload.parsed) {
        setMessage(payload.error || "Parse failed");
        return;
      }
      setParsed(payload.parsed);
      setOriginal(payload.parsed);
      setRawInput(text);
    } finally {
      setBusy(false);
    }
  }

  async function saveEntry(event: FormEvent) {
    event.preventDefault();
    if (!parsed) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed,
          raw_input: rawInput || text,
          log_date: date,
          original,
        }),
      });
      const payload = (await response.json()) as { workout_log?: { id: number }; error?: string };
      if (!response.ok || !payload.workout_log) {
        setMessage(payload.error || "Save failed");
        return;
      }
      setSavedId(payload.workout_log.id);
      setMessage("Saved.");
    } finally {
      setBusy(false);
    }
  }

  async function saveFavorite() {
    if (!parsed) return;
    const response = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "workout",
        label: parsed.exercise,
        payload_json: { ...parsed, raw_input: rawInput || parsed.exercise },
      }),
    });
    setMessage(response.ok ? "Saved as favorite." : "Could not save favorite.");
  }

  function update<K extends keyof WorkoutParseResult>(key: K, value: WorkoutParseResult[K]) {
    setParsed((current) => (current ? { ...current, [key]: value } : current));
  }

  return (
    <>
      <form onSubmit={(event) => void parseEntry(event)}>
        <p>
          <label>
            Date <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
        </p>
        <p>
          <label>
            What did you lift?
            <br />
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="3x8 leg extensions 40kg"
              size={40}
            />
          </label>
        </p>
        <button type="submit" disabled={busy || !text.trim()}>
          Parse
        </button>
      </form>

      {parsed ? (
        <form onSubmit={(event) => void saveEntry(event)}>
          <h2>Parsed result (edit before save)</h2>
          <p>
            <label>
              Exercise <input value={parsed.exercise} onChange={(event) => update("exercise", event.target.value)} />
            </label>
          </p>
          <p>
            <label>
              Sets{" "}
              <input type="number" value={parsed.sets} onChange={(event) => update("sets", Number(event.target.value))} />
            </label>
          </p>
          <p>
            <label>
              Reps{" "}
              <input type="number" value={parsed.reps} onChange={(event) => update("reps", Number(event.target.value))} />
            </label>
          </p>
          <p>
            <label>
              Weight{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.weight ?? ""}
                onChange={(event) => update("weight", event.target.value === "" ? null : Number(event.target.value))}
              />
            </label>
          </p>
          <p>
            <label>
              Muscle group{" "}
              <input value={parsed.muscle_group} onChange={(event) => update("muscle_group", event.target.value)} />
            </label>
          </p>
          <p>
            <label>
              Est. calories burned{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.est_calories_burned}
                onChange={(event) => update("est_calories_burned", Number(event.target.value))}
              />
            </label>
          </p>
          <button type="submit" disabled={busy}>
            Save workout log
          </button>
        </form>
      ) : null}

      {savedId ? (
        <p>
          <button type="button" onClick={() => void saveFavorite()}>
            Save as favorite
          </button>
        </p>
      ) : null}

      {message ? <p>{message}</p> : null}
    </>
  );
}
