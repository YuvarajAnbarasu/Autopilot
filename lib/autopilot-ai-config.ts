import fs from "node:fs/promises";
import path from "node:path";

const configPath = path.join(process.cwd(), "data", "autopilot-ai-config.json");

export type AIProvider = "gemini" | "openai";

const defaultModels: Record<AIProvider, string> = {
  gemini: "gemini-2.5-flash",
  openai: "gpt-4.1-mini",
};

type StoredAIConfig = {
  provider?: AIProvider;
  apiKey?: string;
  model?: string;
};

export type PublicAIConfig = {
  configured: boolean;
  provider: AIProvider;
  model: string;
  source: "saved" | "env" | "none";
};

function normalizeProvider(value?: string | null): AIProvider | undefined {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === "gemini" || normalized === "openai") {
    return normalized;
  }
  return undefined;
}

function inferProviderFromKey(apiKey?: string | null): AIProvider | undefined {
  if (!apiKey) return undefined;
  const key = apiKey.trim();
  if (!key) return undefined;
  if (key.startsWith("AIza")) return "gemini";
  if (key.startsWith("sk-")) return "openai";
  return undefined;
}

function getDefaultModel(provider: AIProvider) {
  return defaultModels[provider];
}

async function readStoredConfig(): Promise<StoredAIConfig> {
  try {
    const raw = await fs.readFile(configPath, "utf8");
    return JSON.parse(raw) as StoredAIConfig;
  } catch {
    return {};
  }
}

async function writeStoredConfig(config: StoredAIConfig) {
  await fs.mkdir(path.dirname(configPath), { recursive: true });
  await fs.writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
}

export async function getAIConfig() {
  const stored = await readStoredConfig();
  const savedKey = stored.apiKey?.trim();
  const savedProvider = normalizeProvider(stored.provider) || inferProviderFromKey(savedKey);
  const envProvider =
    normalizeProvider(process.env.AI_PROVIDER) ||
    normalizeProvider(process.env.AI_API_PROVIDER) ||
    (process.env.GEMINI_API_KEY?.trim() ? "gemini" : undefined) ||
    (process.env.OPENAI_API_KEY?.trim() ? "openai" : undefined);

  const provider = savedProvider || envProvider || "gemini";
  const envKey =
    provider === "gemini"
      ? process.env.GEMINI_API_KEY?.trim()
      : process.env.OPENAI_API_KEY?.trim();
  const envModel =
    provider === "gemini"
      ? process.env.GEMINI_MODEL?.trim() || process.env.AI_MODEL?.trim()
      : process.env.OPENAI_MODEL?.trim() || process.env.AI_MODEL?.trim();
  const model = stored.model?.trim() || envModel || getDefaultModel(provider);
  const apiKey = savedKey || envKey || "";

  return {
    apiKey,
    provider,
    model,
    configured: Boolean(apiKey),
    source: savedKey ? "saved" : envKey ? "env" : "none",
  } as const;
}

export async function getPublicAIConfig(): Promise<PublicAIConfig> {
  const config = await getAIConfig();
  return {
    configured: config.configured,
    provider: config.provider,
    model: config.model,
    source: config.source,
  };
}

export async function saveAIConfig(input: { provider?: AIProvider; apiKey?: string; model?: string; clearKey?: boolean }) {
  const current = await readStoredConfig();
  const provider =
    normalizeProvider(input.provider) ||
    normalizeProvider(current.provider) ||
    inferProviderFromKey(input.apiKey) ||
    inferProviderFromKey(current.apiKey) ||
    "gemini";
  const next: StoredAIConfig = {
    ...current,
    provider,
    model: input.model?.trim() || current.model || getDefaultModel(provider),
  };

  if (input.clearKey) {
    delete next.apiKey;
  } else if (typeof input.apiKey === "string" && input.apiKey.trim()) {
    next.apiKey = input.apiKey.trim();
    next.provider = normalizeProvider(input.provider) || inferProviderFromKey(input.apiKey) || provider;
    next.model = input.model?.trim() || current.model || getDefaultModel(next.provider);
  }

  await writeStoredConfig(next);
  return getPublicAIConfig();
}
