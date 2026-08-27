import type { WorkoutParseResult } from "@/lib/types";

type ExerciseRef = {
  aliases: string[];
  exercise: string;
  muscle_group: string;
  kcal_per_rep: number;
};

const EXERCISES: ExerciseRef[] = [
  { aliases: ["leg extension", "leg extensions"], exercise: "leg extensions", muscle_group: "quads", kcal_per_rep: 0.45 },
  { aliases: ["squat", "squats", "back squat"], exercise: "squats", muscle_group: "quads", kcal_per_rep: 0.7 },
  { aliases: ["leg press"], exercise: "leg press", muscle_group: "quads", kcal_per_rep: 0.55 },
  { aliases: ["lunge", "lunges"], exercise: "lunges", muscle_group: "quads", kcal_per_rep: 0.5 },
  { aliases: ["rdl", "romanian deadlift", "deadlift", "deadlifts"], exercise: "deadlifts", muscle_group: "hamstrings", kcal_per_rep: 0.8 },
  { aliases: ["hamstring curl", "leg curl", "leg curls"], exercise: "leg curls", muscle_group: "hamstrings", kcal_per_rep: 0.4 },
  { aliases: ["bench", "bench press", "chest press"], exercise: "bench press", muscle_group: "chest", kcal_per_rep: 0.55 },
  { aliases: ["push up", "pushup", "push-ups", "push ups"], exercise: "push-ups", muscle_group: "chest", kcal_per_rep: 0.35 },
  { aliases: ["incline bench"], exercise: "incline bench press", muscle_group: "chest", kcal_per_rep: 0.5 },
  { aliases: ["overhead press", "ohp", "shoulder press"], exercise: "overhead press", muscle_group: "shoulders", kcal_per_rep: 0.45 },
  { aliases: ["lateral raise", "lateral raises"], exercise: "lateral raises", muscle_group: "shoulders", kcal_per_rep: 0.25 },
  { aliases: ["pull up", "pullup", "pull-ups", "chin up"], exercise: "pull-ups", muscle_group: "back", kcal_per_rep: 0.7 },
  { aliases: ["lat pulldown", "pulldown"], exercise: "lat pulldown", muscle_group: "back", kcal_per_rep: 0.45 },
  { aliases: ["row", "barbell row", "seated row"], exercise: "rows", muscle_group: "back", kcal_per_rep: 0.5 },
  { aliases: ["bicep curl", "curls", "curl"], exercise: "bicep curls", muscle_group: "biceps", kcal_per_rep: 0.25 },
  { aliases: ["tricep", "pushdown", "skullcrusher"], exercise: "tricep extensions", muscle_group: "triceps", kcal_per_rep: 0.25 },
  { aliases: ["plank"], exercise: "plank", muscle_group: "core", kcal_per_rep: 0.2 },
  { aliases: ["crunch", "crunches", "sit up", "situps"], exercise: "crunches", muscle_group: "core", kcal_per_rep: 0.2 },
  { aliases: ["run", "running", "jog", "cardio"], exercise: "run", muscle_group: "cardio", kcal_per_rep: 1.2 },
];

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function extractScheme(text: string): { sets: number; reps: number; weight: number | null } {
  const scheme = text.match(/(\d+)\s*[x×]\s*(\d+)/i);
  const ofScheme = text.match(/(\d+)\s*sets?\s*(?:of\s*)?(\d+)/i);
  const weightMatch = text.match(/(\d+(?:\.\d+)?)\s*(kg|kgs|lb|lbs)/i);

  let sets = 3;
  let reps = 10;
  if (scheme) {
    sets = Number(scheme[1]);
    reps = Number(scheme[2]);
  } else if (ofScheme) {
    sets = Number(ofScheme[1]);
    reps = Number(ofScheme[2]);
  }

  return {
    sets,
    reps,
    weight: weightMatch ? Number(weightMatch[1]) : null,
  };
}

function findExercise(text: string): ExerciseRef | null {
  const lower = text.toLowerCase();
  const ranked = EXERCISES.filter((ref) =>
    ref.aliases.some((alias) => lower.includes(alias)),
  ).sort((a, b) => b.exercise.length - a.exercise.length);
  return ranked[0] ?? null;
}

function mockParseWorkout(text: string): WorkoutParseResult {
  const { sets, reps, weight } = extractScheme(text);
  const match = findExercise(text);

  if (match) {
    return {
      exercise: match.exercise,
      sets,
      reps,
      muscle_group: match.muscle_group,
      est_calories_burned: round1(sets * reps * match.kcal_per_rep + (weight ? weight * 0.05 : 0)),
      weight,
    };
  }

  const cleaned = text
    .replace(/(\d+)\s*[x×]\s*(\d+)/i, "")
    .replace(/(\d+(?:\.\d+)?)\s*(kg|kgs|lb|lbs)/i, "")
    .replace(/(\d+)\s*sets?\s*(?:of\s*)?(\d+)/i, "")
    .trim() || "general workout";

  return {
    exercise: cleaned.slice(0, 80),
    sets,
    reps,
    muscle_group: "full body",
    est_calories_burned: round1(sets * reps * 0.4),
    weight,
  };
}

export async function parse_workout_entry(text: string): Promise<WorkoutParseResult> {
  // TODO: wire real OpenRouter call here
  // return await callOpenRouter<WorkoutParseResult>([
  //   { role: "system", content: "Extract a workout log as JSON..." },
  //   { role: "user", content: text },
  // ]);

  return mockParseWorkout(text);
}
