export type TransactionCategory =
  | "housing"
  | "groceries"
  | "food"
  | "transportation"
  | "entertainment"
  | "utilities"
  | "subscriptions"
  | "shopping";

export type SignalCategory = "transportation" | "groceries" | "utilities" | "subscriptions";

export type Transaction = {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: TransactionCategory;
  recurring?: boolean;
  merchant?: string;
  note?: string;
  potentialFraud?: boolean;
};

export type BudgetCategory = {
  key: TransactionCategory;
  label: string;
  budgeted: number;
};

export type ExternalSignal = {
  id: string;
  title: string;
  category: SignalCategory;
  percentChange: number;
  detail: string;
};

export type SavingsGoal = {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
};

export type Subscription = {
  id: string;
  name: string;
  amount: number;
  renewalDate: string;
  status: "active" | "price_increase";
};

export type ChatSeed = {
  question: string;
  answer: string;
};

export const userProfile = {
  name: "Maya Patel",
  role: "Freelance designer + barista",
  city: "Columbus, OH",
  currentBalance: 2480,
  monthlyIncome: 3420,
  targetMonthlySavings: 500,
  financialHealthBase: 78,
  comfortFloor: 600,
};

export const budgetCategories: BudgetCategory[] = [
  { key: "housing", label: "Rent", budgeted: 980 },
  { key: "groceries", label: "Groceries", budgeted: 240 },
  { key: "food", label: "Dining", budgeted: 160 },
  { key: "transportation", label: "Transportation", budgeted: 120 },
  { key: "entertainment", label: "Entertainment", budgeted: 95 },
  { key: "utilities", label: "Utilities", budgeted: 135 },
  { key: "subscriptions", label: "Subscriptions", budgeted: 45 },
  { key: "shopping", label: "Shopping", budgeted: 90 },
];

export const transactions: Transaction[] = [
  { id: "txn_1", name: "Rent", merchant: "Landlord Portal", amount: 980, date: "2026-04-01", category: "housing", recurring: true },
  { id: "txn_2", name: "Shell", merchant: "Shell", amount: 46, date: "2026-04-02", category: "transportation" },
  { id: "txn_3", name: "Uber", merchant: "Uber", amount: 24, date: "2026-04-03", category: "transportation" },
  { id: "txn_4", name: "Kroger", merchant: "Kroger", amount: 82, date: "2026-04-03", category: "groceries" },
  { id: "txn_5", name: "Chipotle", merchant: "Chipotle", amount: 18, date: "2026-04-04", category: "food" },
  { id: "txn_6", name: "Netflix", merchant: "Netflix", amount: 16, date: "2026-04-04", category: "subscriptions", recurring: true },
  { id: "txn_7", name: "Spotify", merchant: "Spotify", amount: 11, date: "2026-04-05", category: "subscriptions", recurring: true },
  { id: "txn_8", name: "Electric Bill", merchant: "AEP Ohio", amount: 68, date: "2026-04-05", category: "utilities", recurring: true },
  { id: "txn_9", name: "Amazon", merchant: "Amazon", amount: 37, date: "2026-04-06", category: "shopping" },
  { id: "txn_10", name: "Trader Joe's", merchant: "Trader Joe's", amount: 64, date: "2026-04-06", category: "groceries" },
  { id: "txn_11", name: "AMC", merchant: "AMC", amount: 22, date: "2026-04-07", category: "entertainment" },
  { id: "txn_12", name: "Lyft", merchant: "Lyft", amount: 19, date: "2026-04-07", category: "transportation" },
  { id: "txn_13", name: "Panera", merchant: "Panera", amount: 15, date: "2026-04-07", category: "food" },
  { id: "txn_14", name: "Kroger", merchant: "Kroger", amount: 73, date: "2026-04-08", category: "groceries" },
  { id: "txn_15", name: "Apple One", merchant: "Apple", amount: 16, date: "2026-04-08", category: "subscriptions", recurring: true },
  { id: "txn_16", name: "Late-night online order", merchant: "QwikMart Online", amount: 214, date: "2026-04-08", category: "shopping", note: "Card-not-present purchase from a new merchant", potentialFraud: true }
];

export const externalSignals: ExternalSignal[] = [
  {
    id: "sig_gas",
    title: "Gas prices",
    category: "transportation",
    percentChange: 9,
    detail: "Regional fuel costs rose after refinery maintenance tightened supply.",
  },
  {
    id: "sig_grocery",
    title: "Groceries",
    category: "groceries",
    percentChange: 6,
    detail: "Produce and dairy inflation pushed average weekly grocery trips higher.",
  },
  {
    id: "sig_util",
    title: "Utilities",
    category: "utilities",
    percentChange: 4,
    detail: "Spring cooling demand and rate adjustments increased average power bills.",
  },
  {
    id: "sig_transit",
    title: "Transit fares",
    category: "transportation",
    percentChange: 3,
    detail: "Local bus and rail fares increased this week.",
  },
  {
    id: "sig_stream",
    title: "Streaming plans",
    category: "subscriptions",
    percentChange: 8,
    detail: "Two entertainment subscriptions announced higher monthly plan pricing.",
  }
];

export const subscriptions: Subscription[] = [
  { id: "sub_1", name: "Netflix", amount: 16, renewalDate: "2026-04-16", status: "price_increase" },
  { id: "sub_2", name: "Spotify", amount: 11, renewalDate: "2026-04-12", status: "active" },
  { id: "sub_3", name: "Apple One", amount: 16, renewalDate: "2026-04-20", status: "active" },
];

export const savingsGoals: SavingsGoal[] = [
  { id: "goal_1", name: "Emergency fund", target: 2000, current: 860, deadline: "2026-08-01" },
  { id: "goal_2", name: "Laptop upgrade", target: 1400, current: 520, deadline: "2026-09-15" },
  { id: "goal_3", name: "Rent buffer", target: 1000, current: 380, deadline: "2026-07-01" },
  { id: "goal_4", name: "Weekend trip", target: 600, current: 180, deadline: "2026-06-20" },
];

export const cashFlowSeries = [
  { day: "Apr 1", balance: 2620 },
  { day: "Apr 5", balance: 2448 },
  { day: "Apr 10", balance: 2360 },
  { day: "Apr 15", balance: 2232 },
  { day: "Apr 20", balance: 2124 },
  { day: "Apr 25", balance: 2010 },
  { day: "Apr 30", balance: 1898 },
];

export const chartPalette = ["#00d4aa", "#3b82f6", "#f59e0b", "#a78bfa", "#06b6d4", "#f472b6", "#f97316", "#84cc16"];

export const chatSeeds: ChatSeed[] = [
  {
    question: "Can I afford to eat out this weekend?",
    answer:
      "Yes, but keep it under $25. Your dining budget has room, but transportation inflation is already eating into your month-end cushion.",
  },
  {
    question: "Why did my transportation budget change?",
    answer:
      "Transportation was rebalanced because gas prices rose 9% and local transit fares rose 3%. That pushed your recommended transportation budget up so your forecast stays realistic.",
  },
  {
    question: "How can I still save $500 by August?",
    answer:
      "Trim entertainment, cap dining, and cut one streaming plan. That restores your savings pace without touching rent or utility essentials.",
  },
  {
    question: "What should I cut first?",
    answer:
      "Start with entertainment, dining, and one subscription. Those are your cleanest tradeoffs before touching essentials.",
  }
];
