"use client";

import { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Send,
  SkipForward,
  Clock,
  MessageSquare,
  Loader2,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Volume2,
} from "lucide-react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import WaveformVisualizer from "@/components/WaveformVisualizer";
import EmotionDisplay from "@/components/EmotionDisplay";
import type {
  InterviewQuestion,
  AnswerAnalysis,
  InterviewMode,
  Difficulty,
} from "@/types/interview";

interface AnswerRecord {
  questionId: string;
  question: string;
  transcript: string;
  analysis: AnswerAnalysis;
}

function InterviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const mode = (searchParams.get("mode") as InterviewMode) || "hr";
  const role = searchParams.get("role") || "Software Engineer";
  const difficulty = (searchParams.get("difficulty") as Difficulty) || "medium";
  const techStackParam = searchParams.get("techStack") || "";
  const techStack = useMemo(
    () => (techStackParam ? techStackParam.split(",") : []),
    [techStackParam]
  );

  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnswerAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [textAnswer, setTextAnswer] = useState("");
  const [timer, setTimer] = useState(0);
  const [interviewStartTime] = useState(Date.now());
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    transcript,
    interimTranscript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(Math.floor((Date.now() - interviewStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [interviewStartTime]);

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, role, difficulty, techStack }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate questions");
      setQuestions(data.questions);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate interview questions.";
      setError(message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [mode, role, difficulty, techStack]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleSubmitAnswer = useCallback(
    async (answerText: string) => {
      if (!answerText.trim() || isAnalyzing) return;

      const currentQuestion = questions[currentQuestionIndex];
      setIsAnalyzing(true);
      setShowAnalysis(false);
      setCurrentAnalysis(null);

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "analyze-answer",
            question: currentQuestion.question,
            answer: answerText,
            mode,
            expectedTopics: currentQuestion.expectedTopics,
          }),
        });

        if (!response.ok) throw new Error("Analysis failed");

        const data = await response.json();
        const analysis: AnswerAnalysis = data.analysis;

        setCurrentAnalysis(analysis);
        setShowAnalysis(true);

        setAnswers((prev) => [
          ...prev,
          {
            questionId: currentQuestion.id,
            question: currentQuestion.question,
            transcript: answerText,
            analysis,
          },
        ]);
      } catch (err) {
        console.error("Analysis error:", err);
        setError("Failed to analyze your answer. Please try again.");
      } finally {
        setIsAnalyzing(false);
      }
    },
    [questions, currentQuestionIndex, mode, isAnalyzing]
  );

  const handleVoiceSubmit = useCallback(() => {
    stopListening();
    const fullTranscript = transcript + (interimTranscript ? " " + interimTranscript : "");
    if (fullTranscript.trim()) {
      handleSubmitAnswer(fullTranscript.trim());
    }
  }, [transcript, interimTranscript, stopListening, handleSubmitAnswer]);

  const handleTextSubmit = useCallback(() => {
    if (textAnswer.trim()) {
      handleSubmitAnswer(textAnswer.trim());
      setTextAnswer("");
    }
  }, [textAnswer, handleSubmitAnswer]);

  const handleNextQuestion = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      resetTranscript();
      setCurrentAnalysis(null);
      setShowAnalysis(false);
      setTextAnswer("");
      setIsTyping(false);
    } else {
      const duration = Math.floor((Date.now() - interviewStartTime) / 1000);
      const resultData = {
        mode,
        role,
        difficulty,
        questions,
        answers: [...answers],
        duration,
      };
      sessionStorage.setItem("interviewResults", JSON.stringify(resultData));
      router.push("/results");
    }
  }, [
    currentQuestionIndex,
    questions,
    answers,
    mode,
    role,
    difficulty,
    interviewStartTime,
    resetTranscript,
    router,
  ]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Loader2
            className="w-12 h-12 animate-spin mx-auto mb-4"
            style={{ color: "var(--primary)" }}
          />
          <h2 className="text-xl font-semibold mb-2">Preparing Your Interview</h2>
          <p className="text-[var(--muted)]">
            Gemini is crafting personalized {mode} questions for {role}...
          </p>
        </motion.div>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center glass-card p-8 max-w-md"
        >
          <AlertCircle
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: "var(--danger)" }}
          />
          <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
          <p className="text-[var(--muted)] mb-4">{error}</p>
          {error.toLowerCase().includes("rate limit") && (
            <p className="text-xs text-[var(--muted)] mb-4">
              💡 The Gemini free tier allows ~15 requests/minute. Wait a moment then retry.
            </p>
          )}
          <div className="flex gap-3 justify-center">
            <button
              onClick={fetchQuestions}
              className="px-6 py-3 rounded-xl font-medium text-white"
              style={{ background: "var(--primary)" }}
            >
              Try Again
            </button>
            <button
              onClick={() => window.history.back()}
              className="px-6 py-3 rounded-xl font-medium border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              Go Back
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
              style={{
                background: mode === "hr" ? "rgba(108, 92, 231, 0.12)" : "rgba(0, 206, 201, 0.12)",
                color: mode === "hr" ? "var(--primary)" : "var(--secondary)",
              }}
            >
              {mode} Interview
            </div>
            <span className="text-sm text-[var(--muted)]">{role}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <Clock className="w-4 h-4" />
              {formatTime(timer)}
            </div>
            <div className="text-sm font-medium">
              {currentQuestionIndex + 1}/{questions.length}
            </div>
          </div>
        </div>

        <div className="h-1 bg-[var(--border)]">
          <motion.div
            className="h-full rounded-r-full"
            style={{ background: "var(--primary)" }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              key={currentQuestion?.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "rgba(108, 92, 231, 0.12)" }}
                >
                  <Volume2 className="w-5 h-5" style={{ color: "var(--primary)" }} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(0, 206, 201, 0.12)",
                        color: "var(--secondary)",
                      }}
                    >
                      {currentQuestion?.category}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      Question {currentQuestionIndex + 1}
                    </span>
                  </div>
                  <p className="text-lg font-medium leading-relaxed">
                    {currentQuestion?.question}
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" style={{ color: "var(--primary)" }} />
                  Your Answer
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsTyping(false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      !isTyping
                        ? "bg-[var(--primary)]/20 text-[var(--primary)]"
                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    🎤 Voice
                  </button>
                  <button
                    onClick={() => setIsTyping(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isTyping
                        ? "bg-[var(--primary)]/20 text-[var(--primary)]"
                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    ⌨️ Type
                  </button>
                </div>
              </div>

              {!isTyping ? (
                <div className="space-y-4">
                  <WaveformVisualizer isActive={isListening} />

                  <div className="min-h-[80px] p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    {transcript || interimTranscript ? (
                      <p className="leading-relaxed">
                        {transcript}
                        {interimTranscript && (
                          <span className="text-[var(--muted)] italic">
                            {" "}
                            {interimTranscript}
                          </span>
                        )}
                      </p>
                    ) : (
                      <p className="text-[var(--muted)] text-sm italic">
                        {isListening
                          ? "Listening... speak your answer"
                          : isSupported
                            ? "Click the microphone to start speaking"
                            : "Speech recognition is not supported in this browser. Please type your answer."}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-4">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={isListening ? stopListening : startListening}
                      disabled={!isSupported}
                      className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                        isListening ? "glow-accent" : "glow-primary"
                      }`}
                      style={{
                        background: isListening
                          ? "var(--accent)"
                          : "var(--primary)",
                      }}
                    >
                      {isListening && (
                        <div className="absolute inset-0 rounded-full animate-pulse-ring bg-[var(--accent)]/30" />
                      )}
                      {isListening ? (
                        <MicOff className="w-6 h-6 text-white" />
                      ) : (
                        <Mic className="w-6 h-6 text-white" />
                      )}
                    </motion.button>

                    {(transcript || interimTranscript) && !isListening && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleVoiceSubmit}
                        disabled={isAnalyzing}
                        className="px-6 py-3 rounded-xl font-medium text-white flex items-center gap-2"
                        style={{
                          background: "linear-gradient(135deg, var(--primary), var(--accent))",
                        }}
                      >
                        {isAnalyzing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Submit Answer
                      </motion.button>
                    )}

                    {isListening && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={handleVoiceSubmit}
                        disabled={isAnalyzing}
                        className="px-6 py-3 rounded-xl font-medium text-white flex items-center gap-2"
                        style={{
                          background: "linear-gradient(135deg, var(--primary), var(--accent))",
                        }}
                      >
                        {isAnalyzing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Done Speaking
                      </motion.button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <textarea
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder="Type your answer here..."
                    rows={5}
                    className="w-full p-4 rounded-xl bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--muted)]/50 focus:outline-none focus:border-[var(--primary)] transition-colors resize-none"
                  />
                  <div className="flex justify-end">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleTextSubmit}
                      disabled={!textAnswer.trim() || isAnalyzing}
                      className={`px-6 py-3 rounded-xl font-medium text-white flex items-center gap-2 ${
                        !textAnswer.trim()
                          ? "opacity-40 cursor-not-allowed"
                          : ""
                      }`}
                      style={{
                        background: "linear-gradient(135deg, var(--primary), var(--accent))",
                      }}
                    >
                      {isAnalyzing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      Submit Answer
                    </motion.button>
                  </div>
                </div>
              )}
            </div>

            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 text-center"
              >
                <Loader2
                  className="w-8 h-8 animate-spin mx-auto mb-3"
                  style={{ color: "var(--primary)" }}
                />
                <p className="text-sm text-[var(--muted)]">
                  Gemini is analyzing your response...
                </p>
              </motion.div>
            )}

            <AnimatePresence>
              {showAnalysis && currentAnalysis && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  <div className="glass-card p-6">
                    <EmotionDisplay emotion={currentAnalysis.emotion} />
                  </div>

                  <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Feedback</h3>
                      <div
                        className="text-2xl font-bold"
                        style={{
                          color:
                            currentAnalysis.score >= 70
                              ? "var(--success)"
                              : currentAnalysis.score >= 50
                                ? "var(--warning)"
                                : "var(--danger)",
                        }}
                      >
                        {currentAnalysis.score}/100
                      </div>
                    </div>

                    <p className="text-sm text-[var(--muted)] mb-4 leading-relaxed">
                      {currentAnalysis.detailedFeedback}
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--success)] mb-2">
                          ✅ Strengths
                        </h4>
                        <ul className="space-y-1">
                          {currentAnalysis.strengths.map((s, i) => (
                            <li key={i} className="text-sm text-[var(--muted)] flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "var(--success)" }} />
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--warning)] mb-2">
                          💡 Improve
                        </h4>
                        <ul className="space-y-1">
                          {currentAnalysis.improvements.map((imp, i) => (
                            <li key={i} className="text-sm text-[var(--muted)] flex items-start gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "var(--warning)" }} />
                              {imp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {currentAnalysis.keywords.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-[var(--border)]">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                          Key Topics Mentioned
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {currentAnalysis.keywords.map((kw, i) => (
                            <span
                              key={i}
                              className="px-2 py-1 rounded-md text-xs"
                              style={{
                                background: "rgba(108, 92, 231, 0.08)",
                                color: "var(--primary-light)",
                              }}
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleNextQuestion}
                    className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 glow-primary"
                    style={{
                      background: "linear-gradient(135deg, var(--primary), var(--accent))",
                    }}
                  >
                    {currentQuestionIndex < questions.length - 1 ? (
                      <>
                        Next Question
                        <ChevronRight className="w-5 h-5" />
                      </>
                    ) : (
                      <>
                        View Results
                        <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-4">
            <div className="glass-card p-5">
              <h3 className="font-semibold mb-3 text-sm">Progress</h3>
              <div className="space-y-2">
                {questions.map((q, i) => (
                  <div
                    key={q.id}
                    className={`flex items-center gap-3 p-2 rounded-lg text-sm transition-all ${
                      i === currentQuestionIndex
                        ? "bg-[var(--primary)]/10"
                        : ""
                    }`}
                  >
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                      style={{
                        background:
                          i < currentQuestionIndex || (i === currentQuestionIndex && showAnalysis)
                            ? "var(--success)"
                            : i === currentQuestionIndex
                              ? "var(--primary)"
                              : "var(--border)",
                        color:
                          i <= currentQuestionIndex ? "white" : "var(--muted)",
                      }}
                    >
                      {i < currentQuestionIndex || (i === currentQuestionIndex && showAnalysis) ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        i + 1
                      )}
                    </div>
                    <span
                      className={`truncate ${
                        i === currentQuestionIndex
                          ? "text-[var(--foreground)]"
                          : "text-[var(--muted)]"
                      }`}
                    >
                      {q.category}
                    </span>
                    {answers.find((a) => a.questionId === q.id) && (
                      <span
                        className="ml-auto text-xs font-bold"
                        style={{
                          color:
                            (answers.find((a) => a.questionId === q.id)?.analysis.score ?? 0) >= 70
                              ? "var(--success)"
                              : "var(--warning)",
                        }}
                      >
                        {answers.find((a) => a.questionId === q.id)?.analysis.score}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="font-semibold mb-2 text-sm">Tips</h3>
              <ul className="space-y-2 text-xs text-[var(--muted)]">
                <li className="flex items-start gap-2">
                  <span>🎯</span>
                  <span>Use the STAR method for behavioral questions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>💬</span>
                  <span>Speak clearly and at a moderate pace</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>📝</span>
                  <span>Structure your answers with key points</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>⏱️</span>
                  <span>Aim for 1-2 minute responses</span>
                </li>
              </ul>
            </div>

            {!showAnalysis && !isAnalyzing && answers.length > 0 && (
              <button
                onClick={handleNextQuestion}
                className="w-full py-3 rounded-xl text-sm font-medium border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--primary)] transition-all flex items-center justify-center gap-2"
              >
                <SkipForward className="w-4 h-4" />
                Skip to{" "}
                {currentQuestionIndex < questions.length - 1
                  ? "Next"
                  : "Results"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InterviewPage() {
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
      <InterviewContent />
    </Suspense>
  );
}
