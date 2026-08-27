import { parse_workout_entry } from "@/lib/ai";
import { badRequest, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson<{ text?: string }>(request);
    const text = body.text?.trim();
    if (!text) {
      return badRequest("text is required");
    }

    const parsed = await parse_workout_entry(text);
    return json({ parsed, raw_input: text });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to parse workout entry";
    return json({ error: message }, 500);
  }
}
