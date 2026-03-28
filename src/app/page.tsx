"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Brain,
  Users,
  Code,
  ChevronRight,
  Sparkles,
  Shield,
  TrendingUp,
  Zap,
} from "lucide-react";

type InterviewMode = "hr" | "technical";
type Difficulty = "easy" | "medium" | "hard";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<InterviewMode | null>(null);
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [techStack, setTechStack] = useState("");
  const [isStarting, setIsStarting] = useState(false);

  const handleStart = () => {
    if (!mode || !role) return;
    setIsStarting(true);

    const params = new URLSearchParams({
      mode,
      role,
      difficulty,
      ...(techStack ? { techStack } : {}),
    });

    setTimeout(() => {
      router.push(`/interview?${params.toString()}`);
    }, 800);
  };

  const features = [
    {
      icon: <Mic className="w-5 h-5" />,
      title: "Voice Analysis",
      description: "Speak naturally — AI transcribes and analyzes your responses in real-time",
    },
    {
      icon: <Brain className="w-5 h-5" />,
      title: "Emotion Detection",
      description: "Measures confidence, clarity, enthusiasm, and professionalism",
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: "Smart Feedback",
      description: "Personalized tips and improvement areas after each answer",
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Powered by Gemini",
      description: "Google's most capable AI generates dynamic, role-specific questions",
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: "var(--primary)" }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-15 blur-3xl"
          style={{ background: "var(--secondary)" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5 blur-3xl"
          style={{ background: "var(--accent)" }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center glow-primary"
              style={{ background: "var(--primary)" }}
            >
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              InterviewAI
            </h1>
          </div>

          <h2 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Ace Your Next
            <br />
            <span className="gradient-text">Interview</span>
          </h2>

          <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto leading-relaxed">
            Practice with AI-powered mock interviews featuring real-time voice analysis,
            emotion detection, and personalized coaching. Choose HR or Technical mode.
          </p>
        </motion.header>

        <div className="grid md:grid-cols-4 gap-4 mb-16">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
              className="glass-card p-5 text-center"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3"
                style={{ background: "rgba(108, 92, 231, 0.12)", color: "var(--primary)" }}
              >
                {feature.icon}
              </div>
              <h3 className="font-semibold mb-1 text-sm">{feature.title}</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-2xl mx-auto"
        >
          <div className="glass-card p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Shield className="w-5 h-5" style={{ color: "var(--primary)" }} />
              Configure Your Interview
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-3 text-[var(--muted)]">
                  Interview Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setMode("hr")}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 ${
                      mode === "hr"
                        ? "border-[var(--primary)] glow-primary"
                        : "border-[var(--border)] hover:border-[var(--primary)]/50"
                    }`}
                    style={{
                      background:
                        mode === "hr" ? "rgba(108, 92, 231, 0.06)" : "transparent",
                    }}
                  >
                    <Users
                      className="w-6 h-6"
                      style={{
                        color:
                          mode === "hr"
                            ? "var(--primary)"
                            : "var(--muted)",
                      }}
                    />
                    <div className="text-left">
                      <div className="font-semibold text-sm">HR Interview</div>
                      <div className="text-xs text-[var(--muted)]">
                        Behavioral & Soft Skills
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setMode("technical")}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 ${
                      mode === "technical"
                        ? "border-[var(--secondary)] glow-secondary"
                        : "border-[var(--border)] hover:border-[var(--secondary)]/50"
                    }`}
                    style={{
                      background:
                        mode === "technical"
                          ? "rgba(0, 206, 201, 0.06)"
                          : "transparent",
                    }}
                  >
                    <Code
                      className="w-6 h-6"
                      style={{
                        color:
                          mode === "technical"
                            ? "var(--secondary)"
                            : "var(--muted)",
                      }}
                    />
                    <div className="text-left">
                      <div className="font-semibold text-sm">
                        Technical Interview
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        Coding & System Design
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-[var(--muted)]">
                  Role / Position
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Frontend Developer, Product Manager, Data Scientist"
                  className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] placeholder:text-[var(--muted)]/50 focus:outline-none focus:border-[var(--primary)] transition-colors"
                />
              </div>

              <AnimatePresence>
                {mode === "technical" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block text-sm font-medium mb-2 text-[var(--muted)]">
                      Tech Stack (optional)
                    </label>
                    <input
                      type="text"
                      value={techStack}
                      onChange={(e) => setTechStack(e.target.value)}
                      placeholder="e.g. React, Node.js, Python, AWS"
                      className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] placeholder:text-[var(--muted)]/50 focus:outline-none focus:border-[var(--secondary)] transition-colors"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-sm font-medium mb-3 text-[var(--muted)]">
                  Difficulty
                </label>
                <div className="flex gap-3">
                  {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium capitalize transition-all duration-300 border ${
                        difficulty === d
                          ? d === "easy"
                            ? "border-[var(--success)] text-[var(--success)] bg-[var(--success)]/10"
                            : d === "medium"
                              ? "border-[var(--warning)] text-[var(--warning)] bg-[var(--warning)]/10"
                              : "border-[var(--danger)] text-[var(--danger)] bg-[var(--danger)]/10"
                          : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--muted)]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <motion.button
                onClick={handleStart}
                disabled={!mode || !role || isStarting}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-300 ${
                  !mode || !role
                    ? "opacity-40 cursor-not-allowed"
                    : "glow-primary hover:opacity-90"
                }`}
                style={{
                  background:
                    mode || role
                      ? "linear-gradient(135deg, var(--primary), var(--accent))"
                      : "var(--border)",
                }}
              >
                {isStarting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Preparing Interview...
                  </div>
                ) : (
                  <>
                    Start Interview
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-12 text-xs text-[var(--muted)]"
        >
          Powered by Google Gemini AI • Built for HACKFEST 2025
        </motion.footer>
      </div>
    </div>
  );
}
