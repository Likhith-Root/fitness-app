"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { localToday } from "@/lib/client-date";
import type { Favorite, FoodParseResult } from "@/lib/types";

const emptyFood: FoodParseResult = {
  item: "",
  qty: 1,
  estimated_grams: 0,
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  confidence: 0,
};

export function FoodLogger({ onSaved }: { onSaved?: () => void } = {}) {
  const searchParams = useSearchParams();
  const favoriteId = searchParams.get("favorite");
  const [text, setText] = useState("");
  const [date, setDate] = useState(localToday());
  const [parsed, setParsed] = useState<FoodParseResult | null>(null);
  const [original, setOriginal] = useState<FoodParseResult | null>(null);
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
      const favorite = payload.favorites.find((item) => String(item.id) === favoriteId && item.type === "food");
      if (!favorite) {
        return;
      }
      const next = { ...emptyFood, ...(favorite.payload_json as Partial<FoodParseResult>) };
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
      const response = await fetch("/api/food/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const payload = (await response.json()) as { parsed?: FoodParseResult; error?: string };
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
      const response = await fetch("/api/food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed,
          raw_input: rawInput || text,
          log_date: date,
          original,
        }),
      });
      const payload = (await response.json()) as { food_log?: { id: number }; error?: string };
      if (!response.ok || !payload.food_log) {
        setMessage(payload.error || "Save failed");
        return;
      }
      setSavedId(payload.food_log.id);
      setMessage("Saved.");
      onSaved?.();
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
        type: "food",
        label: parsed.item,
        payload_json: { ...parsed, raw_input: rawInput || parsed.item },
      }),
    });
    setMessage(response.ok ? "Saved as favorite." : "Could not save favorite.");
  }

  function update<K extends keyof FoodParseResult>(key: K, value: FoodParseResult[K]) {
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
            What did you eat?
            <br />
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="2 hostel dosas, 7 inch radius, with chutney"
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
              Item <input value={parsed.item} onChange={(event) => update("item", event.target.value)} />
            </label>
          </p>
          <p>
            <label>
              Qty{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.qty}
                onChange={(event) => update("qty", Number(event.target.value))}
              />
            </label>
          </p>
          <p>
            <label>
              Estimated grams{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.estimated_grams}
                onChange={(event) => update("estimated_grams", Number(event.target.value))}
              />
            </label>
          </p>
          <p>
            <label>
              Calories{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.calories}
                onChange={(event) => update("calories", Number(event.target.value))}
              />
            </label>
          </p>
          <p>
            <label>
              Protein{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.protein}
                onChange={(event) => update("protein", Number(event.target.value))}
              />
            </label>
          </p>
          <p>
            <label>
              Carbs{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.carbs}
                onChange={(event) => update("carbs", Number(event.target.value))}
              />
            </label>
          </p>
          <p>
            <label>
              Fat{" "}
              <input
                type="number"
                step="0.1"
                value={parsed.fat}
                onChange={(event) => update("fat", Number(event.target.value))}
              />
            </label>
          </p>
          <p>Confidence: {parsed.confidence}</p>
          <button type="submit" disabled={busy}>
            Save food log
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
