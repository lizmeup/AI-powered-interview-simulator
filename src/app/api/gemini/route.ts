import { NextRequest, NextResponse } from "next/server";
import { generateInterviewQuestions } from "@/lib/gemini";

function classifyError(error: unknown): { message: string; status: number } {
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
    return { message: "Gemini API key is not configured. Please add your key to .env.local and restart the server.", status: 500 };
  }
  if (lower.includes("api_key_invalid") || lower.includes("invalid api key") || lower.includes("permission_denied")) {
    return { message: "Invalid Gemini API key. Please check your key in .env.local and restart the server.", status: 401 };
  }
  if (lower.includes("rate limit") || lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return { message: "API rate limit exceeded. The free tier has limited requests per minute — please wait 60 seconds and try again.", status: 429 };
  }
  return { message: msg || "Failed to generate questions. Please try again.", status: 500 };
}

export async function POST(request: NextRequest) {
  try {
    const { mode, role, difficulty, techStack } = await request.json();

    if (!mode || !role || !difficulty) {
      return NextResponse.json(
        { error: "Missing required fields: mode, role, difficulty" },
        { status: 400 }
      );
    }

    const result = await generateInterviewQuestions(
      mode,
      role,
      difficulty,
      techStack
    );

    const jsonMatch = result.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse questions from AI response. Please try again." },
        { status: 500 }
      );
    }

    const questions = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Gemini API error:", error);
    const { message, status } = classifyError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
