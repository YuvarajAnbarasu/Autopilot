"use client";

import { PiggyBank, Plus, Target } from "lucide-react";
import { useState } from "react";
import { useFinance } from "@/components/finance-provider";
import { currency } from "@/lib/finance";

export function GoalsView() {
  const { addSavingsGoal, snapshot } = useFinance();
  const [form, setForm] = useState({ name: "", target: "", current: "", deadline: "2026-08-01" });

  function submitGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name || !form.target) return;
    addSavingsGoal({ name: form.name, target: Number(form.target), current: Number(form.current || 0), deadline: form.deadline });
    setForm({ name: "", target: "", current: "", deadline: "2026-08-01" });
  }

  return (
    <>
      <header className="panel px-6 py-6">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="badge bg-teal/10 text-teal">Adaptive savings</div>
            <h2 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">Goals that automatically re-pace themselves when real-world costs move.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Instead of pretending your savings goals are static, the app increases or relaxes monthly contribution targets as cash runway, inflation, and spending behavior change.</p>
          </div>
          <div className="rounded-[30px] border border-[#1a2e4a] bg-[#081221] p-5">
            <div className="flex items-center gap-3"><div className="rounded-2xl bg-teal/10 p-3 text-teal"><PiggyBank className="h-6 w-6" /></div><div><p className="text-sm font-semibold">Total saved toward goals</p><p className="text-3xl font-semibold">{currency(snapshot.goalsWithForecast.reduce((sum, goal) => sum + goal.current, 0))}</p></div></div>
            <p className="mt-4 text-sm leading-6 text-slate-300">Your blended goal progress is {snapshot.savingsProgress}%. The app is now adjusting monthly targets based on the same economic pressure affecting the rest of your budget.</p>
          </div>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="panel p-6">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Goal editor</p><h3 className="text-2xl font-semibold">Create a new goal live</h3></div><Plus className="h-5 w-5 text-teal" /></div>
          <form onSubmit={submitGoal} className="grid gap-3 sm:grid-cols-2">
            <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Goal name" className={inputClass()} />
            <input type="number" min="1" value={form.target} onChange={(event) => setForm((current) => ({ ...current, target: event.target.value }))} placeholder="Target amount" className={inputClass()} />
            <input type="number" min="0" value={form.current} onChange={(event) => setForm((current) => ({ ...current, current: event.target.value }))} placeholder="Current saved" className={inputClass()} />
            <input type="date" value={form.deadline} onChange={(event) => setForm((current) => ({ ...current, deadline: event.target.value }))} className={inputClass()} />
            <button className="rounded-2xl bg-teal px-4 py-3 text-sm font-semibold text-black sm:col-span-2">Add goal and recalculate plan</button>
          </form>
        </div>
        <div className="panel p-6">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-teal">Goal adjustments</p><h3 className="text-2xl font-semibold">AI savings pacing</h3></div><Target className="h-5 w-5 text-teal" /></div>
          <div className="space-y-3">{snapshot.goalAdjustments.map((goal) => <div key={goal.goalId} className="rounded-2xl border border-[#1a2e4a] bg-[#0b1629] p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold">{goal.goalName}</p><span className={`badge ${goal.status === "at_risk" ? "bg-red-500/15 text-red-200" : "bg-teal/10 text-teal"}`}>{goal.status === "at_risk" ? "At risk" : "On track"}</span></div><p className="mt-2 text-sm leading-6 text-slate-300">Monthly target moved from {currency(goal.originalMonthly)} to {currency(goal.adjustedMonthly)}. {goal.explanation}</p></div>)}</div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        {snapshot.goalsWithForecast.map((goal) => {
          const adjustment = snapshot.goalAdjustments.find((item) => item.goalId === goal.id);
          return (
            <div key={goal.id} className="panel p-6">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-2xl font-semibold">{goal.name}</p><p className="mt-1 text-sm text-slate-400">{currency(goal.current)} of {currency(goal.target)} saved</p></div><span className={`badge ${goal.percentComplete >= 45 ? "bg-teal/10 text-teal" : "bg-amber-500/10 text-amber-300"}`}>{goal.percentComplete}% funded</span></div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-teal via-sky to-mint" style={{ width: `${goal.percentComplete}%` }} /></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3"><Tile label="Needed monthly" value={currency(goal.amountNeededMonthly)} /><Tile label="Estimated completion" value={goal.estimatedCompletion} /><Tile label="Adjusted plan" value={adjustment ? currency(adjustment.adjustedMonthly) : currency(goal.amountNeededMonthly)} /></div>
              <div className="mt-4 rounded-[22px] border border-[#1a2e4a] bg-[#0b1629] p-4 text-sm leading-6 text-slate-300">{goal.recommendation}</div>
            </div>
          );
        })}
      </section>
    </>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return <div className="rounded-[22px] bg-white/5 p-4"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p><p className="mt-2 text-sm font-semibold leading-6 text-white">{value}</p></div>;
}

function inputClass() {
  return "rounded-2xl border border-[#1a2e4a] bg-[#07101f] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-teal";
}
