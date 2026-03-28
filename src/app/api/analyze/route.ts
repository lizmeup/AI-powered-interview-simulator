import { NextRequest, NextResponse } from "next/server";
import { analyzeAnswer, generateOverallFeedback } from "@/lib/gemini";

function classifyError(error: unknown): { message: string; status: number } {
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();

  if (lower.includes("api_key_invalid") || lower.includes("permission_denied")) {
    return { message: "Invalid Gemini API key. Please check your key in .env.local.", status: 401 };
  }
  if (lower.includes("rate limit") || lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return { message: "API rate limit exceeded. Please wait 60 seconds and try again.", status: 429 };
  }
  return { message: msg || "Failed to analyze. Please try again.", status: 500 };
}

export async function POST(request: NextRequest) {
  try {
    const { action, ...data } = await request.json();

    if (action === "analyze-answer") {
      const { question, answer, mode, expectedTopics } = data;

      if (!question || !answer || !mode) {
        return NextResponse.json(
          { error: "Missing required fields" },
          { status: 400 }
        );
      }

      const result = await analyzeAnswer(
        question,
        answer,
        mode,
        expectedTopics || []
      );

      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return NextResponse.json(
          { error: "Failed to parse analysis from AI response" },
          { status: 500 }
        );
      }

      const analysis = JSON.parse(jsonMatch[0]);
      return NextResponse.json({ analysis });
    }

    if (action === "overall-feedback") {
      const { mode, role, answers } = data;

      if (!mode || !role || !answers) {
        return NextResponse.json(
          { error: "Missing required fields" },
          { status: 400 }
        );
      }

      const result = await generateOverallFeedback(mode, role, answers);

      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return NextResponse.json(
          { error: "Failed to parse feedback from AI response" },
          { status: 500 }
        );
      }

      const feedback = JSON.parse(jsonMatch[0]);
      return NextResponse.json({ feedback });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Analysis API error:", error);
    const { message, status } = classifyError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
