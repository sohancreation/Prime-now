"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import {
  AppSettings,
  BudgetPlan,
  CardSettings,
  NavSection,
  NotificationItem,
  PrimeNowState,
  SavingsGoal,
  SplitExpense,
  Transaction,
  TxCategory,
  TxKind,
} from "@/types";
import { DEMO_STORAGE_KEY, INITIAL_STATE } from "@/lib/demoData";
import { computeBudgetMetrics } from "@/lib/aiEngine";

interface ToastMsg {
  id: string;
  title: string;
  desc?: string;
}

interface PrimeNowContextValue {
  state: PrimeNowState;
  metrics: ReturnType<typeof computeBudgetMetrics>;
  activeSection: NavSection;
  setActiveSection: (s: NavSection) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toast: ToastMsg | null;
  showToast: (title: string, desc?: string) => void;
  triggerConfetti: () => void;
  recordTransaction: (tx: {
    title: string;
    merchant: string;
    amount: number;
    isCredit: boolean;
    category: TxCategory;
    kind: TxKind;
    channel: Transaction["channel"];
    note?: string;
  }) => Transaction;
  updateBudget: (partial: Partial<BudgetPlan>) => void;
  contributeToGoal: (goalId: string, amount: number) => void;
  addGoal: (goal: Omit<SavingsGoal, "id">) => void;
  openDps: (name: string, monthly: number, months: number, rate: number) => void;
  openFdr: (name: string, principal: number, months: number, rate: number) => void;
  updateCard: (partial: Partial<CardSettings>) => void;
  addSplitGroup: (name: string, emoji: string, members: string[]) => void;
  addSplitExpense: (groupId: string, expense: Omit<SplitExpense, "id">) => void;
  settleSplitMember: (groupId: string, expenseId: string, member: string) => void;
  toggleJoinChallenge: (id: string) => void;
  progressChallenge: (id: string, delta: number) => void;
  setPersonality: (name: string) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  markNotificationsRead: () => void;
  resetDemo: () => void;
}

const PrimeNowContext = createContext<PrimeNowContextValue | null>(null);

export function PrimeNowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PrimeNowState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<ToastMsg | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PrimeNowState;
        if (parsed && parsed.budget && Array.isArray(parsed.transactions)) {
          setState(parsed);
        }
      }
    } catch {
      // fallback to initial state
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state, hydrated]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.settings.darkMode]);

  const vibrate = (ms = 18) => {
    if (state.settings.haptics && typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore
      }
    }
  };

  const showToast = (title: string, desc?: string) => {
    setToast({ id: String(Date.now()), title, desc });
    setTimeout(() => {
      setToast((prev) => (prev && prev.title === title ? null : prev));
    }, 3600);
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.65 },
        colors: ["#78FF38", "#4100FF", "#2500D8", "#FFFFFF"],
      });
    } catch {
      // ignore
    }
  };

  const metrics = useMemo(() => computeBudgetMetrics(state), [state]);

  const recordTransaction: PrimeNowContextValue["recordTransaction"] = (txInput) => {
    const id = `TXN-PN-${Math.floor(100000 + Math.random() * 899999)}`;
    const newTx: Transaction = {
      ...txInput,
      id,
      date: new Date().toISOString(),
      dayOfMonth: new Date().getDate(),
      simulated: true,
    };

    vibrate(25);
    setState((prev) => {
      const nextSpent = txInput.isCredit ? prev.spentToday : prev.spentToday + txInput.amount;
      const nextBudget = txInput.isCredit
        ? { ...prev.budget, monthlyIncoming: prev.budget.monthlyIncoming + txInput.amount }
        : prev.budget;

      const notif: NotificationItem = {
        id: `n-${Date.now()}`,
        title: txInput.isCredit
          ? `+৳${txInput.amount.toLocaleString()} Added (Demo)`
          : `৳${txInput.amount.toLocaleString()} ${txInput.title}`,
        body: txInput.isCredit
          ? "Your monthly budget & আজ কত? number updated live."
          : `Logged via ${txInput.channel}. Your daily safe number recalculated automatically.`,
        time: "Just now",
        type: "tx",
        read: false,
      };

      return {
        ...prev,
        budget: nextBudget,
        spentToday: nextSpent,
        transactions: [newTx, ...prev.transactions],
        xp: prev.xp + 25,
        notifications: [notif, ...prev.notifications].slice(0, 12),
      };
    });

    return newTx;
  };

  const updateBudget = (partial: Partial<BudgetPlan>) => {
    vibrate(10);
    setState((prev) => ({
      ...prev,
      budget: { ...prev.budget, ...partial },
    }));
  };

  const contributeToGoal = (goalId: string, amount: number) => {
    if (amount <= 0) return;
    let reachedTarget = false;
    let goalTitle = "Goal";

    setState((prev) => {
      const updatedGoals = prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        goalTitle = g.title;
        const nextSaved = g.saved + amount;
        if (g.saved < g.target && nextSaved >= g.target) {
          reachedTarget = true;
        }
        return { ...g, saved: nextSaved };
      });

      const tx: Transaction = {
        id: `TXN-PN-${Math.floor(100000 + Math.random() * 899999)}`,
        title: `Goal Deposit · ${goalTitle}`,
        merchant: "Prime NOW Goal Vault",
        amount,
        isCredit: false,
        category: "Savings",
        kind: "savings",
        date: new Date().toISOString(),
        dayOfMonth: new Date().getDate(),
        channel: "Prime NOW",
        simulated: true,
      };

      const goalNotif: NotificationItem = {
        id: `n-${Date.now()}`,
        title: reachedTarget ? `🎉 ${goalTitle} Achieved!` : `৳${amount} Saved to ${goalTitle}`,
        body: reachedTarget
          ? "Confetti unlocked! You hit 100% of your target (+200 XP)."
          : "Consistency builds real wealth (+60 XP).",
        time: "Just now",
        type: "reward",
        read: false,
      };

      return {
        ...prev,
        goals: updatedGoals,
        spentToday: prev.spentToday + amount,
        transactions: [tx, ...prev.transactions],
        xp: prev.xp + (reachedTarget ? 200 : 60),
        notifications: [goalNotif, ...prev.notifications].slice(0, 12),
      };
    });

    if (reachedTarget) {
      triggerConfetti();
      showToast(`🎉 Goal Unlocked: ${goalTitle}!`, "+200 XP awarded to your profile");
    } else {
      vibrate(20);
      showToast(`Saved ৳${amount.toLocaleString()} to ${goalTitle}`, "+60 XP earned");
    }
  };

  const addGoal = (goal: Omit<SavingsGoal, "id">) => {
    const id = `g-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      goals: [{ ...goal, id }, ...prev.goals],
      xp: prev.xp + 40,
    }));
    showToast("New Savings Goal Created!", `${goal.title} · Target ৳${goal.target.toLocaleString()}`);
  };

  const openDps = (name: string, monthly: number, months: number, rate: number) => {
    setState((prev) => ({
      ...prev,
      dpsAccounts: [
        { id: `dps-${Date.now()}`, name, monthly, months, rate, balance: monthly },
        ...prev.dpsAccounts,
      ],
      spentToday: prev.spentToday + monthly,
      xp: prev.xp + 120,
      transactions: [
        {
          id: `TXN-PN-${Math.floor(100000 + Math.random() * 899999)}`,
          title: `Opened ${name}`,
          merchant: "Now Flexi DPS (Demo)",
          amount: monthly,
          isCredit: false,
          category: "Savings",
          kind: "savings",
          date: new Date().toISOString(),
          dayOfMonth: new Date().getDate(),
          channel: "Prime NOW",
          simulated: true,
        },
        ...prev.transactions,
      ],
    }));
    triggerConfetti();
    showToast("Flexi DPS Simulated!", `${name} · ৳${monthly}/mo at ${rate}% p.a.`);
  };

  const openFdr = (name: string, principal: number, months: number, rate: number) => {
    setState((prev) => ({
      ...prev,
      fdrAccounts: [{ id: `fdr-${Date.now()}`, name, principal, months, rate }, ...prev.fdrAccounts],
      spentToday: prev.spentToday + principal,
      xp: prev.xp + 150,
      transactions: [
        {
          id: `TXN-PN-${Math.floor(100000 + Math.random() * 899999)}`,
          title: `Opened ${name}`,
          merchant: "Prime NOW FDR (Demo)",
          amount: principal,
          isCredit: false,
          category: "Savings",
          kind: "savings",
          date: new Date().toISOString(),
          dayOfMonth: new Date().getDate(),
          channel: "Prime NOW",
          simulated: true,
        },
        ...prev.transactions,
      ],
    }));
    triggerConfetti();
    showToast("Fixed Deposit Created (Demo)", `৳${principal.toLocaleString()} locked for ${months} months`);
  };

  const updateCard = (partial: Partial<CardSettings>) => {
    vibrate(15);
    setState((prev) => ({ ...prev, card: { ...prev.card, ...partial } }));
  };

  const addSplitGroup = (name: string, emoji: string, members: string[]) => {
    setState((prev) => ({
      ...prev,
      splitGroups: [{ id: `sg-${Date.now()}`, name, emoji, members, expenses: [] }, ...prev.splitGroups],
    }));
    showToast("Split NOW Group Created", `${emoji} ${name} (${members.length} friends)`);
  };

  const addSplitExpense = (groupId: string, expense: Omit<SplitExpense, "id">) => {
    const newExp: SplitExpense = { ...expense, id: `se-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      splitGroups: prev.splitGroups.map((g) =>
        g.id === groupId ? { ...g, expenses: [newExp, ...g.expenses] } : g
      ),
      xp: prev.xp + 30,
    }));
    showToast("Bill Split on Split NOW!", `${expense.title} · ৳${expense.total.toLocaleString()}`);
  };

  const settleSplitMember = (groupId: string, expenseId: string, member: string) => {
    let settledAmt = 0;
    let expTitle = "Group Bill";
    setState((prev) => {
      const nextGroups = prev.splitGroups.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          expenses: g.expenses.map((e) => {
            if (e.id !== expenseId) return e;
            expTitle = e.title;
            settledAmt = e.shares[member] ?? 0;
            if (e.settledBy.includes(member)) return e;
            return { ...e, settledBy: [...e.settledBy, member] };
          }),
        };
      });
      const isReceiving = member !== "Nabila (You)";
      const tx: Transaction = {
        id: `TXN-PN-${Math.floor(100000 + Math.random() * 899999)}`,
        title: `Split NOW Settled · ${expTitle}`,
        merchant: member,
        amount: settledAmt || 300,
        isCredit: isReceiving,
        category: "Friends & Split",
        kind: "transfer",
        date: new Date().toISOString(),
        dayOfMonth: new Date().getDate(),
        channel: "Prime NOW",
        simulated: true,
      };
      return {
        ...prev,
        splitGroups: nextGroups,
        transactions: [tx, ...prev.transactions],
        xp: prev.xp + 40,
      };
    });
    vibrate(20);
    showToast("Settled on Split NOW ✓", `${member} marked settled (+40 XP)`);
  };

  const toggleJoinChallenge = (id: string) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => (c.id === id ? { ...c, joined: !c.joined } : c)),
    }));
  };

  const progressChallenge = (id: string, delta: number) => {
    let finishedTitle = "";
    let earnedXp = 0;
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => {
        if (c.id !== id || c.completed) return c;
        const nextProg = Math.min(c.target, c.progress + delta);
        const done = nextProg >= c.target;
        if (done) {
          finishedTitle = c.title;
          earnedXp = c.xp;
        }
        return { ...c, joined: true, progress: nextProg, completed: done };
      }),
      xp: prev.xp + (earnedXp || 30),
    }));
    if (finishedTitle) {
      triggerConfetti();
      showToast(`🏆 Challenge Complete: ${finishedTitle}`, `+${earnedXp} XP unlocked!`);
    } else {
      showToast("Challenge Progress Logged!", "+30 XP for consistency");
    }
  };

  const setPersonality = (name: string) => {
    setState((prev) => ({ ...prev, personality: name, xp: prev.xp + 50 }));
  };

  const updateSettings = (partial: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
  };

  const markNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemo = () => {
    try {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(INITIAL_STATE);
    showToast("Demo Data Reset", "Restored to Day-1 ৳10,000 student scenario (৳133/day).");
  };

  return (
    <PrimeNowContext.Provider
      value={{
        state,
        metrics,
        activeSection,
        setActiveSection,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
        triggerConfetti,
        recordTransaction,
        updateBudget,
        contributeToGoal,
        addGoal,
        openDps,
        openFdr,
        updateCard,
        addSplitGroup,
        addSplitExpense,
        settleSplitMember,
        toggleJoinChallenge,
        progressChallenge,
        setPersonality,
        updateSettings,
        markNotificationsRead,
        resetDemo,
      }}
    >
      {children}
    </PrimeNowContext.Provider>
  );
}

export function usePrimeNow() {
  const ctx = useContext(PrimeNowContext);
  if (!ctx) throw new Error("usePrimeNow must be used within PrimeNowProvider");
  return ctx;
}
