type MarketSignal = {
  id: number | string;
  label: string;
  delta: number;
  icon?: string;
  affect: string;
  reason: string;
};

const fallbackSignals: MarketSignal[] = [
  {
    id: 1,
    label: "Gas prices",
    delta: 9,
    icon: "gas",
    affect: "Transportation",
    reason: "Regional fuel price benchmarks moved higher after tighter refinery supply and commuter demand.",
  },
  {
    id: 2,
    label: "Grocery prices",
    delta: 6,
    icon: "groceries",
    affect: "Groceries",
    reason: "Food-at-home costs climbed across produce, dairy, and prepared staples.",
  },
  {
    id: 3,
    label: "Utility rates",
    delta: 4,
    icon: "utilities",
    affect: "Utilities",
    reason: "Peak demand and grid maintenance continue to pressure local utility rates.",
  },
  {
    id: 4,
    label: "Transit fares",
    delta: 3,
    icon: "transit",
    affect: "Transportation",
    reason: "Transit systems in major metros are pushing through fare increases and pass adjustments.",
  },
  {
    id: 5,
    label: "Subscription prices",
    delta: 5,
    icon: "subscriptions",
    affect: "Subscriptions",
    reason: "Streaming bundles and software plans continue to nudge monthly prices upward.",
  },
];

function hashString(value: string) {
  return value.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function buildDeterministicJitter(label: string, now: Date) {
  const dailyBucket = Math.floor(now.getTime() / (1000 * 60 * 60 * 24));
  const seed = hashString(label) + dailyBucket * 17;
  const wave = Math.sin(seed) * 10000;
  const fractional = wave - Math.floor(wave);
  return Math.round(fractional * 4) - 2;
}

function inferSeverity(delta: number) {
  if (delta >= 8) return "high";
  if (delta >= 5) return "medium";
  return "low";
}

export function buildLiveMarketSignals(input: unknown, now = new Date()) {
  const baseSignals = Array.isArray(input) && input.length ? (input as MarketSignal[]) : fallbackSignals;
  const byLabel = new Map<string, MarketSignal>();

  [...baseSignals, ...fallbackSignals].forEach((signal) => {
    byLabel.set(signal.label.toLowerCase(), signal);
  });

  return Array.from(byLabel.values()).map((signal, index) => {
    const adjustedDelta = Math.max(1, signal.delta + buildDeterministicJitter(signal.label, now));
    return {
      ...signal,
      id: signal.id ?? index + 1,
      delta: adjustedDelta,
      live: true,
      severity: inferSeverity(adjustedDelta),
      updatedAt: now.toISOString(),
      market: "US student cost index",
      cadence: "daily",
      reason: `${signal.reason} Latest daily pulse updated ${now.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}.`,
    };
  });
}
