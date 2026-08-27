import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

export const foodLogs = pgTable("food_logs", {
  id: serial("id").primaryKey(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
  logDate: date("log_date").notNull(),
  item: text("item").notNull(),
  qty: real("qty").notNull(),
  estimatedGrams: real("estimated_grams").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  confidence: real("confidence").notNull(),
  rawInput: text("raw_input").notNull(),
});

export const workoutLogs = pgTable("workout_logs", {
  id: serial("id").primaryKey(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
  logDate: date("log_date").notNull(),
  exercise: text("exercise").notNull(),
  sets: integer("sets").notNull(),
  reps: integer("reps").notNull(),
  weight: real("weight"),
  muscleGroup: text("muscle_group").notNull(),
  estCaloriesBurned: real("est_calories_burned").notNull(),
  rawInput: text("raw_input").notNull(),
});

export const knownItems = pgTable("known_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  confirmCount: integer("confirm_count").notNull().default(1),
});

export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  goal: integer("goal").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const habitChecks = pgTable(
  "habit_checks",
  {
    id: serial("id").primaryKey(),
    habitId: integer("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    checked: boolean("checked").notNull().default(true),
  },
  (table) => [unique("habit_checks_habit_date").on(table.habitId, table.date)],
);

export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  label: text("label").notNull(),
  payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const userProfile = pgTable("user_profile", {
  id: serial("id").primaryKey(),
  bodyweight: real("bodyweight").notNull(),
  dailyCalorieTarget: integer("daily_calorie_target").notNull(),
  proteinTarget: integer("protein_target").notNull(),
  carbTarget: integer("carb_target").notNull(),
  fatTarget: integer("fat_target").notNull(),
  bmr: integer("bmr").notNull(),
});

export const supplementLog = pgTable("supplement_log", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  taken: boolean("taken").notNull().default(false),
});

// Deferred: nightly AI summary — store once/day, never regenerate on dashboard view.
export const dailySummaries = pgTable("daily_summaries", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  content: text("content").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).defaultNow().notNull(),
});

// Deferred: correction memory used as few-shot examples in future AI prompts.
export const corrections = pgTable("corrections", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  rawInput: text("raw_input").notNull(),
  originalPayload: jsonb("original_payload").$type<Record<string, unknown>>().notNull(),
  correctedPayload: jsonb("corrected_payload").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Deferred: offline-first PWA sync queue.
export const syncQueue = pgTable("sync_queue", {
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  synced: boolean("synced").notNull().default(false),
});
