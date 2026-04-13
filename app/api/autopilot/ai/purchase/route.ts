import { NextResponse } from "next/server";
import { callOpenAIJSON } from "@/lib/autopilot-ai";

function buildRetailerLink(retailer: string, searchQuery: string) {
  const query = encodeURIComponent(searchQuery);
  const normalized = retailer.trim().toLowerCase();

  if (normalized.includes("amazon")) return `https://www.amazon.com/s?k=${query}`;
  if (normalized.includes("walmart")) return `https://www.walmart.com/search?q=${query}`;
  if (normalized.includes("target")) return `https://www.target.com/s?searchTerm=${query}`;
  if (normalized.includes("best buy")) return `https://www.bestbuy.com/site/searchpage.jsp?st=${query}`;
  if (normalized.includes("costco")) return `https://www.costco.com/CatalogSearch?keyword=${query}`;
  return `https://www.google.com/search?q=${query}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const schema = {
      type: "object",
      additionalProperties: false,
      required: ["necessary", "confidence", "verdict", "reason", "alternatives"],
      properties: {
        necessary: { type: "boolean" },
        confidence: { type: "number" },
        verdict: { type: "string" },
        reason: { type: "string" },
        alternatives: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["option", "estimatedSavings", "reason", "retailer", "searchQuery"],
            properties: {
              option: { type: "string" },
              estimatedSavings: { type: "number" },
              reason: { type: "string" },
              retailer: { type: "string" },
              searchQuery: { type: "string" },
            },
          },
        },
      },
    };

    const system = [
      "You are an AI purchase advisor inside a budgeting app.",
      "Judge whether a proposed purchase is necessary for this user's financial situation.",
      "Be practical, not moralizing. Offer lower-cost alternatives when helpful.",
      "Use the user's budgets, transactions, goals, and market signals.",
      "When you suggest alternatives, be specific and linkable.",
      "Name a concrete alternative, include a retailer, and give a short searchQuery suitable for a direct retailer search URL.",
      "Avoid vague suggestions like 'look for a cheaper option'.",
    ].join(" ");

    const prompt = JSON.stringify(body, null, 2);
    const { data, model } = await callOpenAIJSON({
      name: "purchase_necessity",
      schema,
      system,
      user: prompt,
    });

    const alternatives = Array.isArray(data.alternatives)
      ? data.alternatives.map((alternative: any) => ({
          ...alternative,
          link: buildRetailerLink(alternative.retailer || "Google", alternative.searchQuery || alternative.option),
        }))
      : [];

    return NextResponse.json({ model, ...data, alternatives });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Purchase analysis failed." },
      { status: 500 },
    );
  }
}
