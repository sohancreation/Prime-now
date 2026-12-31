"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calculator, ShieldCheck, Sparkles, Sliders, CheckCircle2, Info, PlusCircle } from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { formatBDT } from "@/lib/aiEngine";

export function AajKotoView() {
  const { state, metrics, updateBudget, recordTransaction, showToast } = usePrimeNow();
  const [simSpend, setSimSpend] = useState(90);
  const [quickAddAmt, setQuickAddAmt] = useState("");
  const [quickNote, setQuickNote] = useState("Canteen Cha & Snacks");

  const hide = state.settings.hideBalance;

  const afterSimPool = Math.max(0, metrics.remainingSpendPool - simSpend);
  const nextDays = Math.max(1, state.budget.remainingDays - 1);
  const projectedTomorrow = Math.round(afterSimPool / nextDays);
  const deltaTomorrow = projectedTomorrow - metrics.dailyLimitStart;

  const handleLogQuick = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(quickAddAmt));
    if (!amt || amt <= 0) return;
    recordTransaction({
      title: quickNote || "Daily Expense",
      merchant: "Logged on আজ কত?",
      amount: amt,
      isCredit: false,
      category: "Tea & Snacks",
      kind: "expense",
      channel: "Prime NOW",
    });
    setQuickAddAmt("");
    showToast(`Logged ৳${amt}`, "Today's & tomorrow's safe number updated!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#4100FF] dark:text-[#78FF38]">
            THE CORE ENGINE · AUDITABLE ARITHMETIC
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
            <span className="font-bn text-[#4100FF] dark:text-[#78FF38]">আজ কত?</span> Interactive Budget Engine
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38] text-xs font-extrabold">
          <Calculator className="w-4 h-4" /> Transparent Math · Zero AI Hallucination
        </div>
      </div>

      {/* Main Two-Column Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live Sliders */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-extrabold text-base">
              <Sliders className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" /> Customize Your Monthly Split
            </div>
            <button
              onClick={() =>
                updateBudget({
                  monthlyIncoming: 10000,
                  rentAndMess: 4300,
                  phoneAndWifi: 700,
                  savingsAllocation: 1000,
                  remainingDays: 30,
                })
              }
              className="text-xs font-bold text-[#4100FF] dark:text-[#78FF38] hover:underline"
            >
              Load Nabila&apos;s ৳10k Default
            </button>
          </div>

          {[
            {
              key: "monthlyIncoming" as const,
              label: "Monthly Incoming Money (Allowance / Salary)",
              min: 3000,
              max: 50000,
              step: 500,
              val: state.budget.monthlyIncoming,
              accent: "text-[#2500D8] dark:text-[#78FF38]",
            },
            {
              key: "rentAndMess" as const,
              label: "Protected: Rent & Mess Meals",
              min: 0,
              max: Math.max(10000, Math.round(state.budget.monthlyIncoming * 0.7)),
              step: 100,
              val: state.budget.rentAndMess,
              accent: "text-indigo-600 dark:text-indigo-300",
            },
            {
              key: "phoneAndWifi" as const,
              label: "Protected: Phone, Wi-Fi & Utility Bills",
              min: 0,
              max: 5000,
              step: 50,
              val: state.budget.phoneAndWifi,
              accent: "text-indigo-600 dark:text-indigo-300",
            },
            {
              key: "savingsAllocation" as const,
              label: "Protected: Savings Goal (Now Flexi DPS)",
              min: 0,
              max: Math.max(5000, Math.round(state.budget.monthlyIncoming * 0.5)),
              step: 100,
              val: state.budget.savingsAllocation,
              accent: "text-emerald-600 dark:text-[#78FF38]",
            },
            {
              key: "remainingDays" as const,
              label: "Days Remaining Until Next Allowance / Salary",
              min: 1,
              max: 31,
              step: 1,
              val: state.budget.remainingDays,
              accent: "text-amber-600 dark:text-amber-300",
              isDays: true,
            },
          ].map((s) => (
            <div key={s.key} className="space-y-1.5">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-200">{s.label}</span>
                <span className={`font-extrabold text-base ${s.accent}`}>
                  {s.isDays ? `${s.val} days` : formatBDT(s.val, hide)}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.val}
                onChange={(e) => updateBudget({ [s.key]: Number(e.target.value) })}
                className="w-full h-2 rounded-lg cursor-pointer"
              />
            </div>
          ))}

          {/* Visual Proportion Bar */}
          <div className="pt-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
              Monthly Money Allocation Breakdown
            </div>
            <div className="h-5 rounded-full overflow-hidden flex gap-0.5 bg-slate-200 dark:bg-white/10">
              <div
                style={{ width: `${(state.budget.rentAndMess / Math.max(1, state.budget.monthlyIncoming)) * 100}%` }}
                className="bg-[#4100FF] transition-all duration-300"
                title="Rent & Mess"
              />
              <div
                style={{ width: `${(state.budget.phoneAndWifi / Math.max(1, state.budget.monthlyIncoming)) * 100}%` }}
                className="bg-indigo-400 transition-all duration-300"
                title="Phone & Wi-Fi"
              />
              <div
                style={{ width: `${(state.budget.savingsAllocation / Math.max(1, state.budget.monthlyIncoming)) * 100}%` }}
                className="bg-emerald-500 transition-all duration-300"
                title="Savings"
              />
              <div
                style={{ width: `${(metrics.availableMonthlySpend / Math.max(1, state.budget.monthlyIncoming)) * 100}%` }}
                className="bg-[#78FF38] transition-all duration-300"
                title="Daily Spend Pool"
              />
            </div>
            <div className="flex flex-wrap gap-4 mt-2.5 text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4100FF]" /> Rent ({formatBDT(state.budget.rentAndMess, hide)})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" /> Bills ({formatBDT(state.budget.phoneAndWifi, hide)})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Savings ({formatBDT(state.budget.savingsAllocation, hide)})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#78FF38]" /> Spend Pool ({formatBDT(metrics.availableMonthlySpend, hide)})
              </span>
            </div>
          </div>
        </div>

        {/* Right: Formula Breakdown + Dynamic What-If Simulator + Quick Log */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Result Card */}
          <div className="prime-gradient rounded-3xl p-6 text-white shadow-glow">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#78FF38] flex items-center gap-1.5">
              <Info className="w-4 h-4" /> HOW YOUR NUMBER IS CALCULATED
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white/75">Monthly Incoming</span>
                <span className="font-bold">{formatBDT(state.budget.monthlyIncoming, hide)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">– Protected (Rent, Bills, Savings)</span>
                <span className="font-bold text-indigo-200">– {formatBDT(metrics.protectedTotal, hide)}</span>
              </div>
              <div className="flex justify-between border-t border-white/15 pt-2">
                <span className="font-bold text-[#78FF38]">= Safe Spend Pool</span>
                <span className="font-extrabold text-[#78FF38]">{formatBDT(metrics.availableMonthlySpend, hide)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">÷ {state.budget.remainingDays} days remaining</span>
                <span className="font-bold">= {formatBDT(metrics.dailyLimitStart, hide)} / day</span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-[#78FF38] text-[#0D0924] p-4 flex items-center justify-between">
              <div>
                <div className="font-bn text-lg font-bold">আজ কত? (Remaining Today)</div>
                <div className="text-xs font-bold opacity-80">
                  Spent today: {formatBDT(state.spentToday, hide)}
                </div>
              </div>
              <motion.div
                key={metrics.remainingToday}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="text-4xl font-extrabold"
              >
                {formatBDT(metrics.remainingToday, hide)}
              </motion.div>
            </div>
          </div>

          {/* Interactive What-If Spending Simulator */}
          <div className="glass-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" /> What-If Simulator
              </h3>
              <div className="flex gap-1.5">
                {[90, 200, 400].map((v) => (
                  <button
                    key={v}
                    onClick={() => setSimSpend(v)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition ${
                      simSpend === v
                        ? "bg-[#2500D8] text-white"
                        : "bg-slate-100 dark:bg-white/10"
                    }`}
                  >
                    ৳{v}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Slide to test how today&apos;s spending affects tomorrow — zero guilt, just live math.
            </p>

            <input
              type="range"
              min={0}
              max={1500}
              step={10}
              value={simSpend}
              onChange={(e) => setSimSpend(Number(e.target.value))}
              className="w-full"
            />

            <div className="rounded-2xl bg-[#F5F3FF] dark:bg-[#0D0924] p-4 border border-[#2500D8]/10 dark:border-white/10 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  If you spend <strong>৳{simSpend}</strong> today:
                </div>
                <div className="text-sm font-extrabold mt-1">
                  Tomorrow becomes{" "}
                  <span className="text-[#2500D8] dark:text-[#78FF38] text-lg">
                    ৳{projectedTomorrow}/day
                  </span>
                </div>
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                  deltaTomorrow >= 0
                    ? "bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]"
                    : "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                }`}
              >
                {deltaTomorrow >= 0 ? `+৳${deltaTomorrow}` : `–৳${Math.abs(deltaTomorrow)}`}
              </span>
            </div>

            {/* Quick Log Expense Form */}
            <form onSubmit={handleLogQuick} className="pt-2 border-t border-black/5 dark:border-white/10 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Log a Simulated Expense Right Now
              </div>
              <div className="grid grid-cols-5 gap-2">
                <input
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="Expense note"
                  className="col-span-3 px-3 py-2 rounded-xl text-xs bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10"
                />
                <input
                  type="number"
                  value={quickAddAmt}
                  onChange={(e) => setQuickAddAmt(e.target.value)}
                  placeholder="৳ Amt"
                  className="col-span-2 px-3 py-2 rounded-xl text-xs bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2500D8] hover:bg-[#4100FF] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
              >
                <PlusCircle className="w-4 h-4" /> Log Expense &amp; Recalculate
              </button>
            </form>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
            <ShieldCheck className="w-4 h-4 text-[#78FF38] shrink-0" />
            <span>Emergency? Protected money stays in your same account — unlock in 1 tap anytime.</span>
          </div>
          <div className="hidden">
            <CheckCircle2 />
          </div>
        </div>
      </div>
    </div>
  );
}
