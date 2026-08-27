"use client";

import { useEffect, useState } from "react";
import type { Favorite } from "@/lib/types";

export default function FavoritesPage() {
  const [items, setItems] = useState<Favorite[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch("/api/favorites");
    const payload = (await response.json()) as { favorites: Favorite[] };
    setItems(payload.favorites ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function remove(id: number) {
    await fetch(`/api/favorites/${id}`, { method: "DELETE" });
    await load();
    setMessage("Removed.");
  }

  return (
    <main>
      <h1>Favorites / Quick-add</h1>
      {items.length === 0 ? (
        <p>No favorites yet. Save one after logging food or a workout.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <a href={item.type === "workout" ? `/workout?favorite=${item.id}` : `/food?favorite=${item.id}`}>
                {item.label}
              </a>{" "}
              ({item.type}){" "}
              <button type="button" onClick={() => void remove(item.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
      {message ? <p>{message}</p> : null}
    </main>
  );
}
