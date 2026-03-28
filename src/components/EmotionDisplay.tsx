"use client";

import { motion } from "framer-motion";
import type { EmotionAnalysis } from "@/types/interview";

interface EmotionDisplayProps {
  emotion: EmotionAnalysis;
}

function CircularProgress({
  value,
  label,
  color,
  delay = 0,
}: {
  value: number;
  label: string;
  color: string;
  delay?: number;
}) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.5 }}
      className="flex flex-col items-center gap-2"
    >
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth="6"
          />
          <motion.circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ delay: delay + 0.3, duration: 1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold" style={{ color }}>
            {value}
          </span>
        </div>
      </div>
      <span className="text-xs text-[var(--muted)] font-medium uppercase tracking-wider">
        {label}
      </span>
    </motion.div>
  );
}

export default function EmotionDisplay({ emotion }: EmotionDisplayProps) {
  const metrics = [
    { value: emotion.confidence, label: "Confidence", color: "var(--primary)" },
    { value: emotion.clarity, label: "Clarity", color: "var(--secondary)" },
    { value: emotion.enthusiasm, label: "Enthusiasm", color: "var(--warning)" },
    { value: 100 - emotion.nervousness, label: "Composure", color: "var(--success)" },
    { value: emotion.professionalism, label: "Professional", color: "var(--accent)" },
  ];

  const sentimentConfig = {
    positive: { emoji: "😊", color: "var(--success)", bg: "rgba(0, 184, 148, 0.08)", border: "rgba(0, 184, 148, 0.18)", label: "Positive" },
    neutral: { emoji: "😐", color: "var(--warning)", bg: "rgba(253, 203, 110, 0.08)", border: "rgba(253, 203, 110, 0.18)", label: "Neutral" },
    negative: { emoji: "😟", color: "var(--danger)", bg: "rgba(225, 112, 85, 0.08)", border: "rgba(225, 112, 85, 0.18)", label: "Needs Work" },
  };

  const sentiment = sentimentConfig[emotion.overallSentiment];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Emotion Analysis</h3>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{
          background: sentiment.bg,
          border: `1px solid ${sentiment.border}`,
          }}
        >
          <span className="text-lg">{sentiment.emoji}</span>
          <span className="text-sm font-medium" style={{ color: sentiment.color }}>
            {sentiment.label}
          </span>
        </motion.div>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {metrics.map((metric, i) => (
          <CircularProgress
            key={metric.label}
            value={metric.value}
            label={metric.label}
            color={metric.color}
            delay={i * 0.1}
          />
        ))}
      </div>
    </div>
  );
}
