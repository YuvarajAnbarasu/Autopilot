import { NextResponse } from "next/server";
import { buildFinanceSnapshot } from "@/lib/finance";

export async function POST(request: Request) {
  const body = (await request.json()) as { signalBoost?: number };
  return NextResponse.json(buildFinanceSnapshot(body.signalBoost ?? 0));
}
