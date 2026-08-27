export type FoodParseResult = {
  item: string;
  qty: number;
  estimated_grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
};

export type WorkoutParseResult = {
  exercise: string;
  sets: number;
  reps: number;
  muscle_group: string;
  est_calories_burned: number;
  weight: number | null;
};

export type UserProfile = {
  id: number;
  bodyweight: number;
  daily_calorie_target: number;
  protein_target: number;
  carb_target: number;
  fat_target: number;
  bmr: number;
};

export type FoodLog = FoodParseResult & {
  id: number;
  timestamp: string;
  log_date: string;
  raw_input: string;
};

export type WorkoutLog = WorkoutParseResult & {
  id: number;
  timestamp: string;
  log_date: string;
  raw_input: string;
};

export type Habit = {
  id: number;
  name: string;
  goal: number;
};

export type HabitCheck = {
  habit_id: number;
  date: string;
  checked: boolean;
};

export type Favorite = {
  id: number;
  type: "food" | "workout";
  label: string;
  payload_json: Record<string, unknown>;
};

export type OverUnderFlag = "over" | "under" | "on_target";

export type DashboardPayload = {
  date: string;
  calories_eaten: number;
  calories_burned: number;
  net: number;
  protein: number;
  carbs: number;
  fat: number;
  targets: UserProfile;
  macro_pie: {
    protein_kcal: number;
    carbs_kcal: number;
    fat_kcal: number;
    protein_pct: number;
    carbs_pct: number;
    fat_pct: number;
  };
  calorie_budget: {
    eaten: number;
    remaining: number;
    target: number;
    remaining_pct: number;
    eaten_pct: number;
  };
  over_under: {
    flag: OverUnderFlag;
    eaten: number;
    maintenance: number;
    delta: number;
  };
  supplement: {
    taken: boolean;
    streak: number;
  };
  food_logs: FoodLog[];
  workout_logs: WorkoutLog[];
};

export type TrendDay = {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  calories_burned: number;
  calories_avg7: number;
  protein_avg7: number;
  carbs_avg7: number;
  fat_avg7: number;
};
