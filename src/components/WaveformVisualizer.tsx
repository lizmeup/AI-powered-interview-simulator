"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface WaveformVisualizerProps {
  isActive: boolean;
  barCount?: number;
}

export default function WaveformVisualizer({
  isActive,
  barCount = 40,
}: WaveformVisualizerProps) {
  const barsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      barsRef.current.forEach((bar) => {
        if (bar) {
          const height = Math.random() * 80 + 20;
          bar.style.height = `${height}%`;
        }
      });
    }, 100);

    return () => {
      clearInterval(interval);
    };
  }, [isActive]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center justify-center gap-[2px] h-16 px-4"
    >
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) barsRef.current[i] = el;
          }}
          className="waveform-bar w-1 rounded-full"
          style={{
            height: isActive ? "20%" : "10%",
            background: `linear-gradient(to top, var(--primary), var(--secondary))`,
            opacity: isActive ? 0.8 : 0.3,
            transition: "height 0.15s ease, opacity 0.3s ease",
          }}
        />
      ))}
    </motion.div>
  );
}
