"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Trophy,
  ArrowLeft,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  Target,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Clock,
} from "lucide-react";
import ScoreCard from "@/components/ScoreCard";
import EmotionDisplay from "@/components/EmotionDisplay";
import type { InterviewQuestion, AnswerAnalysis } from "@/types/interview";

interface AnswerRecord {
  questionId: string;
  question: string;
  transcript: string;
  analysis: AnswerAnalysis;
}

interface ResultsData {
  mode: string;
  role: string;
  difficulty: string;
  questions: InterviewQuestion[];
  answers: AnswerRecord[];
  duration: number;
}

interface OverallFeedback {
  overallScore: number;
  overallFeedback: string;
  tips: string[];
}

function ResultsContent() {
  const router = useRouter();
  const [data, setData] = useState<ResultsData | null>(null);
  const [overallFeedback, setOverallFeedback] = useState<OverallFeedback | null>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("interviewResults");
    if (stored) {
      const parsed: ResultsData = JSON.parse(stored);
      setData(parsed);
      fetchOverallFeedback(parsed);
    }
  }, []);

  const fetchOverallFeedback = async (resultData: ResultsData) => {
    setIsLoadingFeedback(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "overall-feedback",
          mode: resultData.mode,
          role: resultData.role,
          answers: resultData.answers.map((a) => ({
            question: a.question,
            answer: a.transcript,
            score: a.analysis.score,
          })),
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setOverallFeedback(result.feedback);
      }
    } catch (err) {
      console.error("Failed to get overall feedback:", err);
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center glass-card p-8"
        >
          <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--warning)" }} />
          <h2 className="text-xl font-semibold mb-2">No Results Found</h2>
          <p className="text-[var(--muted)] mb-6">
            Complete an interview to see your results here.
          </p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-xl font-medium text-white"
            style={{ background: "var(--primary)" }}
          >
            Start Interview
          </button>
        </motion.div>
      </div>
    );
  }

  const avgScore = data.answers.length > 0
    ? Math.round(
        data.answers.reduce((sum, a) => sum + a.analysis.score, 0) /
          data.answers.length
      )
    : 0;

  const avgConfidence = data.answers.length > 0
    ? Math.round(
        data.answers.reduce((sum, a) => sum + a.analysis.emotion.confidence, 0) /
          data.answers.length
      )
    : 0;

  const avgClarity = data.answers.length > 0
    ? Math.round(
        data.answers.reduce((sum, a) => sum + a.analysis.emotion.clarity, 0) /
          data.answers.length
      )
    : 0;

  const avgEnthusiasm = data.answers.length > 0
    ? Math.round(
        data.answers.reduce((sum, a) => sum + a.analysis.emotion.enthusiasm, 0) /
          data.answers.length
      )
    : 0;

  const displayScore = overallFeedback?.overallScore ?? avgScore;

  return (
    <div className="min-h-screen">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-15 blur-3xl"
          style={{ background: "var(--primary)" }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: "var(--secondary)" }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Home</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--primary)] transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              New Interview
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="shrink-0">
              <ScoreCard
                score={displayScore}
                label="Overall Score"
                color={
                  displayScore >= 70
                    ? "var(--success)"
                    : displayScore >= 50
                      ? "var(--warning)"
                      : "var(--danger)"
                }
                size="lg"
              />
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <Trophy className="w-6 h-6" style={{ color: "var(--warning)" }} />
                <h1 className="text-2xl font-bold">Interview Complete!</h1>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
                <span
                  className="px-3 py-1 rounded-full text-xs font-semibold uppercase"
                  style={{
                    background:
                      data.mode === "hr"
                        ? "rgba(108, 92, 231, 0.12)"
                        : "rgba(0, 206, 201, 0.12)",
                    color:
                      data.mode === "hr"
                        ? "var(--primary)"
                        : "var(--secondary)",
                  }}
                >
                  {data.mode} Interview
                </span>
                <span className="text-sm text-[var(--muted)]">{data.role}</span>
                <span className="flex items-center gap-1 text-sm text-[var(--muted)]">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(data.duration)}
                </span>
              </div>

              {isLoadingFeedback ? (
                <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating personalized feedback...
                </div>
              ) : overallFeedback ? (
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {overallFeedback.overallFeedback}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-[var(--border)]">
            <ScoreCard
              score={avgConfidence}
              label="Avg Confidence"
              color="var(--primary)"
            />
            <ScoreCard
              score={avgClarity}
              label="Avg Clarity"
              color="var(--secondary)"
            />
            <ScoreCard
              score={avgEnthusiasm}
              label="Avg Enthusiasm"
              color="var(--warning)"
            />
          </div>
        </motion.div>

        {overallFeedback && overallFeedback.tips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 mb-8"
          >
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5" style={{ color: "var(--warning)" }} />
              Personalized Improvement Tips
            </h2>
            <div className="grid md:grid-cols-2 gap-3">
              {overallFeedback.tips.map((tip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]"
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                    style={{ background: "rgba(108, 92, 231, 0.12)", color: "var(--primary)" }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{tip}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" style={{ color: "var(--secondary)" }} />
            Question-by-Question Breakdown
          </h2>

          <div className="space-y-3">
            {data.answers.map((answer, i) => (
              <motion.div
                key={answer.questionId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="glass-card overflow-hidden"
              >
                <button
                  onClick={() =>
                    setExpandedQuestion(
                      expandedQuestion === answer.questionId
                        ? null
                        : answer.questionId
                    )
                  }
                  className="w-full p-5 flex items-center gap-4 hover:bg-[var(--card-hover)] transition-colors"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                    style={{
                      background:
                        answer.analysis.score >= 70
                          ? "var(--success)"
                          : answer.analysis.score >= 50
                            ? "var(--warning)"
                            : "var(--danger)",
                      color: "white",
                    }}
                  >
                    {answer.analysis.score}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-sm">
                      Q{i + 1}: {answer.question}
                    </p>
                  </div>
                  {expandedQuestion === answer.questionId ? (
                    <ChevronUp className="w-4 h-4 text-[var(--muted)]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--muted)]" />
                  )}
                </button>

                {expandedQuestion === answer.questionId && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="px-5 pb-5 border-t border-[var(--border)]"
                  >
                    <div className="pt-4 space-y-4">
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                          Your Answer
                        </h4>
                        <p className="text-sm text-[var(--foreground)]/80 leading-relaxed p-3 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                          {answer.transcript}
                        </p>
                      </div>

                      <EmotionDisplay emotion={answer.analysis.emotion} />

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--success)] mb-2">
                            ✅ Strengths
                          </h4>
                          <ul className="space-y-1">
                            {answer.analysis.strengths.map((s, j) => (
                              <li
                                key={j}
                                className="text-xs text-[var(--muted)] flex items-start gap-1.5"
                              >
                                <CheckCircle2
                                  className="w-3 h-3 mt-0.5 shrink-0"
                                  style={{ color: "var(--success)" }}
                                />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--warning)] mb-2">
                            💡 Improvements
                          </h4>
                          <ul className="space-y-1">
                            {answer.analysis.improvements.map((imp, j) => (
                              <li
                                key={j}
                                className="text-xs text-[var(--muted)] flex items-start gap-1.5"
                              >
                                <AlertCircle
                                  className="w-3 h-3 mt-0.5 shrink-0"
                                  style={{ color: "var(--warning)" }}
                                />
                                {imp}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <p className="text-sm text-[var(--muted)] leading-relaxed italic">
                        {answer.analysis.detailedFeedback}
                      </p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-12 mb-8"
        >
          <button
            onClick={() => router.push("/")}
            className="px-8 py-4 rounded-xl font-semibold text-white glow-primary"
            style={{
              background: "linear-gradient(135deg, var(--primary), var(--accent))",
            }}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Start Another Interview
            </span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2
            className="w-12 h-12 animate-spin"
            style={{ color: "var(--primary)" }}
          />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
