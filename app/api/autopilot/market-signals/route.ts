import { NextResponse } from "next/server";
import { readAutopilotState } from "@/lib/autopilot-store";
import { buildLiveMarketSignals } from "@/lib/market-signals";

export async function GET() {
  const state = await readAutopilotState();
  const signals = buildLiveMarketSignals(state.externalSignals);
  return NextResponse.json({
    updatedAt: signals[0]?.updatedAt ?? new Date().toISOString(),
    signals,
  });
}

