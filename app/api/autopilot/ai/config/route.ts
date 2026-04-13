import { NextResponse } from "next/server";
import { getPublicAIConfig, saveAIConfig } from "@/lib/autopilot-ai-config";

export async function GET() {
  return NextResponse.json(await getPublicAIConfig());
}

export async function PUT(request: Request) {
  const body = (await request.json()) as { provider?: "gemini" | "openai"; apiKey?: string; model?: string; clearKey?: boolean };
  const config = await saveAIConfig(body);
  return NextResponse.json(config);
}
