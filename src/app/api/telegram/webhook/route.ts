import { parse_food_entry, parse_workout_entry } from "@/lib/ai";
import { json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/**
 * Telegram bot input layer (deferred).
 * Accepts a stub payload so the route exists and can later be pointed at Bot API updates.
 */
export async function POST(request: Request) {
  const body = await readJson<{
    message?: { text?: string };
    text?: string;
    type?: "food" | "workout";
  }>(request);

  const text = body.message?.text?.trim() || body.text?.trim();
  if (!text) {
    return json({ ok: true, ignored: true, reason: "no text" });
  }

  // TODO: authenticate Telegram secret token, persist chat_id, and save logs
  const type = body.type ?? (/\d+\s*[x×]\s*\d+/i.test(text) ? "workout" : "food");
  const parsed = type === "workout" ? await parse_workout_entry(text) : await parse_food_entry(text);

  return json({
    ok: true,
    stub: true,
    type,
    raw_input: text,
    parsed,
    note: "Telegram input layer is scaffolded only — nothing was saved.",
  });
}

export async function GET() {
  return json({
    ok: true,
    stub: true,
    note: "POST Telegram updates here once the bot is wired.",
  });
}
