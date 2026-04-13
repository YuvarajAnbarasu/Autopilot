"use client";

import { AlertTriangle, ShieldAlert, Sparkles, TrendingDown } from "lucide-react";
import { useFinance } from "@/components/finance-provider";
import { currency, percent } from "@/lib/finance";

export function AlertsView() {
  const { snapshot } = useFinance();

  return (
    <>
      <header className="panel px-6 py-6">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="badge bg-red-500/10 text-red-200">AI risk monitoring</div>
            <h2 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">Fraud, overspending, and cash-out risk are monitored as one continuous alert stream.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">This page makes the predictive layer explicit for a demo: what is happening, why it matters, and what action the agent recommends next.</p>
          </div>
          <div className="rounded-[30px] border border-[#1a2e4a] bg-[#081221] p-5">
            <p className="text-sm font-semibold text-teal">Cash runway warning threshold</p>
            <p className="mt-2 text-4xl font-semibold">{snapshot.runwayDays} days</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">At the current burn rate, the model predicts you may approach your comfort floor by {new Date(snapshot.runwayDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}.</p>
          </div>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="panel p-6">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Alert feed</p><h3 className="text-2xl font-semibold">What needs attention now</h3></div><AlertTriangle className="h-5 w-5 text-coral" /></div>
          <div className="space-y-3">{snapshot.alerts.map((alert) => <div key={alert.id} className="rounded-[26px] border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-start gap-3"><div className={`mt-1 rounded-2xl p-2 ${toneStyles(alert.tone)}`}><AlertTriangle className="h-4 w-4" /></div><div><p className="font-semibold">{alert.title}</p><p className="mt-1 text-sm leading-6 text-slate-300">{alert.body}</p></div></div></div>)}</div>
        </div>

        <div className="space-y-6">
          <div className="panel p-6">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Fraud watch</p><h3 className="text-2xl font-semibold">Suspicious transactions</h3></div><ShieldAlert className="h-5 w-5 text-red-300" /></div>
            <div className="space-y-3">{snapshot.fraudAlerts.map((fraud) => <div key={fraud.transactionId} className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold">{fraud.merchant}</p><span className="badge bg-red-500/20 text-red-200">{Math.round(fraud.confidence * 100)}% confidence</span></div><p className="mt-2 text-sm leading-6 text-slate-200">{fraud.explanation}</p><p className="mt-2 text-sm text-slate-300">Charge amount: {currency(fraud.amount)}</p></div>)}</div>
          </div>
          <div className="panel p-6">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Budget change log</p><h3 className="text-2xl font-semibold">Explainability and causes</h3></div><Sparkles className="h-5 w-5 text-teal" /></div>
            <div className="space-y-3">{snapshot.rebalancedBudgets.filter((budget) => budget.change > 0).map((budget) => <div key={budget.key} className="rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-start justify-between gap-4"><div><p className="font-semibold">{budget.label}</p><p className="mt-1 text-sm leading-6 text-slate-300">{budget.signalSummary}</p></div><span className="badge bg-red-500/10 text-red-200">+{currency(budget.change)}</span></div><p className="mt-3 text-sm leading-6 text-slate-300">{budget.tradeoff}</p></div>)}</div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="panel p-6 xl:col-span-1">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Overspending drift</p><h3 className="text-xl font-semibold">Categories to watch</h3></div><TrendingDown className="h-5 w-5 text-amber-300" /></div>
          <div className="space-y-3">{snapshot.overspendingPatterns.map((pattern) => <div key={pattern.category} className="rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-center justify-between"><p className="font-semibold">{pattern.category}</p><span className="badge bg-amber-500/10 text-amber-300">{Math.round(pattern.utilization * 100)}%</span></div><p className="mt-2 text-sm leading-6 text-slate-300">{pattern.pattern}</p><p className="mt-2 text-sm text-slate-400">Projected overspend: {currency(pattern.projectedOverspend)}</p></div>)}</div>
        </div>
        <div className="panel p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">External signals</p><h3 className="text-xl font-semibold">Real-world drivers behind the alerts</h3></div><Sparkles className="h-5 w-5 text-teal" /></div>
          <div className="grid gap-3 md:grid-cols-2">{snapshot.boostedSignals.map((signal) => <div key={signal.id} className="rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-start justify-between gap-4"><div><p className="font-semibold">{signal.title}</p><p className="mt-1 text-sm leading-6 text-slate-300">{signal.detail}</p></div><span className="badge bg-red-500/10 text-red-200">{percent(signal.percentChange)}</span></div></div>)}</div>
        </div>
      </section>
    </>
  );
}

function toneStyles(tone: "warning" | "good" | "info" | "danger") {
  if (tone === "warning") return "bg-amber-500/10 text-amber-300";
  if (tone === "good") return "bg-teal/10 text-teal";
  if (tone === "danger") return "bg-red-500/15 text-red-200";
  return "bg-sky/15 text-sky-300";
}
