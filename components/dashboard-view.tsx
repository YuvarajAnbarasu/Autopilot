"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CircleDollarSign,
  PiggyBank,
  Plus,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartPalette, chatSeeds, type TransactionCategory } from "@/data/mock-finance";
import { useFinance } from "@/components/finance-provider";
import { currency, percent, type RebalancedBudget } from "@/lib/finance";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

const transactionCategories: TransactionCategory[] = ["food", "groceries", "transportation", "entertainment", "utilities", "subscriptions", "shopping", "housing"];

export function DashboardView() {
  const { darkMode, signalBoost, addTransaction, snapshot } = useFinance();
  const [modalBudget, setModalBudget] = useState<RebalancedBudget | null>(null);
  const [question, setQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: "initial", role: "assistant", text: "I am acting as your finance agent. I track overspending drift, predict cash-out risk, rebalance goals, suggest cheaper alternatives, and flag suspicious charges." },
  ]);
  const [form, setForm] = useState({ name: "", amount: "", category: "food" as TransactionCategory, date: "2026-04-08" });

  const summaryCards = useMemo(
    () => [
      { label: "Current balance", value: currency(snapshot.profile.currentBalance), icon: Wallet, footnote: `${snapshot.runwayDays} days until comfort floor` },
      { label: "Monthly income", value: currency(snapshot.profile.monthlyIncome), icon: CircleDollarSign, footnote: "AI uses this to pace budgets and savings" },
      { label: "Projected end balance", value: currency(snapshot.projectedEndBalance), icon: PiggyBank, footnote: `Comfort floor: ${currency(snapshot.profile.comfortFloor)}` },
      { label: "Financial health score", value: String(snapshot.financialHealthScore), icon: TrendingUp, footnote: `${snapshot.fraudAlerts.length} fraud alert${snapshot.fraudAlerts.length === 1 ? "" : "s"} active` },
    ],
    [snapshot],
  );

  async function submitQuestion(nextQuestion: string) {
    if (!nextQuestion.trim()) return;
    setChatMessages((current) => [...current, { id: `user_${Date.now()}`, role: "user", text: nextQuestion }]);
    setQuestion("");
    try {
      const response = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: nextQuestion, signalBoost }),
      });
      const payload = (await response.json()) as { answer?: string };
      setChatMessages((current) => [...current, { id: `assistant_${Date.now()}`, role: "assistant", text: payload.answer ?? "I would start by protecting cash runway and cutting flexible spending." }]);
    } catch {
      setChatMessages((current) => [...current, { id: `assistant_fallback_${Date.now()}`, role: "assistant", text: "The highest-impact moves are still the same: reduce discretionary spend, review the suspicious charge, and protect your cash runway." }]);
    }
  }

  function submitTransaction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name || !form.amount) return;
    addTransaction({ name: form.name, amount: Number(form.amount), category: form.category, date: form.date });
    setForm({ name: "", amount: "", category: "food", date: "2026-04-08" });
  }

  return (
    <>
      <header className="panel overflow-hidden px-6 py-6">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="badge bg-teal/10 text-teal">AI Agent + Personal Finance + Prediction</span>
              <span className="badge bg-white/5 text-slate-300">{snapshot.profile.city}</span>
            </div>
            <div>
              <h2 className="max-w-3xl text-3xl font-semibold leading-tight md:text-4xl">A proactive finance agent that predicts trouble before you run out of money.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">This experience merges the stronger dark fintech frontend direction with live budgeting, prediction, cheaper-substitute recommendations, goal rebalancing, overspending detection, and fraud alerts.</p>
            </div>
          </div>
          <div className="rounded-[30px] border border-[#1a2e4a] bg-[#081221] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-white/55">Cash runway prediction</p>
                <p className="mt-2 text-5xl font-semibold">{snapshot.runwayDays}d</p>
              </div>
              <div className="rounded-3xl bg-teal/10 p-4 text-teal"><TrendingDown className="h-8 w-8" /></div>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-sm text-white/75"><span>Projected end balance</span><span>{currency(snapshot.projectedEndBalance)}</span></div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-teal via-sky to-gold" style={{ width: `${Math.min(100, Math.max(12, snapshot.savingsProgress))}%` }} /></div>
              <p className="text-sm leading-6 text-slate-300">At this burn rate, the app predicts you could hit your comfort floor around {new Date(snapshot.runwayDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}. The copilot is already rebalancing budgets and goals to avoid that.</p>
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="metric-card bg-[#0b1628]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{card.label}</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{card.value}</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3"><Icon className="h-5 w-5 text-teal" /></div>
              </div>
              <p className="mt-4 text-sm text-slate-400">{card.footnote}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-6">
          <div className="mb-6 flex items-center justify-between">
            <div><p className="text-sm font-semibold text-teal">Prediction engine</p><h3 className="text-2xl font-semibold">Spending and runway forecast</h3></div>
            <div className="badge bg-white/5 text-slate-300">Live adaptive model</div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[28px] border border-[#1a2e4a] bg-[#0b1629] p-4">
              <div className="mb-4"><p className="text-sm font-semibold">Spending by category</p><p className="text-xs text-slate-400">What you have spent versus your plan</p></div>
              <div className="h-[280px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={snapshot.spendingChart} dataKey="spent" nameKey="name" innerRadius={70} outerRadius={102} paddingAngle={3}>{snapshot.spendingChart.map((entry, index) => <Cell key={entry.name} fill={chartPalette[index % chartPalette.length]} />)}</Pie><Tooltip formatter={(value: number) => currency(value)} /></PieChart></ResponsiveContainer></div>
            </div>
            <div className="rounded-[28px] border border-[#1a2e4a] bg-[#0b1629] p-4">
              <div className="mb-4"><p className="text-sm font-semibold">Cash flow projection</p><p className="text-xs text-slate-400">Prediction changes with inflation and new transactions</p></div>
              <div className="h-[280px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={snapshot.cashFlow}><defs><linearGradient id="cashGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#00d4aa" stopOpacity={0.35} /><stop offset="100%" stopColor="#00d4aa" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} /><YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} tick={{ fill: "#94a3b8", fontSize: 12 }} /><Tooltip formatter={(value: number) => currency(value)} /><Area type="monotone" dataKey="adjustedBalance" stroke="#00d4aa" strokeWidth={3} fill="url(#cashGradient)" /></AreaChart></ResponsiveContainer></div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="panel p-6">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Overspending patterns</p><h3 className="text-xl font-semibold">Categories drifting off-plan</h3></div><ScanSearch className="h-5 w-5 text-teal" /></div>
            <div className="space-y-3">{snapshot.overspendingPatterns.slice(0, 3).map((pattern) => <div key={pattern.category} className="rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-center justify-between"><p className="font-semibold">{pattern.category}</p><span className="badge bg-amber-500/10 text-amber-300">{Math.round(pattern.utilization * 100)}% used</span></div><p className="mt-2 text-sm leading-6 text-slate-300">{pattern.pattern} Projected overspend: {currency(pattern.projectedOverspend)}.</p></div>)}</div>
          </div>
          <div className="panel p-6">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Fraud detection</p><h3 className="text-xl font-semibold">Suspicious activity review</h3></div><ShieldAlert className="h-5 w-5 text-coral" /></div>
            <div className="space-y-3">{snapshot.fraudAlerts.map((fraud) => <div key={fraud.transactionId} className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4"><div className="flex items-center justify-between"><p className="font-semibold text-white">{fraud.merchant}</p><span className="badge bg-red-500/20 text-red-200">{Math.round(fraud.confidence * 100)}% risk</span></div><p className="mt-2 text-sm leading-6 text-slate-300">{fraud.explanation} Amount: {currency(fraud.amount)}.</p></div>)}</div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="panel p-6">
          <div className="mb-6 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Adaptive budgeting</p><h3 className="text-2xl font-semibold">Budget rebalancing with transparency</h3></div><Sparkles className="h-5 w-5 text-teal" /></div>
          <div className="space-y-4">{snapshot.rebalancedBudgets.filter((item) => item.change !== 0).map((budget) => <div key={budget.key} className="rounded-[28px] border border-[#1a2e4a] bg-[#0b1629] p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex items-center gap-3"><h4 className="text-lg font-semibold">{budget.label}</h4><span className="badge bg-red-500/10 text-red-200">+{currency(budget.change)}</span></div><p className="mt-2 max-w-2xl text-sm text-slate-300">{budget.reason}. {budget.tradeoff}</p></div><button onClick={() => setModalBudget(budget)} className="rounded-2xl border border-teal/25 bg-teal/10 px-4 py-2 text-sm font-semibold text-teal transition hover:bg-teal hover:text-black">Why did this change?</button></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><Tile label="Old budget" value={currency(budget.oldBudget)} /><Tile label="New budget" value={currency(budget.newBudget)} /><Tile label="Tradeoff" value={budget.tradeoff.replace("To stay on track, reduce ", "")} /></div></div>)}</div>
        </div>

        <div className="panel p-6">
          <div className="mb-6 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Cheaper alternatives</p><h3 className="text-2xl font-semibold">Agent savings suggestions</h3></div><Target className="h-5 w-5 text-teal" /></div>
          <div className="space-y-3">{snapshot.alternativeSuggestions.filter((item): item is NonNullable<typeof item> => Boolean(item)).map((item) => <div key={`${item.current}-${item.alternative}`} className="rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-center justify-between gap-3"><div><p className="font-semibold">{item.current} to {item.alternative}</p><p className="mt-1 text-sm leading-6 text-slate-300">{item.rationale}</p></div><span className="badge bg-teal/10 text-teal">Save {currency(item.estimatedSavings)}</span></div></div>)}</div>
          <div className="mt-5 rounded-[24px] border border-[#1a2e4a] bg-[#081221] p-4"><p className="text-sm font-semibold text-teal">Agent summary</p><p className="mt-2 text-sm leading-6 text-slate-300">Small substitutions are enough to restore cushion. The app is not just flagging problems. It is proposing realistic cheaper replacements tied to your actual merchants.</p></div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <div className="panel p-6">
          <div className="mb-6 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">AI Copilot</p><h3 className="text-2xl font-semibold">Ask the finance agent</h3></div><Bot className="h-5 w-5 text-teal" /></div>
          <div className="grid-bg rounded-[28px] border border-[#1a2e4a] bg-[#0b1629] p-4">
            <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">{chatMessages.map((message) => <div key={message.id} className={`max-w-[92%] rounded-3xl px-4 py-3 text-sm leading-6 ${message.role === "assistant" ? "bg-white/5 text-slate-100" : "ml-auto bg-teal text-black"}`}>{message.text}</div>)}</div>
            <div className="mt-4 flex flex-wrap gap-2">{chatSeeds.map((seed) => <button key={seed.question} onClick={() => void submitQuestion(seed.question)} className="rounded-full bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10">{seed.question}</button>)}</div>
            <form onSubmit={(event) => { event.preventDefault(); void submitQuestion(question); }} className="mt-4 flex gap-3"><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask: Will I run out of money this month?" className={inputClass()} /><button className="rounded-2xl bg-teal px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90">Ask AI</button></form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="panel p-6">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Goal adjustments</p><h3 className="text-xl font-semibold">Savings plans that adapt</h3></div><Target className="h-5 w-5 text-teal" /></div>
            <div className="space-y-3">{snapshot.goalAdjustments.slice(0, 3).map((goal) => <div key={goal.goalId} className="rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold">{goal.goalName}</p><span className={`badge ${goal.status === "at_risk" ? "bg-red-500/15 text-red-200" : "bg-teal/10 text-teal"}`}>{goal.status === "at_risk" ? "At risk" : "On track"}</span></div><p className="mt-2 text-sm leading-6 text-slate-300">Monthly target moved from {currency(goal.originalMonthly)} to {currency(goal.adjustedMonthly)}. {goal.explanation}</p></div>)}</div>
          </div>
          <div className="panel p-6">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Editable demo data</p><h3 className="text-xl font-semibold">Add a transaction live</h3></div><Plus className="h-5 w-5 text-teal" /></div>
            <form onSubmit={submitTransaction} className="grid gap-3 sm:grid-cols-2"><input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Merchant name" className={inputClass()} /><input type="number" min="1" value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} placeholder="Amount" className={inputClass()} /><select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as TransactionCategory }))} className={inputClass()}>{transactionCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select><input type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} className={inputClass()} /><button className="rounded-2xl bg-teal px-4 py-3 text-sm font-semibold text-black sm:col-span-2">Add transaction and refresh predictions</button></form>
            <div className="mt-5 space-y-3">{snapshot.source.transactions.slice(0, 4).map((txn) => <div key={txn.id} className="flex items-center gap-3 rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="rounded-2xl bg-teal/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-teal">{txn.category}</div><div><p className="font-semibold">{txn.name}</p><p className="text-sm text-slate-400">{txn.date}</p></div><div className="ml-auto font-semibold">{currency(txn.amount)}</div></div>)}</div>
          </div>
        </div>
      </section>

      {modalBudget ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm"><div className="panel relative w-full max-w-2xl p-6"><button onClick={() => setModalBudget(null)} className="absolute right-5 top-5 rounded-2xl bg-white/5 p-2"><X className="h-4 w-4" /></button><div className="mb-5 flex items-center gap-3"><div className="rounded-2xl bg-teal/10 p-3 text-teal"><Sparkles className="h-5 w-5" /></div><div><p className="text-sm font-semibold text-teal">Transparency</p><h3 className="text-2xl font-semibold">Why did my budget change?</h3></div></div><div className="grid gap-4 sm:grid-cols-2"><Tile label="External factor" value={modalBudget.reason} /><Tile label="Affected category" value={modalBudget.label} /><Tile label="Old budget" value={currency(modalBudget.oldBudget)} /><Tile label="New recommendation" value={currency(modalBudget.newBudget)} /></div><div className="mt-4 rounded-[24px] border border-[#1a2e4a] bg-[#0b1629] p-5"><p className="text-sm font-semibold text-teal">What changed</p><p className="mt-2 text-sm leading-6 text-slate-300">{modalBudget.signalSummary}</p><p className="mt-4 text-sm leading-6 text-slate-300">AI recommendation: <span className="font-semibold">{modalBudget.tradeoff}</span></p></div></div></div> : null}
    </>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return <div className="rounded-[22px] bg-white/5 p-4"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p><p className="mt-2 text-sm font-semibold leading-6 text-white">{value}</p></div>;
}

function inputClass() {
  return "rounded-2xl border border-[#1a2e4a] bg-[#07101f] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-teal";
}
