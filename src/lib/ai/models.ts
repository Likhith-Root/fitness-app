// Hook for future OpenRouter free-model rotation.
// Empty selection logic is intentional until a key is wired.
export const FREE_MODELS: string[] = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemini-2.0-flash-exp:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "qwen/qwen3-4b:free",
];

export function pickFreeModel(): string | null {
  // TODO: implement rotation / fallback when OpenRouter is wired
  if (FREE_MODELS.length === 0) {
    return null;
  }
  return FREE_MODELS[0];
}
