"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { UserProfile } from "@/lib/types";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/profile");
      const payload = (await response.json()) as { profile: UserProfile };
      setProfile(payload.profile);
    })();
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!profile) return;
    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const payload = (await response.json()) as { profile?: UserProfile; error?: string };
    if (!response.ok || !payload.profile) {
      setMessage(payload.error || "Save failed");
      return;
    }
    setProfile(payload.profile);
    setMessage("Saved.");
  }

  function update<K extends keyof UserProfile>(key: K, value: UserProfile[K]) {
    setProfile((current) => (current ? { ...current, [key]: value } : current));
  }

  if (!profile) {
    return (
      <main>
        <h1>Profile</h1>
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Profile</h1>
      <form onSubmit={(event) => void save(event)}>
        <p>
          <label>
            Bodyweight{" "}
            <input
              type="number"
              step="0.1"
              value={profile.bodyweight}
              onChange={(event) => update("bodyweight", Number(event.target.value))}
            />
          </label>
        </p>
        <p>
          <label>
            Daily calorie target{" "}
            <input
              type="number"
              value={profile.daily_calorie_target}
              onChange={(event) => update("daily_calorie_target", Number(event.target.value))}
            />
          </label>
        </p>
        <p>
          <label>
            Protein target{" "}
            <input
              type="number"
              value={profile.protein_target}
              onChange={(event) => update("protein_target", Number(event.target.value))}
            />
          </label>
        </p>
        <p>
          <label>
            Carb target{" "}
            <input
              type="number"
              value={profile.carb_target}
              onChange={(event) => update("carb_target", Number(event.target.value))}
            />
          </label>
        </p>
        <p>
          <label>
            Fat target{" "}
            <input
              type="number"
              value={profile.fat_target}
              onChange={(event) => update("fat_target", Number(event.target.value))}
            />
          </label>
        </p>
        <p>
          <label>
            BMR{" "}
            <input type="number" value={profile.bmr} onChange={(event) => update("bmr", Number(event.target.value))} />
          </label>
        </p>
        <button type="submit">Save profile</button>
      </form>
      {message ? <p>{message}</p> : null}
    </main>
  );
}
