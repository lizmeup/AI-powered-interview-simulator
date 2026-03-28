export type InterviewMode = "hr" | "technical";

export type Difficulty = "easy" | "medium" | "hard";

export interface InterviewConfig {
  mode: InterviewMode;
  difficulty: Difficulty;
  role: string;
  techStack?: string[];
}

export interface Message {
  id: string;
  role: "ai" | "user";
  content: string;
  timestamp: number;
}

export interface EmotionAnalysis {
  confidence: number;
  clarity: number;
  enthusiasm: number;
  nervousness: number;
  professionalism: number;
  overallSentiment: "positive" | "neutral" | "negative";
}

export interface AnswerAnalysis {
  score: number;
  emotion: EmotionAnalysis;
  strengths: string[];
  improvements: string[];
  keywords: string[];
  detailedFeedback: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  expectedTopics: string[];
}

export interface InterviewResult {
  config: InterviewConfig;
  questions: InterviewQuestion[];
  answers: { questionId: string; transcript: string; analysis: AnswerAnalysis }[];
  overallScore: number;
  overallFeedback: string;
  tips: string[];
  duration: number;
}
