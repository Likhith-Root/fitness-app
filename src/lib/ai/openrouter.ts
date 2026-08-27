import { pickFreeModel } from "@/lib/ai/models";

type OpenRouterMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

/**
 * Isolated OpenRouter client. parse_food_entry / parse_workout_entry should
 * call this once a key exists. Until then it is unused.
 */
export async function callOpenRouter<T>(
  _messages: OpenRouterMessage[],
  _schemaHint?: string,
): Promise<T> {
  const _model = pickFreeModel();
  const _apiKey = process.env.OPENROUTER_API_KEY;

  // TODO: wire real OpenRouter call here
  // if (!_apiKey) throw new Error("OPENROUTER_API_KEY is not set");
  // const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  //   method: "POST",
  //   headers: {
  //     Authorization: `Bearer ${_apiKey}`,
  //     "Content-Type": "application/json",
  //   },
  //   body: JSON.stringify({
  //     model: _model,
  //     messages: _messages,
  //     response_format: { type: "json_object" },
  //   }),
  // });
  // const data = await response.json();
  // return JSON.parse(data.choices[0].message.content) as T;

  void _model;
  void _apiKey;
  throw new Error("OpenRouter is not wired yet — using mock parsers");
}
