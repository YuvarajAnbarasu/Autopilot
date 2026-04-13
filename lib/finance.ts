import {
  budgetCategories,
  cashFlowSeries,
  externalSignals,
  savingsGoals,
  subscriptions,
  transactions,
  userProfile,
  type BudgetCategory,
  type ExternalSignal,
  type SavingsGoal,
  type Subscription,
  type Transaction,
} from "@/data/mock-finance";

export type RebalancedBudget = {
  key: string;
  label: string;
  oldBudget: number;
  newBudget: number;
  change: number;
  reason: string;
  tradeoff: string;
  signalSummary: string;
};

export type AlertItem = {
  id: string;
  tone: "warning" | "good" | "info" | "danger";
  title: string;
  body: string;
};

export type InsightItem = {
  id: string;
  title: string;
  body: string;
};

export type OverspendingPattern = {
  category: string;
  spent: number;
  budget: number;
  utilization: number;
  projectedOverspend: number;
  pattern: string;
};

export type AlternativeSuggestion = {
  category: Transaction["category"];
  current: string;
  alternative: string;
  estimatedSavings: number;
  rationale: string;
};

export type FraudAlert = {
  transactionId: string;
  merchant: string;
  amount: number;
  explanation: string;
  confidence: number;
};

export type GoalAdjustment = {
  goalId: string;
  goalName: string;
  originalMonthly: number;
  adjustedMonthly: number;
  status: "on_track" | "at_risk";
  explanation: string;
};

export type FinanceSource = {
  budgetCategories: BudgetCategory[];
  cashFlowSeries: { day: string; balance: number }[];
  externalSignals: ExternalSignal[];
  savingsGoals: SavingsGoal[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  profile: typeof userProfile;
};

const defaultFinanceSource: FinanceSource = {
  budgetCategories,
  cashFlowSeries,
  externalSignals,
  savingsGoals,
  subscriptions,
  transactions,
  profile: userProfile,
};

const categorySignalWeights: Record<string, number> = {
  transportation: 1,
  groceries: 1,
  utilities: 1,
  subscriptions: 1,
};

const discretionaryFallbacks = ["food", "entertainment", "shopping", "subscriptions"];

const alternativesByMerchant: Record<string, { alternative: string; estimatedSavings: number; rationale: string }> = {
  Uber: { alternative: "COTA bus pass", estimatedSavings: 18, rationale: "Transit fares rose, but bus passes are still materially cheaper than repeated rideshare trips." },
  Lyft: { alternative: "Carpool + transit combo", estimatedSavings: 12, rationale: "Combining transit with one shared ride cuts ad-hoc transport costs." },
  Chipotle: { alternative: "Home meal prep", estimatedSavings: 11, rationale: "Replacing two takeout meals with groceries lowers food burn quickly." },
  Panera: { alternative: "Campus cafe combo", estimatedSavings: 7, rationale: "A lower-ticket lunch option keeps dining flexible." },
  Netflix: { alternative: "Ad-supported plan", estimatedSavings: 7, rationale: "Downgrading one plan preserves entertainment while reducing recurring spend." },
  "Apple One": { alternative: "Single-service plan", estimatedSavings: 6, rationale: "Unbundling nonessential services reduces subscription creep." },
  Amazon: { alternative: "Delay 48 hours", estimatedSavings: 15, rationale: "Impulse shopping often drops after a short hold period." },
};

export function currency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function percent(value: number) {
  return `${value > 0 ? "+" : ""}${value}%`;
}

function monthProgress(date = new Date("2026-04-08")) {
  const day = date.getDate();
  const daysInMonth = 30;
  return { day, daysInMonth, ratio: day / daysInMonth };
}

function computeRunwayDays(currentBalance: number, comfortFloor: number, monthlySpend: number) {
  const dailySpend = monthlySpend / 30;
  const available = Math.max(0, currentBalance - comfortFloor);
  return dailySpend > 0 ? Math.floor(available / dailySpend) : 30;
}

export function buildFinanceSnapshot(signalBoost = 0, source: FinanceSource = defaultFinanceSource) {
  const progress = monthProgress();
  const boostedSignals = source.externalSignals.map((signal) =>
    signal.category === "transportation"
      ? { ...signal, percentChange: signal.percentChange + signalBoost }
      : signal,
  );

  const spentByCategory = source.transactions.reduce<Record<string, number>>((acc, txn) => {
    acc[txn.category] = (acc[txn.category] ?? 0) + txn.amount;
    return acc;
  }, {});

  const rebalancedBudgets: RebalancedBudget[] = source.budgetCategories.map((category) => {
    const relatedSignals = boostedSignals.filter((signal) => signal.category === category.key);
    const totalSignalImpact = relatedSignals.reduce((sum, signal) => sum + signal.percentChange, 0);
    const adjustmentFactor = 1 + (totalSignalImpact / 100) * (categorySignalWeights[category.key] ?? 0);
    const newBudget = Math.round(category.budgeted * adjustmentFactor);
    const change = newBudget - category.budgeted;
    const tradeoffTarget = discretionaryFallbacks.find((item) => item !== category.key) ?? "food";
    const tradeoffCategory = source.budgetCategories.find((item) => item.key === tradeoffTarget)?.label ?? "Dining";

    return {
      key: category.key,
      label: category.label,
      oldBudget: category.budgeted,
      newBudget,
      change,
      reason:
        relatedSignals.length > 0
          ? relatedSignals.map((signal) => `${signal.title} ${percent(signal.percentChange)}`).join(" and ")
          : "No external changes detected.",
      tradeoff:
        change > 0
          ? `To stay on track, reduce ${tradeoffCategory.toLowerCase()} by ${currency(change)}.`
          : `No tradeoff needed. ${category.label} remains stable.`,
      signalSummary:
        relatedSignals.length > 0
          ? relatedSignals.map((signal) => `${signal.title} changed ${percent(signal.percentChange)}`).join(" ")
          : "No market signals linked to this category.",
    };
  });

  const totalSpent = source.transactions.reduce((sum, txn) => sum + txn.amount, 0);
  const totalBudget = source.budgetCategories.reduce((sum, category) => sum + category.budgeted, 0);
  const adjustedBudget = rebalancedBudgets.reduce((sum, category) => sum + category.newBudget, 0);
  const projectedEndBalance = source.profile.currentBalance + (source.profile.monthlyIncome - adjustedBudget - totalSpent);
  const savingsGap = source.profile.targetMonthlySavings - Math.max(projectedEndBalance - source.profile.comfortFloor, 0);
  const totalGoalSaved = source.savingsGoals.reduce((sum, goal) => sum + goal.current, 0);
  const totalGoalTarget = source.savingsGoals.reduce((sum, goal) => sum + goal.target, 0);
  const savingsProgress = totalGoalTarget > 0 ? Math.round((totalGoalSaved / totalGoalTarget) * 100) : 0;

  const healthPenalty = Math.max(0, Math.round((adjustedBudget - totalBudget) / 18));
  const financialHealthScore = Math.max(42, source.profile.financialHealthBase - healthPenalty - (savingsGap > 0 ? 4 : 0));
  const runwayDays = computeRunwayDays(source.profile.currentBalance, source.profile.comfortFloor, adjustedBudget);
  const runwayDate = new Date("2026-04-08");
  runwayDate.setDate(runwayDate.getDate() + runwayDays);

  const overspendingPatterns: OverspendingPattern[] = rebalancedBudgets
    .map((budget) => {
      const spent = spentByCategory[budget.key] ?? 0;
      const utilization = budget.newBudget > 0 ? spent / budget.newBudget : 0;
      const projected = progress.ratio > 0 ? Math.round((spent / progress.ratio) - budget.newBudget) : 0;
      return {
        category: budget.label,
        spent,
        budget: budget.newBudget,
        utilization,
        projectedOverspend: Math.max(0, projected),
        pattern:
          utilization > 0.72
            ? `${budget.label} is burning faster than the month is progressing.`
            : `${budget.label} is tracking within a healthy range.`,
      };
    })
    .filter((item) => item.utilization > 0.55)
    .sort((a, b) => b.utilization - a.utilization);

  const fraudAlerts: FraudAlert[] = source.transactions
    .filter((txn) => txn.potentialFraud || txn.amount > 180)
    .map((txn) => ({
      transactionId: txn.id,
      merchant: txn.merchant ?? txn.name,
      amount: txn.amount,
      confidence: txn.potentialFraud ? 0.93 : 0.72,
      explanation: txn.potentialFraud
        ? `This looks unusual because ${txn.note?.toLowerCase() ?? "it came from a new merchant with a high single charge"}.`
        : `This transaction is materially larger than your normal ${txn.category} purchases this month.`,
    }));

  const alternativeSuggestions = source.transactions
    .slice()
    .reverse()
    .map((txn) => {
      const suggestion = alternativesByMerchant[txn.name] ?? alternativesByMerchant[txn.merchant ?? ""];
      if (!suggestion) return null;
      return {
        category: txn.category,
        current: txn.name,
        alternative: suggestion.alternative,
        estimatedSavings: suggestion.estimatedSavings,
        rationale: suggestion.rationale,
      };
    })
    .filter((item): item is AlternativeSuggestion => Boolean(item))
    .slice(0, 4);

  const goalsWithForecast = source.savingsGoals.map((goal) => {
    const monthsRemaining = Math.max(
      1,
      (new Date(goal.deadline).getTime() - new Date("2026-04-08").getTime()) / (1000 * 60 * 60 * 24 * 30),
    );
    const amountNeededMonthly = Math.max(0, Math.round((goal.target - goal.current) / monthsRemaining));
    const onTrack = amountNeededMonthly <= source.profile.targetMonthlySavings / 2;
    return {
      ...goal,
      amountNeededMonthly,
      percentComplete: Math.round((goal.current / goal.target) * 100),
      estimatedCompletion: onTrack ? goal.deadline : "2026-09-30",
      recommendation: onTrack
        ? "On pace. Keep your weekly transfers consistent."
        : `You are behind pace. Redirect ${currency(35)} from entertainment and shopping to catch up.`,
    };
  });

  const goalAdjustments: GoalAdjustment[] = goalsWithForecast.map((goal) => {
    const inflationDrag = Math.max(0, adjustedBudget - totalBudget);
    const extraMonthly = Math.round(inflationDrag / Math.max(1, source.savingsGoals.length));
    const adjustedMonthly = Math.max(0, goal.amountNeededMonthly + extraMonthly);
    const atRisk = savingsGap > 0 && adjustedMonthly > source.profile.targetMonthlySavings / 2;

    return {
      goalId: goal.id,
      goalName: goal.name,
      originalMonthly: goal.amountNeededMonthly,
      adjustedMonthly,
      status: atRisk ? "at_risk" : "on_track",
      explanation: atRisk
        ? `Rising essentials mean this goal now needs about ${currency(adjustedMonthly)} per month to stay on schedule.`
        : `This goal still fits inside your current savings pace even after inflation adjustments.`,
    };
  });

  const alerts: AlertItem[] = [
    {
      id: "alert_1",
      tone: overspendingPatterns.length > 0 ? "warning" : "good",
      title: overspendingPatterns.length > 0 ? "Overspending pattern detected" : "Spending rhythm looks healthy",
      body: overspendingPatterns.length > 0
        ? `${overspendingPatterns[0]?.category} is on pace to exceed budget by about ${currency(overspendingPatterns[0]?.projectedOverspend ?? 0)}.`
        : "No category is currently spending faster than the month is progressing.",
    },
    {
      id: "alert_2",
      tone: runwayDays < 20 ? "danger" : "info",
      title: runwayDays < 20 ? "Cash-out risk forecast" : "Cash runway is stable",
      body: runwayDays < 20
        ? `At your current burn rate, you may hit your comfort floor around ${runwayDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`
        : `Your current balance covers about ${runwayDays} days before hitting your comfort floor.`,
    },
    {
      id: "alert_3",
      tone: fraudAlerts.length > 0 ? "danger" : "good",
      title: fraudAlerts.length > 0 ? "Potential fraud flagged" : "No fraud signal detected",
      body: fraudAlerts.length > 0
        ? `${fraudAlerts[0]?.merchant} triggered a suspicious-spend review with ${(fraudAlerts[0]?.confidence ?? 0) * 100}% confidence.`
        : "Recent transactions look consistent with your normal patterns.",
    },
    {
      id: "alert_4",
      tone: "info",
      title: "Cheaper alternatives available",
      body: alternativeSuggestions.length > 0
        ? `Swapping just two recent purchases could save about ${currency(alternativeSuggestions.slice(0, 2).reduce((sum, item) => sum + item.estimatedSavings, 0))} this month.`
        : "No strong alternative recommendations right now.",
    },
  ];

  const insights: InsightItem[] = [
    {
      id: "insight_1",
      title: "The AI agent sees dining and shopping drift",
      body: overspendingPatterns.length > 0
        ? `${overspendingPatterns[0]?.category} is spending faster than the month is progressing, which usually becomes an end-of-month budget miss.`
        : "Your largest flexible categories are currently under control.",
    },
    {
      id: "insight_2",
      title: "Runway prediction updates in real time",
      body: `At this pace you have about ${runwayDays} days before falling to your ${currency(source.profile.comfortFloor)} comfort floor.`,
    },
    {
      id: "insight_3",
      title: "Savings goals are being auto-rebalanced",
      body: goalAdjustments[0]?.explanation ?? "Goal pacing is stable right now.",
    },
    {
      id: "insight_4",
      title: "Cheaper alternatives could restore margin",
      body: alternativeSuggestions[0]
        ? `Replacing ${alternativeSuggestions[0].current} with ${alternativeSuggestions[0].alternative} saves about ${currency(alternativeSuggestions[0].estimatedSavings)}.`
        : "You do not need substitution recommendations at the moment.",
    },
  ];

  const spendingChart = source.budgetCategories
    .filter((category) => (spentByCategory[category.key] ?? 0) > 0)
    .map((category) => ({
      name: category.label,
      spent: spentByCategory[category.key] ?? 0,
      budget: category.budgeted,
    }));

  const cashFlow = source.cashFlowSeries.map((point) => ({
    ...point,
    adjustedBalance: point.balance - Math.round((adjustedBudget - totalBudget) * 0.6),
  }));

  return {
    profile: source.profile,
    spentByCategory,
    rebalancedBudgets,
    adjustedBudget,
    totalBudget,
    totalSpent,
    projectedEndBalance,
    savingsGap,
    savingsProgress,
    financialHealthScore,
    alerts,
    insights,
    spendingChart,
    goalsWithForecast,
    goalAdjustments,
    overspendingPatterns,
    alternativeSuggestions,
    fraudAlerts,
    cashFlow,
    boostedSignals,
    source,
    runwayDays,
    runwayDate: runwayDate.toISOString(),
  };
}

export function answerCopilotQuestion(question: string, signalBoost = 0, source: FinanceSource = defaultFinanceSource) {
  const snapshot = buildFinanceSnapshot(signalBoost, source);
  const normalized = question.toLowerCase();

  if (normalized.includes("fraud") || normalized.includes("suspicious")) {
    const fraud = snapshot.fraudAlerts[0];
    return fraud
      ? `${fraud.merchant} looks suspicious. ${fraud.explanation} I would recommend freezing that charge for review.`
      : "I do not currently see a suspicious transaction pattern in your recent activity.";
  }

  if (normalized.includes("run out") || normalized.includes("money") || normalized.includes("runway")) {
    return `At your current pace, you have about ${snapshot.runwayDays} days before reaching your ${currency(snapshot.profile.comfortFloor)} comfort floor. Tightening dining and shopping would extend that runway.`;
  }

  if (normalized.includes("transportation") || normalized.includes("budget change")) {
    const transport = snapshot.rebalancedBudgets.find((item) => item.key === "transportation");
    return `Your transportation budget changed from ${currency(transport?.oldBudget ?? 0)} to ${currency(transport?.newBudget ?? 0)} because gas prices and transit fares increased. ${transport?.tradeoff}`;
  }

  if (normalized.includes("save") || normalized.includes("august") || normalized.includes("goal")) {
    const goal = snapshot.goalAdjustments[0];
    return `${goal.goalName} now needs roughly ${currency(goal.adjustedMonthly)} per month to stay on schedule. Cutting subscriptions and impulse shopping is the cleanest way to preserve that.`;
  }

  if (normalized.includes("eat out") || normalized.includes("weekend")) {
    const diningSpent = snapshot.spentByCategory.food ?? 0;
    const diningBudget = snapshot.rebalancedBudgets.find((item) => item.key === "food")?.newBudget ?? 0;
    const remaining = diningBudget - diningSpent;
    return `Yes, if you keep the weekend total below ${currency(Math.max(20, remaining - 25))}. That leaves enough room to absorb this week's transportation increase without hurting your savings goal.`;
  }

  if (normalized.includes("cut first") || normalized.includes("reduce") || normalized.includes("cheaper")) {
    const alt = snapshot.alternativeSuggestions[0];
    return alt
      ? `Start with ${alt.current}. Swapping it for ${alt.alternative} could save about ${currency(alt.estimatedSavings)}. Then reduce entertainment and one streaming plan.`
      : `Cut entertainment first, then one streaming subscription, then impulse shopping. Those are your least painful levers.`;
  }

  return `Your biggest risks right now are overspending drift, a shorter cash runway, and one suspicious transaction. Focus on dining, shopping, and subscriptions to protect your savings goal.`;
}
