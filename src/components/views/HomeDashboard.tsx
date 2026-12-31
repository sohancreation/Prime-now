"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDownLeft,
  QrCode,
  Send,
  Users,
  Bot,
  Laugh,
  Sparkles,
  ShieldCheck,
  Flame,
  PiggyBank,
  Plus,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { DAILY_TIPS } from "@/lib/demoData";
import { formatBDT } from "@/lib/aiEngine";

export function HomeDashboard() {
  const { state, metrics, setActiveSection, recordTransaction, showToast } = usePrimeNow();
  const [animatedNum, setAnimatedNum] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);

  const hide = state.settings.hideBalance;
  const isBn = state.settings.language === "bn";

  // Smooth number count-up animation for আজ কত?
  useEffect(() => {
    const target = Math.max(0, metrics.remainingToday);
    let current = 0;
    const steps = 22;
    const inc = target / steps;
    const timer = setInterval(() => {
      current += inc;
      if (current >= target) {
        setAnimatedNum(target);
        clearInterval(timer);
      } else {
        setAnimatedNum(Math.round(current));
      }
    }, 22);
    return () => clearInterval(timer);
  }, [metrics.remainingToday]);

  const spentRatio = Math.min(
    1,
    metrics.dailyLimitStart > 0 ? state.spentToday / metrics.dailyLimitStart : 0
  );
  const ringCircumference = 2 * Math.PI * 56;
  const ringOffset = ringCircumference * (1 - Math.max(0.06, 1 - spentRatio));

  const sajekGoal = state.goals[0];
  const sajekPct = sajekGoal ? Math.min(100, Math.round((sajekGoal.saved / sajekGoal.target) * 100)) : 70;

  const quickSpendSim = (amt: number, label: string) => {
    recordTransaction({
      title: label,
      merchant: amt === 90 ? "Campus Tong & Snacks" : "Dhanmondi Hangout",
      amount: amt,
      isCredit: false,
      category: amt === 90 ? "Tea & Snacks" : "Food & Dining",
      kind: "expense",
      channel: "Bangla QR",
    });
    const newTomorrow = Math.max(
      0,
      Math.round((metrics.remainingSpendPool - amt) / Math.max(1, state.budget.remainingDays - 1))
    );
    showToast(
      `Spent ৳${amt} (Simulated)`,
      `Tomorrow's আজ কত? smoothly adjusted to ৳${newTomorrow}/day — no scolding!`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Grid: Dominant আজ কত? Card + Account Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* HERO: আজ কত? Card */}
        <div className="xl:col-span-7 prime-gradient rounded-3xl p-6 sm:p-7 text-white relative overflow-hidden shadow-glow">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#78FF38]/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-12 -bottom-24 w-64 h-64 rounded-full bg-[#4100FF]/40 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#78FF38]/40 text-[#78FF38] text-xs font-extrabold tracking-wide mb-3">
                <Sparkles className="w-3.5 h-3.5" /> ONE NUMBER FOR TODAY · {state.budget.remainingDays} DAYS LEFT
              </div>

              <div className="font-bn text-2xl sm:text-3xl font-bold text-white/90">আজ কত?</div>

              <div className="flex items-baseline gap-3 mt-1">
                <motion.div
                  key={metrics.remainingToday}
                  initial={{ scale: 0.92 }}
                  animate={{ scale: 1 }}
                  className="text-6xl sm:text-7xl font-extrabold tracking-tight text-[#78FF38] leading-none"
                >
                  {hide ? "৳•••" : `৳${animatedNum.toLocaleString("en-IN")}`}
                </motion.div>
                <span className="text-sm font-bold text-white/80">
                  {metrics.remainingToday >= 0 ? "safe to spend today" : "over today's limit"}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-white/75 mt-3 max-w-md leading-relaxed">
                {isBn
                  ? "ভাড়া, বিল আর সাজেক ফান্ড আলাদা রাখা আছে। আজকের টাকাটা নিশ্চিন্তে খরচ করো!"
                  : `Rent (${formatBDT(state.budget.rentAndMess, hide)}), Wi-Fi (${formatBDT(state.budget.phoneAndWifi, hide)}) & savings (${formatBDT(state.budget.savingsAllocation, hide)}) are already protected.`}
              </p>

              {/* Dynamic Interactive Simulator Buttons */}
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  onClick={() => quickSpendSim(90, "Cha & Rickshaw (Demo)")}
                  className="px-3.5 py-2 rounded-xl bg-[#78FF38] text-[#0D0924] text-xs font-extrabold hover:brightness-105 transition shadow-limeglow"
                >
                  Try Spend ৳90
                </button>
                <button
                  onClick={() => quickSpendSim(400, "Friends Burger Treat (Demo)")}
                  className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold transition"
                >
                  Try Spend ৳400
                </button>
                <button
                  onClick={() => setActiveSection("aaj-koto")}
                  className="px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 border border-white/15 text-[#78FF38] text-xs font-bold inline-flex items-center gap-1 transition"
                >
                  Adjust Plan <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Animated Circular Daily Ring */}
            <div className="flex flex-col items-center justify-center shrink-0 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 132 132">
                  <circle
                    cx="66"
                    cy="66"
                    r="56"
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="66"
                    cy="66"
                    r="56"
                    fill="none"
                    stroke={metrics.remainingToday < 0 ? "#FF5C7A" : "#78FF38"}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.75, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="text-[10px] uppercase font-bold text-white/70">Tomorrow</div>
                  <div className="text-xl font-extrabold text-white">
                    {formatBDT(metrics.tomorrowLimit, hide)}
                  </div>
                  <div className="text-[10px] text-[#78FF38] font-bold">per day</div>
                </div>
              </div>
              <div className="text-[11px] font-semibold text-white/80 mt-2">
                Spent today: <strong className="text-white">{formatBDT(state.spentToday, hide)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: 4 Key Live Balance & Protection Cards */}
        <div className="xl:col-span-5 grid grid-cols-2 gap-3.5">
          <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Balance</span>
              <span className="w-8 h-8 rounded-xl bg-[#4100FF]/12 dark:bg-[#4100FF]/25 text-[#2500D8] dark:text-[#78FF38] flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {formatBDT(metrics.totalBalance, hide)}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-[#78FF38] font-bold mt-1">
                Backed by Prime Bank licence
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Protected Money</span>
              <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-[#78FF38] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {formatBDT(metrics.protectedTotal, hide)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1">
                Rent + Wi-Fi + Flexi DPS
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Monthly Spend Pool</span>
              <span className="w-8 h-8 rounded-xl bg-[#4100FF]/12 text-[#4100FF] dark:text-indigo-300 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {formatBDT(metrics.remainingSpendPool, hide)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1">
                Across {state.budget.remainingDays} days remaining
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveSection("savings")}
            className="glass-card rounded-3xl p-5 flex flex-col justify-between text-left hover:border-[#78FF38] transition group"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Sajek Goal</span>
              <span className="w-8 h-8 rounded-xl bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38] flex items-center justify-center">
                <PiggyBank className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3 w-full">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold">{sajekPct}%</span>
                <span className="text-xs font-bold text-[#4100FF] dark:text-[#78FF38]">
                  {formatBDT(sajekGoal?.saved ?? 4200, hide)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 mt-2 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#78FF38]"
                  style={{ width: `${sajekPct}%` }}
                />
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Quick Action Bar (bKash Simplicity × Revolut Polish) */}
      <div className="glass-card rounded-3xl p-4">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {[
            { id: "transfer" as const, label: "Send Money", bn: "টাকা পাঠান", icon: Send, accent: "bg-[#2500D8] text-white" },
            { id: "payments" as const, label: "Bangla QR", bn: "বাংলা QR", icon: QrCode, accent: "bg-[#78FF38] text-[#0D0924]" },
            { id: "transfer" as const, label: "Add Money", bn: "অ্যাড মানি", icon: Plus, accent: "bg-[#4100FF]/15 text-[#2500D8] dark:text-[#78FF38]" },
            { id: "split" as const, label: "Split NOW", bn: "বিল স্প্লিট", icon: Users, accent: "bg-[#4100FF]/15 text-[#2500D8] dark:text-[#78FF38]" },
            { id: "ai" as const, label: "PRIME AI", bn: "ভয়েস লগ", icon: Bot, accent: "bg-[#4100FF]/15 text-[#2500D8] dark:text-[#78FF38]" },
            { id: "memes" as const, label: "NOW MEMES", bn: "মিম কার্ড", icon: Laugh, accent: "bg-pink-500/15 text-pink-600 dark:text-pink-400" },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                onClick={() => setActiveSection(act.id)}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-[#F5F3FF] dark:hover:bg-white/5 transition group"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${act.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-xs font-extrabold">{isBn ? act.bn : act.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lower Split: Recent Activity + Daily Tip / Streak / Meme Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Transactions */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold">Recent Activity</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulated student transactions · live balance updates
              </p>
            </div>
            <button
              onClick={() => setActiveSection("insights")}
              className="text-xs font-extrabold text-[#4100FF] dark:text-[#78FF38] hover:underline"
            >
              View All &amp; Filters →
            </button>
          </div>

          <div className="space-y-2.5">
            {state.transactions.slice(0, 6).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F3FF]/70 dark:bg-white/5 hover:bg-[#F5F3FF] dark:hover:bg-white/10 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.isCredit
                        ? "bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]"
                        : "bg-[#4100FF]/12 text-[#2500D8] dark:text-indigo-300"
                    }`}
                  >
                    {tx.isCredit ? (
                      <ArrowDownLeft className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{tx.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {tx.merchant} · <span className="font-semibold">{tx.channel}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <div
                    className={`text-sm font-extrabold ${
                      tx.isCredit ? "text-emerald-600 dark:text-[#78FF38]" : ""
                    }`}
                  >
                    {tx.isCredit ? "+" : "–"}
                    {formatBDT(tx.amount, hide)}
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold">{tx.category}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Widgets: Daily Tip + Streak + Contextual Gen Z Meme */}
        <div className="lg:col-span-5 space-y-4">
          {/* Daily Tip */}
          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#4100FF] dark:text-[#78FF38]">
                💡 Daily Money Tip · {DAILY_TIPS[tipIdx].tag}
              </span>
              <button
                onClick={() => setTipIdx((tipIdx + 1) % DAILY_TIPS.length)}
                className="text-xs font-bold text-slate-500 hover:text-[#4100FF] dark:hover:text-[#78FF38]"
              >
                Next tip →
              </button>
            </div>
            <p className={`text-sm leading-relaxed font-medium ${isBn ? "font-bn" : ""}`}>
              {isBn ? DAILY_TIPS[tipIdx].bn : DAILY_TIPS[tipIdx].en}
            </p>
          </div>

          {/* Duolingo-Style Streak Banner */}
          <button
            onClick={() => setActiveSection("rewards")}
            className="w-full rounded-3xl bg-[#151036] text-white p-5 border border-[#78FF38]/30 flex items-center justify-between text-left hover:border-[#78FF38] transition"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#78FF38] text-[#0D0924] flex items-center justify-center shadow-limeglow">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#78FF38]">
                  {state.streakDays}-DAY CONSISTENCY STREAK
                </div>
                <div className="text-base font-extrabold mt-0.5">Level 3 · Smart Spender</div>
                <div className="text-xs text-white/70">{state.xp} XP · 360 XP to Savings Master</div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#78FF38]" />
          </button>

          {/* Contextual Meme Pulse */}
          <div className="rounded-3xl bg-gradient-to-br from-[#2500D8] to-[#0D0924] text-white p-5 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#78FF38]">
                NOW MEMES · LIVE PULSE
              </span>
              <button
                onClick={() => setActiveSection("memes")}
                className="text-xs font-bold text-[#78FF38] hover:underline"
              >
                Open Meme Studio →
              </button>
            </div>
            <p className="font-bn text-lg font-bold leading-snug">
              {state.spentToday > metrics.dailyLimitStart
                ? "“আজকে বেশি খরচ হয়ে গেছে… কিন্তু চিন্তা নাই, Prime NOW কালকের প্ল্যান অ্যাডজাস্ট করে দিয়েছে!”"
                : "“মাসের ৫ তারিখ: কোটিপতি 😎 · Prime NOW থাকলে ৩০ তারিখেও মা-কে বলবে: টাকা লাগবে না, এমনি ফোন দিলাম!”"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
