"use client";

import { Timer } from "@ark-ui/react/timer";
import { Dumbbell, Pause, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const PRESETS_SECONDS = [30, 60, 90, 120];

export interface RestTimerProps {
  className?: string;
  /** Starting preset in seconds. @default 90 */
  defaultSeconds?: number;
}

export function RestTimer({ className, defaultSeconds = 90 }: RestTimerProps) {
  const [targetSeconds, setTargetSeconds] = useState(defaultSeconds);

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center gap-4 rounded-2xl border border-border bg-card px-4 py-6",
        className
      )}
    >
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Dumbbell className="h-4 w-4 text-primary" />
        Rest Timer
      </div>

      <Timer.Root
        key={targetSeconds}
        targetMs={targetSeconds * 1000}
        className="flex flex-col items-center gap-4"
      >
        <Timer.Area className="flex items-center gap-1 font-mono text-5xl font-bold text-foreground">
          <Timer.Item type="minutes" className="min-w-[2ch] text-center" />
          <Timer.Separator>:</Timer.Separator>
          <Timer.Item type="seconds" className="min-w-[2ch] text-center" />
        </Timer.Area>

        <Timer.Control className="flex items-center gap-2">
          <Timer.ActionTrigger
            action="start"
            className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            Start
          </Timer.ActionTrigger>
          <Timer.ActionTrigger
            action="pause"
            className="flex items-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground transition-opacity hover:opacity-90"
          >
            <Pause className="h-3.5 w-3.5" />
            Pause
          </Timer.ActionTrigger>
          <Timer.ActionTrigger
            action="reset"
            className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Timer.ActionTrigger>
        </Timer.Control>
      </Timer.Root>

      <div className="flex gap-2">
        {PRESETS_SECONDS.map((seconds) => (
          <button
            key={seconds}
            type="button"
            onClick={() => setTargetSeconds(seconds)}
            className={cn(
              "h-8 rounded-full border px-3 text-xs font-medium transition-colors",
              seconds === targetSeconds
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-muted"
            )}
          >
            {seconds}s
          </button>
        ))}
      </div>
    </div>
  );
}
