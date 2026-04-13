import { NextResponse } from "next/server";
import { callOpenAIText } from "@/lib/autopilot-ai";

export async function POST(request: Request) {
  let signals: any[] = [];
  try {
    const body = await request.json();
    const user = body.user;
    signals = body.signals ?? [];
    const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];

    const spent = (user?.transactions ?? []).reduce((sum: number, txn: any) => sum + Math.abs(txn.amt ?? 0), 0);
    const projectedBalance = Math.round((user?.income ?? 0) - (spent / 12) * 30);

    const system = `You are ${user?.name?.split?.(" ")?.[0] ?? "the user's"} AI financial copilot in Adaptive AI Financial Autopilot.
Profile: ${user?.role ?? "Unknown"} | Income: $${(user?.income ?? 0).toLocaleString?.() ?? user?.income}
Spent so far: $${spent.toFixed(0)} | Projected month-end balance: $${projectedBalance}
Categories: ${(user?.categories ?? []).map((cat: any) => `${cat.name} ($${cat.budget} budget, $${Number(cat.spent ?? 0).toFixed(0)} spent)`).join("; ")}
Goals: ${(user?.goals ?? []).map((goal: any) => `${goal.name} $${goal.current}/$${goal.target}`).join("; ")}
Market signals: ${signals.map((signal: any) => `${signal.label} +${signal.delta}%`).join(", ")}
Reply in 2-4 sentences. Be direct, numeric, and encouraging.`;

    const result = await callOpenAIText({
      system,
      messages,
    });

    return NextResponse.json({ model: result.model, reply: result.text || "I could not generate a response right now." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Copilot request failed.";
    if (message.includes("503") || message.includes("UNAVAILABLE") || message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
      const liveSignals = signals.slice(0, 3).map((signal: any) => `${signal.label} +${signal.delta}%`).join(", ");
      return NextResponse.json({
        model: "temporary-market-fallback",
        reply: `Gemini is temporarily rate-limited right now, so I could not finish the chat response. Your latest market context is still loaded: ${liveSignals || "no daily market moves are currently active"}. Give it a short pause and try again.`,
      });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
