"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, Flame, Goal, LayoutDashboard, MoonStar, Play, ShieldAlert, Sparkles } from "lucide-react";
import { useFinance } from "@/components/finance-provider";

const navigation = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/goals", label: "Goals", icon: Goal },
  { href: "/alerts", label: "Alerts", icon: AlertTriangle },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { darkMode, demoMode, demoStepIndex, demoSteps, setSignalBoost, signalBoost, snapshot, startDemo, nextDemoStep, stopDemo, toggleDarkMode } = useFinance();

  return (
    <main
      className={darkMode ? "bg-[#06101d] text-white" : "text-ink"}
      style={
        darkMode
          ? {
              background:
                "radial-gradient(circle at top left, rgba(64, 145, 255, 0.18), transparent 28%), radial-gradient(circle at right, rgba(54, 207, 163, 0.14), transparent 26%), linear-gradient(180deg, #06101d 0%, #0f1d33 100%)",
            }
          : undefined
      }
    >
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 lg:px-6">
        <aside className={`hidden w-[260px] shrink-0 flex-col justify-between rounded-[32px] border px-5 py-6 shadow-panel lg:flex ${darkMode ? "border-white/10 bg-white/5" : "border-white/60 bg-white/80 backdrop-blur"}`}>
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="badge bg-teal/10 text-teal">Adaptive AI Financial Autopilot</div>
              <div>
                <h1 className="text-2xl font-semibold leading-tight">Your AI finance agent for spending, fraud, and runway risk.</h1>
                <p className={`mt-2 text-sm ${darkMode ? "text-slate-300" : "text-slate-500"}`}>
                  Built for irregular income, rising costs, and fast decisions when money gets tight.
                </p>
              </div>
            </div>
            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                      active
                        ? "bg-teal text-white shadow-lg shadow-teal/25"
                        : darkMode
                          ? "bg-white/5 text-slate-200 hover:bg-white/10"
                          : "bg-slate-100/80 text-slate-700 hover:bg-slate-200/80"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className={`rounded-[28px] border p-4 ${darkMode ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50/80"}`}>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-coral/15 p-3 text-coral">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Live inflation simulator</p>
                  <p className={`text-xs ${darkMode ? "text-slate-300" : "text-slate-500"}`}>Stress-test your month before costs actually hit.</p>
                </div>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  <span>Extra gas pressure</span>
                  <span>{signalBoost}%</span>
                </div>
                <input type="range" min={0} max={12} value={signalBoost} onChange={(event) => setSignalBoost(Number(event.target.value))} className="w-full accent-teal" />
              </div>
              <button onClick={startDemo} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
                <Play className="h-4 w-4" />
                Start demo mode
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className={`rounded-[28px] p-4 ${darkMode ? "bg-white/5" : "bg-slate-100/80"}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Presentation mode</p>
                  <p className={`text-xs ${darkMode ? "text-slate-300" : "text-slate-500"}`}>Switch tone for your hackathon pitch.</p>
                </div>
                <button onClick={toggleDarkMode} className={`rounded-2xl p-3 ${darkMode ? "bg-white/10 text-white" : "bg-white text-slate-700"}`}>
                  <MoonStar className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className={`rounded-[28px] border p-4 ${darkMode ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50/80"}`}>
              <p className="text-sm font-semibold text-teal">Signature idea</p>
              <p className={`mt-2 text-sm leading-6 ${darkMode ? "text-slate-300" : "text-slate-500"}`}>
                The product predicts overspending, estimates when cash runs low, adapts goals, suggests cheaper options, and flags suspicious transactions.
              </p>
            </div>
            <div className={`rounded-[28px] border p-4 ${darkMode ? "border-red-500/20 bg-red-500/5" : "border-slate-200 bg-slate-50/80"}`}>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-red-500/10 p-3 text-red-300">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Active agent watchlist</p>
                  <p className={`text-xs ${darkMode ? "text-slate-300" : "text-slate-500"}`}>
                    {snapshot.fraudAlerts.length} fraud alert{snapshot.fraudAlerts.length === 1 ? "" : "s"} and {snapshot.overspendingPatterns.length} overspending pattern{snapshot.overspendingPatterns.length === 1 ? "" : "s"} detected.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <section className="flex-1 space-y-6 pb-10">{children}</section>
      </div>

      {demoMode ? (
        <div className="fixed bottom-5 right-5 z-50 w-full max-w-md px-4">
          <div className={`rounded-[28px] border p-5 shadow-panel ${darkMode ? "border-white/10 bg-[#081226] text-white" : "border-white/60 bg-white/95 backdrop-blur"}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="badge bg-teal/10 text-teal">Pitch walkthrough</div>
                <h3 className="mt-3 text-xl font-semibold">{demoSteps[demoStepIndex]?.title}</h3>
                <p className={`mt-2 text-sm leading-6 ${darkMode ? "text-slate-300" : "text-slate-500"}`}>{demoSteps[demoStepIndex]?.body}</p>
              </div>
              <div className="rounded-2xl bg-teal/10 p-3 text-teal">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Step {demoStepIndex + 1} of {demoSteps.length}</p>
              <div className="flex gap-2">
                <button onClick={stopDemo} className={`rounded-2xl px-4 py-2 text-sm font-semibold ${darkMode ? "bg-white/10 text-white" : "bg-slate-100 text-slate-700"}`}>Close</button>
                <button onClick={nextDemoStep} className="rounded-2xl bg-teal px-4 py-2 text-sm font-semibold text-white">{demoStepIndex === demoSteps.length - 1 ? "Finish" : "Next"}</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
