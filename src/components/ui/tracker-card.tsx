"use client";

import * as React from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Suggestion {
  name: string;
  calories: number;
}

export interface CalorieTrackerCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  currentCalories: number;
  goalCalories: number;
  suggestions: Suggestion[];
  suggestionsLabel?: string;
  actionLabel?: string;
  onRecord?: () => void;
  className?: string;
}

const CalorieTrackerCard = React.forwardRef<HTMLDivElement, CalorieTrackerCardProps>(
  (
    {
      className,
      icon,
      title,
      subtitle,
      currentCalories,
      goalCalories,
      suggestions,
      suggestionsLabel = "Food suggestions",
      actionLabel = "+ Record Your Consumptions",
      onRecord,
    },
    ref
  ) => {
    const progressPercentage = Math.min((currentCalories / Math.max(goalCalories, 1)) * 100, 100);

    const animatedCalories = useSpring(0, { damping: 40, stiffness: 300 });
    const displayCalories = useTransform(animatedCalories, (value) => value.toFixed(0));

    React.useEffect(() => {
      animatedCalories.set(currentCalories);
    }, [currentCalories, animatedCalories]);

    return (
      <div
        ref={ref}
        className={cn(
          "w-full max-w-sm rounded-3xl bg-card p-6 text-card-foreground shadow-lg",
          "flex flex-col gap-6 border border-border",
          className
        )}
      >
        <header className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">{icon}</div>
            <div>
              <h2 className="font-bold text-lg">{title}</h2>
              <p className="text-sm text-muted-foreground m-0">{subtitle}</p>
            </div>
          </div>
          <button className="text-muted-foreground bg-transparent border-0 h-auto p-1">
            <ChevronUp className="h-5 w-5" />
          </button>
        </header>

        <div className="flex flex-col gap-2">
          <div className="flex items-end gap-3">
            <motion.p className="text-6xl font-bold tracking-tighter">{displayCalories}</motion.p>
            <p className="mb-2 text-muted-foreground font-medium m-0">of {goalCalories}</p>
            <p className="mb-2 ml-auto font-medium m-0">Calories</p>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-primary/10">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold m-0">{suggestionsLabel}</h3>
          {suggestions.length === 0 ? (
            <p className="m-0">Nothing logged yet today.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {suggestions.map((item, index) => (
                <li key={index} className="flex justify-between text-sm">
                  <p className="text-muted-foreground m-0">{item.name}</p>
                  <p className="font-medium m-0">{Math.round(item.calories)} Kcal</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Button onClick={onRecord} className="w-full py-6 text-base">
          {actionLabel}
        </Button>
      </div>
    );
  }
);

CalorieTrackerCard.displayName = "CalorieTrackerCard";

export { CalorieTrackerCard };
