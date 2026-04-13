import { getAIConfig } from "@/lib/autopilot-ai-config";

type ChatMessage = { role: "user" | "assistant"; content: string };

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractOpenAIText(payload: any) {
  if (typeof payload?.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text;
  }

  if (Array.isArray(payload?.output)) {
    return payload.output
      .flatMap((item: any) => item?.content ?? [])
      .map((item: any) => item?.text ?? "")
      .join("")
      .trim();
  }

  return "";
}

function extractGeminiText(payload: any) {
  if (!Array.isArray(payload?.candidates)) {
    return "";
  }

  return payload.candidates
    .flatMap((candidate: any) => candidate?.content?.parts ?? [])
    .map((part: any) => part?.text ?? "")
    .join("")
    .trim();
}

async function callOpenAIResponsesAPI(
  config: Awaited<ReturnType<typeof getAIConfig>>,
  body: Record<string, unknown>,
) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      ...body,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${errorText}`);
  }

  const payload = await response.json();
  return {
    text: extractOpenAIText(payload),
    model: payload?.model ?? config.model,
  };
}

async function callGeminiGenerateContent(
  config: Awaited<ReturnType<typeof getAIConfig>>,
  body: Record<string, unknown>,
) {
  const modelsToTry = [config.model].filter((model, index, list) => model && list.indexOf(model) === index);
  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": config.apiKey,
          },
          body: JSON.stringify(body),
        },
      );

      if (response.ok) {
        const payload = await response.json();
        const text = extractGeminiText(payload);

        if (!text) {
          const blockReason = payload?.promptFeedback?.blockReason;
          if (blockReason) {
            throw new Error(`Gemini blocked the request: ${blockReason}`);
          }
        }

        return {
          text,
          model: payload?.modelVersion ?? model,
        };
      }

      const errorText = await response.text();
      const isRetriable = [429, 500, 503].includes(response.status);
      lastError = new Error(`Gemini request failed (${response.status}): ${errorText}`);

      if (!isRetriable) {
        throw lastError;
      }

      if (attempt < 2) {
        await sleep(600 * (attempt + 1));
      }
    }
  }

  throw lastError ?? new Error("Gemini request failed after retries.");
}

async function ensureAIConfig() {
  const config = await getAIConfig();

  if (!config.configured) {
    const providerHint = config.provider === "gemini" ? "GEMINI_API_KEY" : "OPENAI_API_KEY";
    throw new Error(`AI API key not configured. Add one in Settings or set ${providerHint}.`);
  }

  return config;
}

export async function callOpenAIJSON(options: {
  name: string;
  schema: Record<string, unknown>;
  system: string;
  user: string;
}) {
  const config = await ensureAIConfig();

  const result =
    config.provider === "gemini"
      ? await callGeminiGenerateContent(config, {
          systemInstruction: {
            role: "system",
            parts: [{ text: options.system }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: options.user }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: options.schema,
          },
        })
      : await callOpenAIResponsesAPI(config, {
          input: [
            {
              role: "system",
              content: [{ type: "input_text", text: options.system }],
            },
            {
              role: "user",
              content: [{ type: "input_text", text: options.user }],
            },
          ],
          text: {
            format: {
              type: "json_schema",
              name: options.name,
              schema: options.schema,
              strict: true,
            },
          },
        });

  if (!result.text) {
    throw new Error("The AI response was empty.");
  }

  return {
    model: result.model,
    data: JSON.parse(result.text),
  };
}

export async function callOpenAIText(options: {
  system: string;
  messages: ChatMessage[];
}) {
  const config = await ensureAIConfig();

  const safeMessages = options.messages.length
    ? options.messages
    : [{ role: "user" as const, content: "Give me a concise update on my finances." }];

  const result =
    config.provider === "gemini"
      ? await callGeminiGenerateContent(config, {
          systemInstruction: {
            role: "system",
            parts: [{ text: options.system }],
          },
          contents: safeMessages.map((message) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          })),
        })
      : await callOpenAIResponsesAPI(config, {
          input: [
            {
              role: "system",
              content: [{ type: "input_text", text: options.system }],
            },
            ...safeMessages.map((message) => ({
              role: message.role,
              content: [{ type: "input_text", text: message.content }],
            })),
          ],
        });

  return {
    model: result.model,
    text: result.text,
  };
}
