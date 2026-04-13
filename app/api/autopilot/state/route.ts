import { NextResponse } from "next/server";
import { readAutopilotState, writeAutopilotState } from "@/lib/autopilot-store";

export async function GET() {
  const state = await readAutopilotState();
  return NextResponse.json(state);
}

export async function PUT(request: Request) {
  const body = await request.json();
  await writeAutopilotState(body);
  return NextResponse.json({ ok: true });
}
