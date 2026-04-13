import { NextResponse } from "next/server";
import { answerCopilotQuestion } from "@/lib/finance";

export async function POST(request: Request) {
  const body = (await request.json()) as { question?: string; signalBoost?: number };
  const question = body.question?.trim();

  if (!question) {
    return NextResponse.json({ error: "Question is required." }, { status: 400 });
  }

  return NextResponse.json({ answer: answerCopilotQuestion(question, body.signalBoost ?? 0) });
}
