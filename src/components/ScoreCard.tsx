"use client";

import { motion } from "framer-motion";

interface ScoreCardProps {
  score: number;
  label: string;
  color?: string;
  size?: "sm" | "lg";
}

export default function ScoreCard({
  score,
  label,
  color = "var(--primary)",
  size = "sm",
}: ScoreCardProps) {
  const radius = size === "lg" ? 60 : 40;
  const viewBox = size === "lg" ? "0 0 140 140" : "0 0 100 100";
  const center = size === "lg" ? 70 : 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const dimension = size === "lg" ? "w-36 h-36" : "w-24 h-24";

  const getGrade = (s: number) => {
    if (s >= 90) return { grade: "A+", color: "var(--success)" };
    if (s >= 80) return { grade: "A", color: "var(--success)" };
    if (s >= 70) return { grade: "B", color: "var(--secondary)" };
    if (s >= 60) return { grade: "C", color: "var(--warning)" };
    if (s >= 50) return { grade: "D", color: "var(--danger)" };
    return { grade: "F", color: "var(--danger)" };
  };

  const gradeInfo = getGrade(score);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-2"
    >
      <div className={`relative ${dimension}`}>
        <svg className={`${dimension} -rotate-90`} viewBox={viewBox}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={size === "lg" ? 8 : 6}
          />
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={size === "lg" ? 8 : 6}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className={`font-bold ${size === "lg" ? "text-3xl" : "text-lg"}`}
            style={{ color }}
          >
            {score}
          </motion.span>
          {size === "lg" && (
            <span
              className="text-xs font-semibold"
              style={{ color: gradeInfo.color }}
            >
              {gradeInfo.grade}
            </span>
          )}
        </div>
      </div>
      <span className="text-xs text-[var(--muted)] font-medium text-center">
        {label}
      </span>
    </motion.div>
  );
}
