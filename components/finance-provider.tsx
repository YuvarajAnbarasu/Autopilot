"use client";

import { createContext, useContext, useMemo, useState } from "react";
import {
  budgetCategories,
  cashFlowSeries,
  externalSignals,
  savingsGoals as initialSavingsGoals,
  subscriptions,
  transactions as initialTransactions,
  userProfile,
  type SavingsGoal,
  type Transaction,
  type TransactionCategory,
} from "@/data/mock-finance";
import { buildFinanceSnapshot } from "@/lib/finance";

type DemoStep = {
  title: string;
  body: string;
};

type FinanceContextValue = {
  darkMode: boolean;
  signalBoost: number;
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  demoMode: boolean;
  demoStepIndex: number;
  demoSteps: DemoStep[];
  snapshot: ReturnType<typeof buildFinanceSnapshot>;
  setSignalBoost: (value: number) => void;
  toggleDarkMode: () => void;
  addTransaction: (payload: { name: string; amount: number; category: TransactionCategory; date: string }) => void;
  addSavingsGoal: (payload: { name: string; target: number; current: number; deadline: string }) => void;
  startDemo: () => void;
  nextDemoStep: () => void;
  stopDemo: () => void;
};

const demoSteps: DemoStep[] = [
  {
    title: "Start with the live balance story",
    body: "Open the dashboard and show how the financial health score, projected end balance, and savings progress move together.",
  },
  {
    title: "Show adaptive rebalancing",
    body: "Use the inflation slider to simulate more gas pressure and point out how transportation budgets update automatically.",
  },
  {
    title: "Explain the tradeoffs",
    body: "Open the transparency modal to show exactly what changed, why it changed, and what the AI suggests cutting.",
  },
  {
    title: "Prove it is useful, not just pretty",
    body: "Add a new transaction or savings goal and show how the forecasts, alerts, and recommendations refresh instantly.",
  },
];

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(true);
  const [signalBoost, setSignalBoost] = useState(0);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [savingsGoals, setSavingsGoals] = useState(initialSavingsGoals);
  const [demoMode, setDemoMode] = useState(false);
  const [demoStepIndex, setDemoStepIndex] = useState(0);

  const snapshot = useMemo(
    () =>
      buildFinanceSnapshot(signalBoost, {
        budgetCategories,
        cashFlowSeries,
        externalSignals,
        savingsGoals,
        subscriptions,
        transactions,
        profile: userProfile,
      }),
    [signalBoost, savingsGoals, transactions],
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      darkMode,
      signalBoost,
      transactions,
      savingsGoals,
      demoMode,
      demoStepIndex,
      demoSteps,
      snapshot,
      setSignalBoost,
      toggleDarkMode: () => setDarkMode((current) => !current),
      addTransaction: ({ name, amount, category, date }) => {
        setTransactions((current) => [
          {
            id: `txn_${Date.now()}`,
            name,
            amount,
            category,
            date,
          },
          ...current,
        ]);
      },
      addSavingsGoal: ({ name, target, current, deadline }) => {
        setSavingsGoals((existing) => [
          {
            id: `goal_${Date.now()}`,
            name,
            target,
            current,
            deadline,
          },
          ...existing,
        ]);
      },
      startDemo: () => {
        setDemoStepIndex(0);
        setDemoMode(true);
      },
      nextDemoStep: () => {
        setDemoStepIndex((current) => {
          if (current >= demoSteps.length - 1) {
            setDemoMode(false);
            return 0;
          }
          return current + 1;
        });
      },
      stopDemo: () => {
        setDemoMode(false);
        setDemoStepIndex(0);
      },
    }),
    [darkMode, signalBoost, transactions, savingsGoals, demoMode, demoStepIndex, snapshot],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error("useFinance must be used within FinanceProvider");
  }

  return context;
}
