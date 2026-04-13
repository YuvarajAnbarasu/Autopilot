import { NextResponse } from "next/server";
import { callOpenAIJSON } from "@/lib/autopilot-ai";

function nameMatch(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = body.user;
    const signals = Array.isArray(body.signals) ? body.signals : [];

    const schema = {
      type: "object",
      additionalProperties: false,
      required: ["summary", "recommendations", "goalAdjustments", "predictions"],
      properties: {
        summary: { type: "string" },
        recommendations: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["categoryName", "recommendedBudget", "reason", "tradeoff"],
            properties: {
              categoryName: { type: "string" },
              recommendedBudget: { type: "number" },
              reason: { type: "string" },
              tradeoff: { type: "string" },
            },
          },
        },
        goalAdjustments: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["goalName", "recommendedMonthly", "reason"],
            properties: {
              goalName: { type: "string" },
              recommendedMonthly: { type: "number" },
              reason: { type: "string" },
            },
          },
        },
        predictions: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["title", "detail", "timeframe"],
            properties: {
              title: { type: "string" },
              detail: { type: "string" },
              timeframe: { type: "string" },
            },
          },
        },
      },
    };

    const system = [
      "You are an AI budgeting agent for students and young professionals.",
      "Every budget adjustment must be driven by the provided financial data and external signals.",
      "Return exactly one recommendation per category and one goal adjustment per goal.",
      "Return 2 to 4 short prediction items about likely budget pressure, overspending risk, or savings impact.",
      "If a category should not change, set recommendedBudget equal to its current budget.",
      "If a goal should not change, set recommendedMonthly equal to its current monthly contribution.",
      "Use concise, product-ready reasons and realistic tradeoffs.",
    ].join(" ");

    const prompt = JSON.stringify(
      {
        request: "Adjust budgets and goal pacing using AI. All budget changes must come from the AI response.",
        user: {
          name: user?.name,
          role: user?.role,
          income: user?.income,
          categories: user?.categories,
          goals: user?.goals,
          transactions: user?.transactions?.slice?.(0, 20) ?? [],
        },
        signals,
      },
      null,
      2,
    );

    const { data, model } = await callOpenAIJSON({
      name: "budget_adjustments",
      schema,
      system,
      user: prompt,
    });

    const recommendations = (user?.categories ?? []).map((category: any) => {
      const match = data.recommendations.find((item: any) => nameMatch(item.categoryName, category.name));
      return {
        categoryName: category.name,
        currentBudget: category.budget,
        recommendedBudget: Math.max(0, Math.round(match?.recommendedBudget ?? category.budget)),
        reason: match?.reason ?? "The AI kept this budget unchanged.",
        tradeoff: match?.tradeoff ?? "No tradeoff required.",
      };
    });

    const goalAdjustments = (user?.goals ?? []).map((goal: any) => {
      const match = data.goalAdjustments.find((item: any) => nameMatch(item.goalName, goal.name));
      return {
        goalName: goal.name,
        currentMonthly: goal.monthly,
        recommendedMonthly: Math.max(0, Math.round(match?.recommendedMonthly ?? goal.monthly)),
        reason: match?.reason ?? "The AI kept this goal pacing unchanged.",
      };
    });

    const totalImpact = recommendations.reduce(
      (sum: number, item: any) => sum + (item.recommendedBudget - item.currentBudget),
      0,
    );

    return NextResponse.json({
      model,
      summary: data.summary,
      totalImpact,
      recommendations,
      goalAdjustments,
      predictions: Array.isArray(data.predictions) ? data.predictions.slice(0, 4) : [],
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Budget analysis failed." },
      { status: 500 },
    );
  }
}
