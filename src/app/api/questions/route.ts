import { NextResponse } from "next/server";
import { getAllQuestions, getQuestionCount } from "@/lib/store";

/**
 * GET /api/questions - List all generated question candidates
 */
export async function GET() {
  const questions = getAllQuestions();
  return NextResponse.json({
    success: true,
    data: {
      questions,
      total: getQuestionCount(),
    },
  });
}
