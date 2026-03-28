import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

async function callGemini(prompt: string): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });
      return response.text || "";
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const errMsg = lastError.message.toLowerCase();

      if (errMsg.includes("resource_exhausted") || errMsg.includes("429") || errMsg.includes("quota")) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        console.warn(`Gemini rate limited (attempt ${attempt + 1}/${MAX_RETRIES}), retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      throw lastError;
    }
  }

  throw new Error(
    `Rate limit exceeded after ${MAX_RETRIES} retries. Please wait a moment and try again. (${lastError?.message})`
  );
}

export async function generateInterviewQuestions(
  mode: string,
  role: string,
  difficulty: string,
  techStack?: string[]
): Promise<string> {
  const techContext =
    techStack && techStack.length > 0
      ? `The candidate's tech stack includes: ${techStack.join(", ")}.`
      : "";

  const prompt = `You are an expert ${mode === "hr" ? "HR interviewer" : "technical interviewer"} conducting a mock interview.

Role being interviewed for: ${role}
Difficulty level: ${difficulty}
${techContext}

Generate exactly 5 interview questions appropriate for this ${mode} interview. Each question should be progressively more challenging.

For HR mode: Focus on behavioral questions, situational judgment, teamwork, leadership, conflict resolution, and cultural fit.
For Technical mode: Focus on coding concepts, system design, problem-solving, algorithms, and domain-specific knowledge.

Return ONLY a valid JSON array of objects with this format:
[
  {
    "id": "q1",
    "question": "Your question here",
    "category": "Category name",
    "expectedTopics": ["topic1", "topic2", "topic3"]
  }
]`;

  return callGemini(prompt);
}

export async function analyzeAnswer(
  question: string,
  answer: string,
  mode: string,
  expectedTopics: string[]
): Promise<string> {
  const prompt = `You are an expert interview coach analyzing a candidate's response.

Interview type: ${mode}
Question asked: "${question}"
Expected topics to cover: ${expectedTopics.join(", ")}
Candidate's answer: "${answer}"

Analyze the answer comprehensively. Evaluate:
1. **Confidence** (0-100): How confident does the candidate sound? Look for hedging language, filler words, and assertiveness.
2. **Clarity** (0-100): How clear and structured is the response? Is it easy to follow?
3. **Enthusiasm** (0-100): Does the candidate show genuine interest and energy?
4. **Nervousness** (0-100): Signs of anxiety, excessive qualifiers, or uncertainty.
5. **Professionalism** (0-100): Appropriate language, structured thinking, relevant examples.
6. **Overall Sentiment**: "positive", "neutral", or "negative"
7. **Overall Score** (0-100): Holistic assessment of the answer quality.

Return ONLY a valid JSON object with this exact format:
{
  "score": 75,
  "emotion": {
    "confidence": 70,
    "clarity": 80,
    "enthusiasm": 65,
    "nervousness": 30,
    "professionalism": 75,
    "overallSentiment": "positive"
  },
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "keywords": ["keyword1", "keyword2"],
  "detailedFeedback": "Detailed paragraph of feedback here"
}`;

  return callGemini(prompt);
}

export async function generateOverallFeedback(
  mode: string,
  role: string,
  answers: { question: string; answer: string; score: number }[]
): Promise<string> {
  const prompt = `You are an expert interview coach providing final feedback after a complete mock ${mode} interview for the role of ${role}.

Here are the questions and answers with their individual scores:
${answers.map((a, i) => `Q${i + 1}: "${a.question}"\nAnswer: "${a.answer}"\nScore: ${a.score}/100`).join("\n\n")}

Provide comprehensive final feedback. Return ONLY a valid JSON object:
{
  "overallScore": 75,
  "overallFeedback": "A comprehensive paragraph summarizing performance",
  "tips": [
    "Specific actionable tip 1",
    "Specific actionable tip 2",
    "Specific actionable tip 3",
    "Specific actionable tip 4",
    "Specific actionable tip 5"
  ]
}`;

  return callGemini(prompt);
}
