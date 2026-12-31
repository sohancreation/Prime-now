"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
} from "recharts";
import { BarChart3, Search, ArrowDownLeft, ArrowUpRight, Filter } from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { formatBDT } from "@/lib/aiEngine";
import { TxKind } from "@/types";

const PIE_COLORS = ["#78FF38", "#4100FF", "#2500D8", "#0EA5E9", "#F59E0B", "#EC4899", "#10B981"];

export function InsightsView() {
  const { state, metrics } = usePrimeNow();
  const [range, setRange] = useState<"daily" | "weekly" | "monthly">("daily");
  const [txFilter, setTxFilter] = useState<"all" | TxKind>("all");
  const [txSearch, setTxSearch] = useState("");

  const hide = state.settings.hideBalance;

  const spendTrendData = useMemo(() => {
    if (range === "daily") {
      return [
        { label: "Day 1", spend: 110, limit: metrics.dailyLimitStart },
        { label: "Day 2", spend: 145, limit: metrics.dailyLimitStart },
        { label: "Day 3", spend: 90, limit: metrics.dailyLimitStart },
        { label: "Day 4", spend: 130, limit: metrics.dailyLimitStart },
        { label: "Day 5", spend: 210, limit: metrics.dailyLimitStart },
        { label: "Day 6", spend: 85, limit: metrics.dailyLimitStart },
        { label: "Today", spend: state.spentToday || 90, limit: metrics.dailyLimitStart },
      ];
    }
    if (range === "weekly") {
      return [
        { label: "Week 1", spend: 880, limit: metrics.dailyLimitStart * 7 },
        { label: "Week 2", spend: 1020, limit: metrics.dailyLimitStart * 7 },
        { label: "Week 3", spend: 840, limit: metrics.dailyLimitStart * 7 },
        { label: "Week 4", spend: 790 + state.spentToday, limit: metrics.dailyLimitStart * 7 },
      ];
    }
    return [
      { label: "Sep", spend: 4650, limit: 4000 },
      { label: "Oct", spend: 4180, limit: 4000 },
      { label: "Nov", spend: 3820, limit: 4000 },
      { label: "Dec", spend: 3540 + state.spentToday, limit: metrics.availableMonthlySpend },
    ];
  }, [range, state.spentToday, metrics.dailyLimitStart, metrics.availableMonthlySpend]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    state.transactions
      .filter((t) => !t.isCredit && t.category !== "Rent & Mess" && t.category !== "Savings")
      .forEach((t) => {
        map[t.category] = (map[t.category] ?? 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [state.transactions]);

  const incomeVsExpense = useMemo(
    () => [
      { month: "Sep", income: 9500, expense: 9100 },
      { month: "Oct", income: 10000, expense: 8800 },
      { month: "Nov", income: 10000, expense: 8300 },
      {
        month: "Now",
        income: state.budget.monthlyIncoming,
        expense: Math.min(state.budget.monthlyIncoming, state.budget.rentAndMess + state.budget.phoneAndWifi + 2600 + state.spentToday),
      },
    ],
    [state.budget, state.spentToday]
  );

  const savingsGrowth = useMemo(() => {
    const totalGoalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
    return [
      { month: "Aug", saved: Math.max(2000, totalGoalSaved - 18000) },
      { month: "Sep", saved: Math.max(4000, totalGoalSaved - 13500) },
      { month: "Oct", saved: Math.max(7000, totalGoalSaved - 9000) },
      { month: "Nov", saved: Math.max(10000, totalGoalSaved - 4200) },
      { month: "Dec", saved: totalGoalSaved },
    ];
  }, [state.goals]);

  const filteredTx = useMemo(() => {
    return state.transactions.filter((t) => {
      if (txFilter !== "all" && t.kind !== txFilter) return false;
      if (txSearch.trim()) {
        const q = txSearch.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.merchant.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.transactions, txFilter, txSearch]);

  const budgetBars = [
    {
      label: "Rent & Mess (Protected)",
      used: state.budget.rentAndMess,
      cap: state.budget.monthlyIncoming,
      color: "bg-[#2500D8]",
    },
    {
      label: "Phone & Wi-Fi",
      used: state.budget.phoneAndWifi,
      cap: state.budget.monthlyIncoming,
      color: "bg-[#4100FF]",
    },
    {
      label: "Savings Auto-Split",
      used: state.budget.savingsAllocation,
      cap: state.budget.monthlyIncoming,
      color: "bg-[#78FF38]",
    },
    {
      label: "Daily Variable Spend Used Today",
      used: state.spentToday,
      cap: Math.max(1, metrics.dailyLimitStart),
      color: state.spentToday > metrics.dailyLimitStart ? "bg-rose-500" : "bg-emerald-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4100FF] dark:text-[#78FF38]">
            <BarChart3 className="w-4 h-4" /> LIVE FINANCIAL ANALYTICS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Financial Insights</h1>
        </div>
        <div className="inline-flex rounded-2xl bg-white dark:bg-white/10 p-1 border border-black/5 dark:border-white/10">
          {(["daily", "weekly", "monthly"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold capitalize transition ${
                range === r ? "bg-[#2500D8] text-white" : "text-slate-500 dark:text-slate-300"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Row 1: Spend Area Chart + Category Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold capitalize">{range} Expenditure vs. Safe Limit</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hover points to inspect BDT spend against your আজ কত? pace
              </p>
            </div>
            <span className="text-xs font-extrabold text-[#2500D8] dark:text-[#78FF38]">
              Safe Pace: {formatBDT(metrics.dailyLimitStart, hide)}/d
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendTrendData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#78FF38" stopOpacity={0.65} />
                    <stop offset="95%" stopColor="#4100FF" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#161138",
                    borderColor: "rgba(120,255,56,0.35)",
                    borderRadius: "14px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => [formatBDT(Number(v ?? 0)), "Amount"]}
                />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="#78FF38"
                  strokeWidth={3}
                  fill="url(#spendGrad)"
                  name="Actual Spend"
                  animationDuration={450}
                />
                <Area
                  type="monotone"
                  dataKey="limit"
                  stroke="#7C5CFF"
                  strokeDasharray="6 4"
                  strokeWidth={2}
                  fill="none"
                  dot={false}
                  name="Safe Limit"
                  animationDuration={450}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold">Category-Wise Spending</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Variable lifestyle breakdown from your live ledger
            </p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                  animationDuration={450}
                >
                  {categoryData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#161138",
                    borderColor: "rgba(120,255,56,0.35)",
                    borderRadius: "14px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => [formatBDT(Number(v ?? 0)), "Spent"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2">
            {categoryData.map((c, idx) => (
              <span
                key={c.name}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                {c.name}: {formatBDT(c.value, hide)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Income vs Expenses + Savings Growth + Budget Utilization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 glass-card rounded-3xl p-5">
          <h2 className="text-base font-extrabold mb-1">Income vs. Expenses</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Monthly BDT inflow vs outflow</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeVsExpense} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#161138",
                    borderColor: "rgba(120,255,56,0.35)",
                    borderRadius: "14px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => [formatBDT(Number(v ?? 0)), ""]}
                />
                <Bar dataKey="income" fill="#78FF38" radius={[8, 8, 0, 0]} name="Income" animationDuration={450} />
                <Bar dataKey="expense" fill="#4100FF" radius={[8, 8, 0, 0]} name="Expenses" animationDuration={450} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 glass-card rounded-3xl p-5">
          <h2 className="text-base font-extrabold mb-1">Cumulative Savings Growth</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Flexi DPS + Goal vaults combined</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={savingsGrowth} margin={{ top: 5, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#161138",
                    borderColor: "rgba(120,255,56,0.35)",
                    borderRadius: "14px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => [formatBDT(Number(v ?? 0)), "Total Saved"]}
                />
                <Line
                  type="monotone"
                  dataKey="saved"
                  stroke="#78FF38"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#78FF38" }}
                  animationDuration={450}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 glass-card rounded-3xl p-5 flex flex-col justify-between space-y-3">
          <div>
            <h2 className="text-base font-extrabold">Budget Utilization</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Live split of your monthly taka</p>
          </div>
          <div className="space-y-3.5">
            {budgetBars.map((b) => {
              const pct = Math.min(100, Math.round((b.used / Math.max(1, b.cap)) * 100));
              return (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="truncate">{b.label}</span>
                    <span>
                      {formatBDT(b.used, hide)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div style={{ width: `${pct}%` }} className={`h-full rounded-full ${b.color}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full Filterable Transaction History */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" /> Transaction History (Simulated)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {filteredTx.length} of {state.transactions.length} transactions
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              placeholder="Filter merchant, ID, or category…"
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs font-medium bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/12 dark:border-white/10"
            />
          </div>
        </div>

        {/* Category Kind Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "All" },
              { id: "income", label: "Income" },
              { id: "expense", label: "Expense" },
              { id: "transfer", label: "Transfer" },
              { id: "bills", label: "Bills" },
              { id: "savings", label: "Savings" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setTxFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition ${
                txFilter === f.id
                  ? "bg-[#2500D8] text-white"
                  : "bg-[#F5F3FF] dark:bg-white/10 hover:bg-[#4100FF]/20"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* List */}
        {filteredTx.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No transactions match this filter. Try switching to “All”.
          </div>
        ) : (
          <div className="divide-y divide-black/5 dark:divide-white/10">
            {filteredTx.map((tx) => (
              <div key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center ${
                      tx.isCredit
                        ? "bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]"
                        : "bg-[#4100FF]/12 dark:bg-white/10 text-[#2500D8] dark:text-white"
                    }`}
                  >
                    {tx.isCredit ? (
                      <ArrowDownLeft className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold truncate">{tx.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                      <span>{tx.merchant}</span>
                      <span>·</span>
                      <span className="font-mono text-[11px]">{tx.id}</span>
                      <span className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[10px] font-bold">
                        {tx.channel}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className={`text-sm font-extrabold ${
                      tx.isCredit ? "text-emerald-500" : ""
                    }`}
                  >
                    {tx.isCredit ? "+" : "–"}
                    {formatBDT(tx.amount, hide)}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">{tx.category}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
