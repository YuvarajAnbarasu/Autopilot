"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CircleDollarSign,
  Flame,
  Goal,
  LayoutDashboard,
  MoonStar,
  PiggyBank,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chartPalette, chatSeeds } from "@/data/mock-finance";
import { buildFinanceSnapshot, currency, percent, type RebalancedBudget } from "@/lib/finance";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Rebalancing", icon: Sparkles },
  { label: "Goals", icon: Goal },
  { label: "Alerts", icon: AlertTriangle },
];

export function DashboardShell() {
  const [signalBoost, setSignalBoost] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [modalBudget, setModalBudget] = useState<RebalancedBudget | null>(null);
  const [question, setQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "initial",
      role: "assistant",
      text: "I'm watching your budget, subscriptions, and local cost changes. Ask me how to stay on track and I'll explain the tradeoffs clearly.",
    },
  ]);

  const snapshot = useMemo(() => buildFinanceSnapshot(signalBoost), [signalBoost]);

  const summaryCards = [
    {
      label: "Current balance",
      value: currency(snapshot.profile.currentBalance),
      accent: "from-sky/20 to-white",
      icon: Wallet,
      footnote: "Available across checking + savings",
    },
    {
      label: "Monthly income",
      value: currency(snapshot.profile.monthlyIncome),
      accent: "from-mint/20 to-white",
      icon: CircleDollarSign,
      footnote: "Mix of salary, freelance, and shifts",
    },
    {
      label: "Monthly expenses",
      value: currency(snapshot.adjustedBudget),
      accent: "from-gold/25 to-white",
      icon: TrendingUp,
      footnote: `${currency(snapshot.adjustedBudget - snapshot.totalBudget)} above your original budget`,
    },
    {
      label: "Projected end balance",
      value: currency(snapshot.projectedEndBalance),
      accent: "from-coral/20 to-white",
      icon: PiggyBank,
      footnote: `Savings target progress ${snapshot.savingsProgress}%`,
    },
  ];

  async function submitQuestion(nextQuestion: string) {
    if (!nextQuestion.trim()) {
      return;
    }

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      text: nextQuestion,
    };

    setChatMessages((current) => [...current, userMessage]);
    setQuestion("");

    try {
      const response = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: nextQuestion, signalBoost }),
      });
      const payload = (await response.json()) as { answer?: string };
      setChatMessages((current) => [
        ...current,
        {
          id: `assistant_${Date.now()}`,
          role: "assistant",
          text: payload.answer ?? "I hit a snag, but your safest move is to protect dining and entertainment first.",
        },
      ]);
    } catch {
      setChatMessages((current) => [
        ...current,
        {
          id: `assistant_fallback_${Date.now()}`,
          role: "assistant",
          text: "I couldn't refresh the copilot response, but your budget pressure is still coming from transportation and groceries, not rent or utilities.",
        },
      ]);
    }
  }

  return (
    <main
      className={isDarkMode ? "bg-[#06101d] text-white" : "text-ink"}
      style={
        isDarkMode
          ? {
              background:
                "radial-gradient(circle at top left, rgba(64, 145, 255, 0.18), transparent 28%), radial-gradient(circle at right, rgba(54, 207, 163, 0.14), transparent 26%), linear-gradient(180deg, #06101d 0%, #0f1d33 100%)",
            }
          : undefined
      }
    >
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 lg:px-6">
        <aside
          className={`hidden w-[260px] shrink-0 flex-col justify-between rounded-[32px] border px-5 py-6 shadow-panel lg:flex ${
            isDarkMode ? "border-white/10 bg-white/5" : "border-white/60 bg-white/80 backdrop-blur"
          }`}
        >
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="badge bg-teal/10 text-teal">Adaptive AI Financial Autopilot</div>
              <div>
                <h1 className="text-2xl font-semibold leading-tight">Budgeting that reacts before you fall behind.</h1>
                <p className={`mt-2 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
                  Built for students, gig workers, and early-career professionals living with real-world price swings.
                </p>
              </div>
            </div>
            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                      item.label === "Dashboard"
                        ? "bg-teal text-white shadow-lg shadow-teal/25"
                        : isDarkMode
                          ? "bg-white/5 text-slate-200 hover:bg-white/10"
                          : "bg-slate-100/80 text-slate-700 hover:bg-slate-200/80"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div
              className={`rounded-[28px] border p-4 ${
                isDarkMode ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50/80"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-coral/15 p-3 text-coral">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Live inflation simulator</p>
                  <p className={`text-xs ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
                    Stress-test your month before costs actually hit.
                  </p>
                </div>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  <span>Extra gas pressure</span>
                  <span>{signalBoost}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={signalBoost}
                  onChange={(event) => setSignalBoost(Number(event.target.value))}
                  className="w-full accent-teal"
                />
              </div>
              <button
                onClick={() => setSignalBoost((value) => (value >= 10 ? 0 : value + 2))}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Simulate economic changes
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className={`rounded-[28px] p-4 ${isDarkMode ? "bg-white/5" : "bg-slate-100/80"}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Presentation mode</p>
                <p className={`text-xs ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
                  Switch tone for a late-night hackathon demo.
                </p>
              </div>
              <button
                onClick={() => setIsDarkMode((value) => !value)}
                className={`rounded-2xl p-3 ${isDarkMode ? "bg-white/10 text-white" : "bg-white text-slate-700"}`}
              >
                <MoonStar className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        <section className="flex-1 space-y-6 pb-10">
          <header className={`panel overflow-hidden px-6 py-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="badge bg-teal/10 text-teal">Proactive AI budgeting copilot</span>
                  <span className={`badge ${isDarkMode ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"}`}>
                    {snapshot.profile.city}
                  </span>
                </div>
                <div>
                  <h2 className="max-w-3xl text-3xl font-semibold leading-tight md:text-4xl">
                    Adaptive budgeting for irregular income, inflation shocks, and smarter tradeoffs.
                  </h2>
                  <p className={`mt-3 max-w-2xl text-sm leading-6 ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
                    Track spending, absorb real-world price changes, and show exactly why each budget recommendation moved.
                    This prototype is preloaded and pitch-ready.
                  </p>
                </div>
              </div>
              <div
                className={`grid gap-4 rounded-[30px] border p-5 ${
                  isDarkMode ? "border-white/10 bg-[#0f213a]" : "border-slate-200 bg-gradient-to-br from-[#081226] to-[#12315f] text-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-white/65">Financial health score</p>
                    <p className="mt-2 text-5xl font-semibold">{snapshot.financialHealthScore}</p>
                  </div>
                  <div className="rounded-3xl bg-white/10 p-4">
                    <Sparkles className="h-8 w-8" />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-white/80">
                    <span>Savings goal progress</span>
                    <span>{snapshot.savingsProgress}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-mint via-sky to-gold" style={{ width: `${snapshot.savingsProgress}%` }} />
                  </div>
                  <p className="text-sm text-white/75">
                    End-of-month forecast: <span className="font-semibold text-white">{currency(snapshot.projectedEndBalance)}</span>.
                    Keep flexible spending tight to protect your {currency(snapshot.profile.targetMonthlySavings)} savings target.
                  </p>
                </div>
              </div>
            </div>
          </header>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className={`metric-card bg-gradient-to-br ${card.accent} ${isDarkMode ? "border-white/10 bg-none bg-white/5" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>{card.label}</p>
                      <p className="mt-3 text-3xl font-semibold">{card.value}</p>
                    </div>
                    <div className={`rounded-2xl p-3 ${isDarkMode ? "bg-white/10" : "bg-white/90"}`}>
                      <Icon className="h-5 w-5 text-teal" />
                    </div>
                  </div>
                  <p className={`mt-4 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>{card.footnote}</p>
                </div>
              );
            })}
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
            <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-teal">Dashboard</p>
                  <h3 className="text-2xl font-semibold">Spending overview</h3>
                </div>
                <div className={`badge ${isDarkMode ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"}`}>
                  Updated with live cost signals
                </div>
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <div
                  className={`rounded-[28px] border p-4 ${
                    isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Spending by category</p>
                      <p className={`text-xs ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>Original budgets vs actual spend</p>
                    </div>
                  </div>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={snapshot.spendingChart} dataKey="spent" nameKey="name" innerRadius={72} outerRadius={104} paddingAngle={3}>
                          {snapshot.spendingChart.map((entry, index) => (
                            <Cell key={entry.name} fill={chartPalette[index % chartPalette.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => currency(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {snapshot.spendingChart.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2 text-sm text-slate-600">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: chartPalette[index % chartPalette.length] }} />
                        <span className="font-medium text-slate-700">{item.name}</span>
                        <span className="ml-auto">{currency(item.spent)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div
                  className={`rounded-[28px] border p-4 ${
                    isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                  }`}
                >
                  <div className="mb-4">
                    <p className="text-sm font-semibold">Projected cash flow</p>
                    <p className={`text-xs ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>Forecast shifts as market signals change</p>
                  </div>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={snapshot.cashFlow}>
                        <defs>
                          <linearGradient id="cashGradient" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#0b8b8c" stopOpacity={0.32} />
                            <stop offset="100%" stopColor="#0b8b8c" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(148, 163, 184, 0.22)"}
                        />
                        <XAxis
                          dataKey="day"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: isDarkMode ? "#cbd5e1" : "#64748b", fontSize: 12 }}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `$${value}`}
                          tick={{ fill: isDarkMode ? "#cbd5e1" : "#64748b", fontSize: 12 }}
                        />
                        <Tooltip formatter={(value: number) => currency(value)} />
                        <Area type="monotone" dataKey="adjustedBalance" stroke="#0b8b8c" strokeWidth={3} fill="url(#cashGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className={`mt-3 rounded-2xl p-4 text-sm ${isDarkMode ? "bg-white/5 text-slate-300" : "bg-white text-slate-600"}`}>
                    Your forecast has shifted by <span className="font-semibold text-coral">{currency(snapshot.adjustedBudget - snapshot.totalBudget)}</span>{" "}
                    because essentials are becoming more expensive this month.
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-teal">External signals</p>
                    <h3 className="text-xl font-semibold">Market watch</h3>
                  </div>
                  <div className="badge bg-coral/10 text-coral">{snapshot.boostedSignals.length} active</div>
                </div>
                <div className="space-y-3">
                  {snapshot.boostedSignals.map((signal) => (
                    <div
                      key={signal.id}
                      className={`rounded-2xl border p-4 ${
                        isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{signal.title}</p>
                          <p className={`mt-1 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>{signal.detail}</p>
                        </div>
                        <span className="badge bg-coral/10 text-coral">{percent(signal.percentChange)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-teal">AI insights</p>
                    <h3 className="text-xl font-semibold">Copilot highlights</h3>
                  </div>
                  <Bot className="h-5 w-5 text-teal" />
                </div>
                <div className="space-y-3">
                  {snapshot.insights.map((insight) => (
                    <div
                      key={insight.id}
                      className={`rounded-2xl border p-4 ${
                        isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                      }`}
                    >
                      <p className="font-semibold">{insight.title}</p>
                      <p className={`mt-2 text-sm leading-6 ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>{insight.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
            <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-teal">Signature feature</p>
                  <h3 className="text-2xl font-semibold">Dynamic budget rebalancing</h3>
                </div>
                <div className={`badge ${isDarkMode ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"}`}>
                  Explainable recommendations
                </div>
              </div>
              <div className="space-y-4">
                {snapshot.rebalancedBudgets
                  .filter((item) => item.change !== 0)
                  .map((budget) => (
                    <div
                      key={budget.key}
                      className={`rounded-[28px] border p-5 ${
                        isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <h4 className="text-lg font-semibold">{budget.label}</h4>
                            <span className="badge bg-coral/10 text-coral">+{currency(budget.change)}</span>
                          </div>
                          <p className={`mt-2 max-w-2xl text-sm ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
                            {budget.reason}. {budget.tradeoff}
                          </p>
                        </div>
                        <button
                          onClick={() => setModalBudget(budget)}
                          className="rounded-2xl border border-teal/20 bg-teal/10 px-4 py-2 text-sm font-semibold text-teal transition hover:bg-teal hover:text-white"
                        >
                          Why did this change?
                        </button>
                      </div>
                      <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        <StatTile label="Old budget" value={currency(budget.oldBudget)} dark={isDarkMode} />
                        <StatTile label="New budget" value={currency(budget.newBudget)} dark={isDarkMode} />
                        <StatTile label="Recommendation" value={budget.tradeoff.replace("To stay on track, reduce ", "")} dark={isDarkMode} />
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-teal">AI Copilot</p>
                  <h3 className="text-2xl font-semibold">Ask about your money</h3>
                </div>
                <div className="rounded-2xl bg-teal/10 p-3 text-teal">
                  <Bot className="h-5 w-5" />
                </div>
              </div>
              <div
                className={`grid-bg rounded-[28px] border p-4 ${
                  isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                }`}
              >
                <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">
                  {chatMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`max-w-[92%] rounded-3xl px-4 py-3 text-sm leading-6 ${
                        message.role === "assistant"
                          ? isDarkMode
                            ? "bg-white/10 text-slate-100"
                            : "bg-white text-slate-700"
                          : "ml-auto bg-teal text-white"
                      }`}
                    >
                      {message.text}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {chatSeeds.map((seed) => (
                    <button
                      key={seed.question}
                      onClick={() => void submitQuestion(seed.question)}
                      className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                        isDarkMode ? "bg-white/10 text-slate-200 hover:bg-white/15" : "bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {seed.question}
                    </button>
                  ))}
                </div>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void submitQuestion(question);
                  }}
                  className="mt-4 flex gap-3"
                >
                  <input
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="Ask: Can I afford to eat out this weekend?"
                    className={`flex-1 rounded-2xl border px-4 py-3 text-sm outline-none transition ${
                      isDarkMode
                        ? "border-white/10 bg-white/5 text-white placeholder:text-slate-400 focus:border-teal"
                        : "border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-teal"
                    }`}
                  />
                  <button className="rounded-2xl bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#097577]">
                    Ask AI
                  </button>
                </form>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-teal">Goals</p>
                  <h3 className="text-2xl font-semibold">Savings goal tracker</h3>
                </div>
                <Goal className="h-5 w-5 text-teal" />
              </div>
              <div className="space-y-4">
                {snapshot.goalsWithForecast.map((goal) => (
                  <div
                    key={goal.id}
                    className={`rounded-[28px] border p-5 ${
                      isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold">{goal.name}</p>
                        <p className={`mt-1 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
                          {currency(goal.current)} of {currency(goal.target)} saved
                        </p>
                      </div>
                      <span className={`badge ${goal.percentComplete >= 45 ? "bg-mint/20 text-teal" : "bg-gold/20 text-amber-700"}`}>
                        {goal.percentComplete}% funded
                      </span>
                    </div>
                    <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200/70">
                      <div className="h-full rounded-full bg-gradient-to-r from-teal via-sky to-mint" style={{ width: `${goal.percentComplete}%` }} />
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <StatTile label="Needed monthly" value={currency(goal.amountNeededMonthly)} dark={isDarkMode} />
                      <StatTile label="Est. completion" value={goal.estimatedCompletion} dark={isDarkMode} />
                      <StatTile label="AI recommendation" value={goal.recommendation} dark={isDarkMode} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-teal">Alerts</p>
                    <h3 className="text-2xl font-semibold">Anomalies and risks</h3>
                  </div>
                  <AlertTriangle className="h-5 w-5 text-coral" />
                </div>
                <div className="space-y-3">
                  {snapshot.alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`rounded-[26px] border p-4 ${
                        isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-1 rounded-2xl p-2 ${toneStyles(alert.tone)}`}>
                          <AlertTriangle className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold">{alert.title}</p>
                          <p className={`mt-1 text-sm leading-6 ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>{alert.body}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`panel p-6 ${isDarkMode ? "border-white/10 bg-white/5" : ""}`}>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-teal">Budgets</p>
                    <h3 className="text-xl font-semibold">Category tracker</h3>
                  </div>
                  <span className={`badge ${isDarkMode ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"}`}>
                    Adaptive limits
                  </span>
                </div>
                <div className="space-y-3">
                  {snapshot.rebalancedBudgets.map((budget) => {
                    const spent = snapshot.spentByCategory[budget.key] ?? 0;
                    const progress = Math.min(100, Math.round((spent / budget.newBudget) * 100));
                    return (
                      <div
                        key={budget.key}
                        className={`rounded-2xl border p-4 ${
                          isDarkMode ? "border-white/10 bg-[#0b1629]" : "border-slate-200 bg-slate-50/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{budget.label}</p>
                            <p className={`text-sm ${isDarkMode ? "text-slate-300" : "text-slate-500"}`}>
                              {currency(spent)} spent of {currency(budget.newBudget)} recommended
                            </p>
                          </div>
                          <span className={`badge ${progress > 80 ? "bg-coral/10 text-coral" : "bg-mint/20 text-teal"}`}>
                            {progress}% used
                          </span>
                        </div>
                        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200/70">
                          <div className={`h-full rounded-full ${progress > 80 ? "bg-coral" : "bg-teal"}`} style={{ width: `${Math.max(progress, 6)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </section>
      </div>

      {modalBudget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
          <div className={`panel relative w-full max-w-2xl p-6 ${isDarkMode ? "border-white/10 bg-[#081226] text-white" : ""}`}>
            <button
              onClick={() => setModalBudget(null)}
              className={`absolute right-5 top-5 rounded-2xl p-2 ${isDarkMode ? "bg-white/10" : "bg-slate-100"}`}
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-2xl bg-teal/10 p-3 text-teal">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-teal">Transparency</p>
                <h3 className="text-2xl font-semibold">Why did my budget change?</h3>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <ModalStat label="External factor" value={modalBudget.reason} dark={isDarkMode} />
              <ModalStat label="Affected category" value={modalBudget.label} dark={isDarkMode} />
              <ModalStat label="Old budget" value={currency(modalBudget.oldBudget)} dark={isDarkMode} />
              <ModalStat label="New recommendation" value={currency(modalBudget.newBudget)} dark={isDarkMode} />
            </div>
            <div
              className={`mt-4 rounded-[24px] border p-5 ${
                isDarkMode ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50/80"
              }`}
            >
              <p className="text-sm font-semibold text-teal">What changed</p>
              <p className={`mt-2 text-sm leading-6 ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>{modalBudget.signalSummary}</p>
              <p className={`mt-4 text-sm leading-6 ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                AI recommendation: <span className="font-semibold">{modalBudget.tradeoff}</span>
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function StatTile({ label, value, dark }: { label: string; value: string; dark: boolean }) {
  return (
    <div className={`rounded-[22px] p-4 ${dark ? "bg-white/5" : "bg-white"}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6">{value}</p>
    </div>
  );
}

function ModalStat({ label, value, dark }: { label: string; value: string; dark: boolean }) {
  return (
    <div className={`rounded-[24px] border p-4 ${dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50/80"}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6">{value}</p>
    </div>
  );
}

function toneStyles(tone: "warning" | "good" | "info" | "danger") {
  if (tone === "warning") {
    return "bg-coral/10 text-coral";
  }

  if (tone === "good") {
    return "bg-mint/20 text-teal";
  }

  if (tone === "danger") {
    return "bg-red-500/15 text-red-200";
  }

  return "bg-sky/15 text-sky-700";
}


