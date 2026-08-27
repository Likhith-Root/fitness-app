"use client";

/**
 * Adapted from @kokonutui's Apple Activity Card (MIT licensed, kokonutui.com).
 * Refactored to accept real activity data via props instead of a fixed demo array.
 */

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ActivityRingData {
  label: string;
  /** 0-100, how full the ring should render */
  value: number;
  color: string;
  size: number;
  current: number;
  target: number;
  unit: string;
}

interface CircleProgressProps {
  data: ActivityRingData;
  index: number;
}

const CircleProgress = ({ data, index }: CircleProgressProps) => {
  const strokeWidth = 16;
  const radius = (data.size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = ((100 - data.value) / 100) * circumference;

  const gradientId = `gradient-${data.label.toLowerCase()}`;
  const gradientUrl = `url(#${gradientId})`;

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: index * 0.2, ease: "easeOut" }}
    >
      <div className="relative">
        <svg
          width={data.size}
          height={data.size}
          viewBox={`0 0 ${data.size} ${data.size}`}
          className="-rotate-90 transform"
          aria-label={`${data.label} Activity Progress - ${Math.round(data.value)}%`}
        >
          <title>{`${data.label} Activity Progress - ${Math.round(data.value)}%`}</title>

          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: data.color, stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: lighten(data.color), stopOpacity: 1 }} />
            </linearGradient>
          </defs>

          <circle
            cx={data.size / 2}
            cy={data.size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-zinc-800/60"
          />

          <motion.circle
            cx={data.size / 2}
            cy={data.size / 2}
            r={radius}
            fill="none"
            stroke={gradientUrl}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: progress }}
            transition={{ duration: 1.8, delay: index * 0.2, ease: "easeInOut" }}
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 6px rgba(0,0,0,0.35))" }}
          />
        </svg>
      </div>
    </motion.div>
  );
};

// Small helper so custom ring colors still get a lightened gradient tail like the original.
function lighten(hex: string): string {
  const known: Record<string, string> = {
    "#FF2D55": "#FF6B8B",
    "#A3F900": "#C5FF4D",
    "#04C7DD": "#4DDFED",
    "#FF6A1A": "#FFB26B",
  };
  return known[hex.toUpperCase()] ?? hex;
}

const DetailedActivityInfo = ({ activities }: { activities: ActivityRingData[] }) => {
  return (
    <motion.div
      className="ml-8 flex flex-col gap-6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      {activities.map((activity) => (
        <motion.div key={activity.label} className="flex flex-col">
          <span className="text-sm font-medium text-zinc-400">{activity.label}</span>
          <span className="text-2xl font-semibold" style={{ color: activity.color }}>
            {activity.current}/{activity.target}
            <span className="ml-1 text-base text-zinc-400">{activity.unit}</span>
          </span>
        </motion.div>
      ))}
    </motion.div>
  );
};

export function AppleActivityCard({
  title = "Today's Rings",
  activities,
  className,
}: {
  title?: string;
  activities: ActivityRingData[];
  className?: string;
}) {
  return (
    <div className={cn("relative mx-auto w-full max-w-3xl rounded-3xl p-8 text-white", className)}>
      <div className="flex flex-col items-center gap-8">
        <motion.h2
          className="text-2xl font-medium text-white"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {title}
        </motion.h2>

        <div className="flex items-center">
          <div className="relative h-[180px] w-[180px]">
            {activities.map((activity, index) => (
              <CircleProgress key={activity.label} data={activity} index={index} />
            ))}
          </div>
          <DetailedActivityInfo activities={activities} />
        </div>
      </div>
    </div>
  );
}
