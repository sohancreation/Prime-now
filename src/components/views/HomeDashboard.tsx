"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  Flame,
  ChevronRight,
  X,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { DAILY_TIPS } from "@/lib/demoData";
import { formatBDT } from "@/lib/aiEngine";
import { NavSection } from "@/types";

export function HomeDashboard() {
  const { state, metrics, setActiveSection, recordTransaction, showToast } = usePrimeNow();
  const [animatedNum, setAnimatedNum] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [storyModal, setStoryModal] = useState<null | "reel" | "vibe" | "score" | "meme">(null);
  const [reelScene, setReelScene] = useState(0);
  const [memeLikes, setMemeLikes] = useState(214);

  const hide = state.settings.hideBalance;
  const isBn = state.settings.language === "bn";

  // Smooth count-up animation for আজ কত?
  useEffect(() => {
    const target = Math.max(0, metrics.remainingToday);
    let current = 0;
    const steps = 18;
    const inc = target / steps;
    const timer = setInterval(() => {
      current += inc;
      if (current >= target) {
        setAnimatedNum(target);
        clearInterval(timer);
      } else {
        setAnimatedNum(Math.round(current));
      }
    }, 20);
    return () => clearInterval(timer);
  }, [metrics.remainingToday]);

  const spentRatio = Math.min(
    1,
    metrics.dailyLimitStart > 0 ? state.spentToday / metrics.dailyLimitStart : 0
  );
  const ringCircumference = 2 * Math.PI * 38;
  const ringOffset = ringCircumference * (1 - Math.max(0.08, 1 - spentRatio));

  const sajekGoal = state.goals[0];
  const sajekPct = sajekGoal ? Math.min(100, Math.round((sajekGoal.saved / sajekGoal.target) * 100)) : 70;

  // Dynamic Gen Z Vibe Pill based on live daily spend
  const vibeBadge =
    state.spentToday === 0
      ? "✨ MAIN CHARACTER ERA"
      : state.spentToday <= metrics.dailyLimitStart
      ? "😎 SMOOTH OPERATOR"
      : "💅 TREAT YOURSELF ERA";

  // Live Monthly Financial Progress Score (0–100) — non-penalizing!
  const consistencyScore = state.spentToday <= metrics.dailyLimitStart ? 92 : 78;
  const savingsScore = Math.min(100, Math.max(60, sajekPct + 14));
  const adherenceScore = state.budget.rentAndMess > 0 ? 94 : 75;
  const txRegularityScore = Math.min(100, 68 + state.transactions.length * 2);
  const progressScore = Math.round(
    (consistencyScore + savingsScore + adherenceScore + txRegularityScore) / 4
  );

  const quickStickerSpend = (amt: number, title: string, merchant: string, emoji: string) => {
    recordTransaction({
      title,
      merchant,
      amount: amt,
      isCredit: false,
      category: amt === 60 ? "Transport" : amt >= 180 ? "Food & Dining" : "Tea & Snacks",
      kind: "expense",
      channel: "Bangla QR",
    });
    const newTomorrow = Math.max(
      0,
      Math.round((metrics.remainingSpendPool - amt) / Math.max(1, state.budget.remainingDays - 1))
    );
    showToast(
      `${emoji} Logged ৳${amt} (${title})`,
      `No guilt! Tomorrow's আজ কত? is now ৳${newTomorrow}/day.`
    );
  };

  return (
    <div className="space-y-4">
      {/* 1. INSTAGRAM-STYLE GEN Z STORY RINGS */}
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {[
          { id: "reel", label: "30s Reel 🎬", emoji: "🎬", onClick: () => { setReelScene(0); setStoryModal("reel"); } },
          { id: "vibe", label: "Vibe Check", emoji: "✨", onClick: () => setStoryModal("vibe") },
          { id: "score", label: `Score ${progressScore}`, emoji: "⚡", onClick: () => setStoryModal("score") },
          { id: "meme", label: "Meme ☕", emoji: "😂", onClick: () => setStoryModal("meme") },
          { id: "wrapped", label: "Wrapped", emoji: "🎧", onClick: () => setActiveSection("memes") },
          { id: "sajek", label: `Sajek ${sajekPct}%`, emoji: "⛰️", onClick: () => setActiveSection("savings") },
        ].map((st) => (
          <motion.button
            whileTap={{ scale: 0.92 }}
            key={st.id}
            onClick={st.onClick}
            className="flex flex-col items-center gap-1 shrink-0"
          >
            <div className="w-[58px] h-[58px] rounded-full p-[2.5px] story-ring">
              <div className="w-full h-full rounded-full bg-[#F5F3FF] dark:bg-[#0D0924] flex items-center justify-center text-2xl border-2 border-[#F5F3FF] dark:border-[#0B0720]">
                {st.emoji}
              </div>
            </div>
            <span className="text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
              {st.label}
            </span>
          </motion.button>
        ))}
      </div>

      {/* 2. HERO: আজ কত? ONE NUMBER FOR TODAY (GEN Z MOBILE CARD) */}
      <div className="prime-gradient rounded-[30px] p-5 text-white relative overflow-hidden shadow-glow">
        <div className="absolute -right-14 -top-14 w-44 h-44 rounded-full bg-[#78FF38]/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-16 w-40 h-40 rounded-full bg-[#FF3B9A]/25 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3.5">
          {/* Top Vibe Pill + Remaining Days */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 border border-[#78FF38]/40 text-[#78FF38] text-[10px] font-extrabold tracking-wide">
              {vibeBadge}
            </span>
            <button
              onClick={() => setActiveSection("aaj-koto")}
              className="text-[11px] font-extrabold text-white/80 hover:text-[#78FF38] flex items-center gap-0.5"
            >
              {state.budget.remainingDays}d left <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Dominant আজ কত? Number + Mini Progress Ring */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-bn text-xl font-bold text-white/90 leading-none">
                {isBn ? "আজ কত? (নিরাপদ খরচ)" : "আজ কত?"}
              </div>
              <motion.div
                key={metrics.remainingToday}
                initial={{ scale: 0.92, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-[52px] font-extrabold tracking-tight leading-none text-[#78FF38] mt-1"
              >
                {hide ? "৳•••" : `৳${animatedNum.toLocaleString("en-IN")}`}
              </motion.div>
              <div className="text-[11px] text-white/85 font-bn font-semibold mt-1.5 leading-snug">
                {metrics.remainingToday >= 0
                  ? "জানতে হয়, আজ কত খরচ করা উচিত ✨"
                  : `৳${Math.abs(metrics.remainingToday)} over today · এবার হিসাব করেই চলি!`}
              </div>
              <div className="text-[10px] font-extrabold text-white/70 mt-0.5">
                Spend Smart. Save Better. Live Freely.
              </div>
            </div>

            {/* Compact Circular Ring */}
            <div className="relative w-[92px] h-[92px] flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 92 92">
                <circle
                  cx="46"
                  cy="46"
                  r="38"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="8"
                  fill="none"
                />
                <motion.circle
                  cx="46"
                  cy="46"
                  r="38"
                  stroke="#78FF38"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.6 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
                <span className="text-[8px] font-extrabold uppercase text-white/65">TOMORROW</span>
                <span className="text-sm font-extrabold text-white">
                  {formatBDT(metrics.tomorrowLimit, hide)}
                </span>
                <span className="text-[8px] text-[#78FF38] font-bold">/day</span>
              </div>
            </div>
          </div>

          {/* 1-Tap Gen Z Dhaka Quick-Spend Stickers */}
          <div className="pt-1">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-white/65 mb-1.5">
              Tap to simulate a quick spend (watch ৳ update live!)
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { amt: 40, label: "Cha", emoji: "☕", merchant: "Campus Cha Tong" },
                { amt: 60, label: "Rickshaw", emoji: "🛺", merchant: "Campus Gate" },
                { amt: 90, label: "Snacks", emoji: "🥟", merchant: "Canteen Adda" },
                { amt: 400, label: "Treat", emoji: "🍔", merchant: "Dhanmondi Café" },
              ].map((s) => (
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  key={s.label}
                  onClick={() => quickStickerSpend(s.amt, `${s.label} Spend`, s.merchant, s.emoji)}
                  className="py-2 px-1 rounded-2xl bg-white/15 hover:bg-[#78FF38] hover:text-[#0D0924] border border-white/20 transition flex flex-col items-center leading-tight"
                >
                  <span className="text-sm">{s.emoji}</span>
                  <span className="text-[10px] font-extrabold mt-0.5">৳{s.amt}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. 2x2 SQUISHY BALANCE & GOAL TILES */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="glass-card rounded-[22px] p-3.5">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Balance
          </div>
          <div className="text-xl font-extrabold mt-0.5">{formatBDT(metrics.totalBalance, hide)}</div>
          <div className="text-[10px] font-bold text-[#11691C] dark:text-[#78FF38] mt-0.5">
            Prime Bank licence 🛡️
          </div>
        </div>

        <div className="glass-card rounded-[22px] p-3.5">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Protected 🔒
          </div>
          <div className="text-xl font-extrabold mt-0.5">{formatBDT(metrics.protectedTotal, hide)}</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
            Rent + Wi-Fi + DPS
          </div>
        </div>

        <div className="glass-card rounded-[22px] p-3.5">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Spend Pool
          </div>
          <div className="text-xl font-extrabold mt-0.5 text-[#2500D8] dark:text-[#78FF38]">
            {formatBDT(metrics.remainingSpendPool, hide)}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
            Spent today: {formatBDT(state.spentToday, hide)}
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setActiveSection("savings")}
          className="glass-card rounded-[22px] p-3.5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sajek ⛰️
            </span>
            <span className="text-[11px] font-extrabold text-[#11691C] dark:text-[#78FF38]">
              {sajekPct}%
            </span>
          </div>
          <div className="text-xl font-extrabold mt-0.5">{formatBDT(sajekGoal?.saved ?? 4200, hide)}</div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 mt-1.5 overflow-hidden">
            <div style={{ width: `${sajekPct}%` }} className="h-full bg-[#78FF38] rounded-full" />
          </div>
        </motion.button>
      </div>

      {/* 4. APPNOW 4x2 MODULAR SUPER-APP GRID */}
      <div className="glass-card rounded-[26px] p-3.5">
        <div className="flex items-center justify-between px-1 mb-2.5">
          <span className="text-xs font-extrabold">AppNow Quick Actions ⚡</span>
          <span className="text-[10px] font-bold text-[#4100FF] dark:text-[#78FF38]">Zero Fees</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: "transfer" as NavSection, label: "Send", emoji: "💸" },
            { id: "payments" as NavSection, label: "QR/Bills", emoji: "📲" },
            { id: "cards" as NavSection, label: "Card", emoji: "💳" },
            { id: "savings" as NavSection, label: "Savings", emoji: "⛰️" },
            { id: "split" as NavSection, label: "Split", emoji: "🤝" },
            { id: "ai" as NavSection, label: "PRIME AI", emoji: "🤖" },
            { id: "memes" as NavSection, label: "Memes", emoji: "😂" },
            { id: "insights" as NavSection, label: "Charts", emoji: "📊" },
          ].map((act) => (
            <motion.button
              whileTap={{ scale: 0.92 }}
              key={act.id}
              onClick={() => setActiveSection(act.id)}
              className="py-2.5 px-1 rounded-2xl bg-[#F5F3FF] dark:bg-white/10 text-[#0D0924] dark:text-white hover:bg-[#4100FF]/15 dark:hover:bg-white/15 flex flex-col items-center gap-1 transition"
            >
              <span className="text-xl">{act.emoji}</span>
              <span className="text-[10px] font-extrabold">{act.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* 5. MONTHLY FINANCIAL PROGRESS SCORE BANNER (Tied to Slide 10!) */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => setStoryModal("score")}
        className="w-full rounded-[24px] bg-gradient-to-r from-[#1A1047] via-[#2500D8] to-[#114222] p-4 text-white text-left flex items-center justify-between gap-3 border border-[#78FF38]/35 shadow-md"
      >
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#78FF38] uppercase tracking-wider">
            <TrendingUp className="w-3 h-3" /> MONTHLY PROGRESS SCORE
          </div>
          <div className="text-sm font-extrabold">
            {progressScore}/100 · Smart Spender 🔥
          </div>
          <div className="text-[10px] text-white/75">
            Fair habits score · Zero penalty for irregular income
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-lg flex items-center justify-center shrink-0">
          {progressScore}
        </div>
      </motion.button>

      {/* 6. GEN Z MEME PULSE CARD */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => setActiveSection("memes")}
        className="w-full rounded-[24px] bg-gradient-to-br from-[#FF3B9A]/20 via-[#4100FF]/18 to-[#78FF38]/15 dark:from-[#FF3B9A]/20 dark:via-[#2500D8]/40 dark:to-[#0D0924] border border-[#FF3B9A]/30 p-4 text-left space-y-1.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FF3B9A] text-white">
            NOW MEMES · LIVE VIBE
          </span>
          <span className="text-[10px] font-extrabold text-[#2500D8] dark:text-[#78FF38]">
            Open Studio →
          </span>
        </div>
        <p className="font-bn text-sm font-bold leading-snug">
          “মাসের ৫ তারিখ: আজ সব আমার! 😎 → ২৫ তারিখ: টাকা শেষ কেন? 😭 → Prime NOW থাকলে: এবার হিসাব করেই চলি! 💚”
        </p>
      </motion.button>

      {/* 7. DAILY TIP MINI PILL */}
      <div className="glass-card rounded-[22px] p-3.5 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold text-[#4100FF] dark:text-[#78FF38] uppercase">
            💡 {DAILY_TIPS[tipIdx].tag}
          </span>
          <button
            onClick={() => setTipIdx((i) => (i + 1) % DAILY_TIPS.length)}
            className="text-[10px] font-extrabold text-slate-400 hover:text-[#78FF38]"
          >
            Next tip →
          </button>
        </div>
        <p className={`text-xs leading-relaxed ${isBn ? "font-bn" : ""}`}>
          {isBn ? DAILY_TIPS[tipIdx].bn : DAILY_TIPS[tipIdx].en}
        </p>
      </div>

      {/* 8. RECENT ACTIVITY FEED */}
      <div className="glass-card rounded-[24px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold">Recent Activity</h2>
          <button
            onClick={() => setActiveSection("insights")}
            className="text-[11px] font-extrabold text-[#4100FF] dark:text-[#78FF38]"
          >
            See all →
          </button>
        </div>
        <div className="space-y-2">
          {state.transactions.slice(0, 4).map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-[#F5F3FF] dark:bg-white/5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                    tx.isCredit
                      ? "bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]"
                      : "bg-[#4100FF]/12 dark:bg-white/10 text-[#2500D8] dark:text-white"
                  }`}
                >
                  {tx.isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">{tx.title}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {tx.merchant} · {tx.channel}
                  </div>
                </div>
              </div>
              <div
                className={`text-xs font-extrabold shrink-0 ${
                  tx.isCredit ? "text-emerald-600 dark:text-[#78FF38]" : ""
                }`}
              >
                {tx.isCredit ? "+" : "–"}
                {formatBDT(tx.amount, hide)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* INTERACTIVE STORY OVERLAY MODALS (Vibe Check / Monthly Progress Score / Daily Meme) */}
      <AnimatePresence>
        {storyModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-[370px] rounded-[32px] prime-gradient text-white p-6 border border-[#78FF38]/40 shadow-2xl space-y-5 relative"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#78FF38] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> APPNOW STORY
                </span>
                <button
                  onClick={() => setStoryModal(null)}
                  className="p-1.5 rounded-full bg-white/15"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {storyModal === "reel" && (() => {
                const scenes = [
                  {
                    time: "SCENE 1 · 0–4s · THE RICH ERA",
                    emoji: "💸",
                    bn: "মাসের ৫ তারিখ… “আজ সব আমার!”",
                    en: "৳10,000 credited! Coffee, treats, online shopping — energetic beat!",
                    cta: null,
                  },
                  {
                    time: "SCENE 2 · 4–9s · REALITY CHECK",
                    emoji: "🎻",
                    bn: "মাসের ২৫ তারিখ… “ভাই, মাস শেষ হওয়ার আগেই টাকা শেষ কেন?”",
                    en: "Calendar flips 5 → 25. Wallet empty. Music stops — dramatic sad violin.",
                    cta: null,
                  },
                  {
                    time: "SCENE 3 · 9–14s · THE SOLUTION",
                    emoji: "⚡",
                    bn: "আজ কত? ৳133 — জানতে হয়, আজ কত খরচ করা উচিত।",
                    en: "Prime NOW turns your monthly money into one crystal-clear daily number.",
                    cta: { label: "Open আজ কত? Engine →", nav: "aaj-koto" as NavSection },
                  },
                  {
                    time: "SCENE 4 · 14–23s · SMART MONEY",
                    emoji: "🤖",
                    bn: "“Cha 40 taka.” → PRIME AI + Analytics + Savings + NOW MEMES",
                    en: "Spend Smart. Save Better. Live Freely.",
                    cta: { label: "Try Voice AI (“Cha 40 taka”) →", nav: "ai" as NavSection },
                  },
                  {
                    time: "SCENE 5 · 23–27s · THE PAYOFF",
                    emoji: "😎",
                    bn: "বন্ধু: “দোস্ত, টাকা আছে তো?” → “এবার হিসাব করেই চলি!”",
                    en: "Zero month-end stress. Shows phone confidently. Everyone laughs!",
                    cta: { label: "Open NOW MEMES →", nav: "memes" as NavSection },
                  },
                  {
                    time: "SCENE 6 · 27–30s · BRAND ENDING",
                    emoji: "💜",
                    bn: "Prime NOW. আজ কত? জানো নিজের মতো।",
                    en: "Know your money. Own your month. YOU BE YOU.",
                    cta: null,
                  },
                ];
                const sc = scenes[reelScene];
                return (
                  <div className="space-y-4 text-center py-1">
                    <div className="flex gap-1">
                      {scenes.map((_, i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full ${
                            i <= reelScene ? "bg-[#78FF38]" : "bg-white/20"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[10px] font-extrabold text-[#78FF38] tracking-wider">
                      {sc.time}
                    </div>
                    <div className="text-4xl">{sc.emoji}</div>
                    <div className="font-bn text-lg font-bold leading-snug">{sc.bn}</div>
                    <p className="text-xs text-white/80 leading-relaxed">{sc.en}</p>
                    {sc.cta && (
                      <button
                        onClick={() => {
                          setStoryModal(null);
                          setActiveSection(sc.cta!.nav);
                        }}
                        className="w-full py-2.5 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xs"
                      >
                        {sc.cta.label}
                      </button>
                    )}
                    <div className="flex gap-2 pt-1">
                      <button
                        disabled={reelScene === 0}
                        onClick={() => setReelScene((s) => Math.max(0, s - 1))}
                        className="flex-1 py-2 rounded-xl bg-white/15 disabled:opacity-35 text-xs font-extrabold"
                      >
                        ← Prev
                      </button>
                      <button
                        onClick={() =>
                          reelScene < scenes.length - 1
                            ? setReelScene((s) => s + 1)
                            : setStoryModal(null)
                        }
                        className="flex-1 py-2 rounded-xl bg-white/20 text-xs font-extrabold"
                      >
                        {reelScene < scenes.length - 1 ? "Next Scene →" : "Finish ✓"}
                      </button>
                    </div>
                  </div>
                );
              })()}

              {storyModal === "vibe" && (
                <div className="space-y-4 text-center py-2">
                  <div className="text-4xl">✨</div>
                  <div className="font-bn text-2xl font-bold">আজকের বাজেট ভাইব</div>
                  <div className="text-5xl font-extrabold text-[#78FF38]">
                    {formatBDT(Math.max(0, metrics.remainingToday), hide)}
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed">
                    Rent (৳{state.budget.rentAndMess.toLocaleString()}), Wi-Fi (৳{state.budget.phoneAndWifi.toLocaleString()}), and Sajek DPS (৳{state.budget.savingsAllocation.toLocaleString()}) are safely protected. Spend today guilt-free!
                  </p>
                  <button
                    onClick={() => {
                      setStoryModal(null);
                      setActiveSection("aaj-koto");
                    }}
                    className="w-full py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xs"
                  >
                    Tweak My Monthly Plan →
                  </button>
                </div>
              )}

              {storyModal === "score" && (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-5xl font-extrabold text-[#78FF38]">
                      {progressScore}
                      <span className="text-xl text-white/60">/100</span>
                    </div>
                    <div className="text-sm font-extrabold mt-1">
                      Monthly Financial Progress Score
                    </div>
                    <div className="text-[11px] text-white/75 mt-0.5">
                      Fair habit score · Zero penalty for irregular income
                    </div>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    {[
                      { label: "1. Spending Consistency", val: consistencyScore },
                      { label: "2. Savings Progress", val: savingsScore },
                      { label: "3. Budget Adherence", val: adherenceScore },
                      { label: "4. Regular Transactions", val: txRegularityScore },
                    ].map((p) => (
                      <div key={p.label} className="space-y-1">
                        <div className="flex justify-between font-bold">
                          <span>{p.label}</span>
                          <span className="text-[#78FF38]">{p.val}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                          <div style={{ width: `${p.val}%` }} className="h-full bg-[#78FF38] rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3 text-[11px] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#78FF38] shrink-0" />
                    <span>Opt-in supportive coaching only — never shame-based!</span>
                  </div>
                </div>
              )}

              {storyModal === "meme" && (
                <div className="space-y-4 text-center py-2">
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF3B9A] text-white text-[10px] font-extrabold">
                    <Flame className="w-3 h-3" /> DHAKA MEME OF THE DAY
                  </div>
                  <div className="rounded-2xl bg-black/30 border border-white/15 p-4 font-bn space-y-2">
                    <p className="text-lg font-bold">চা খেতে খেতে একদিন</p>
                    <p className="text-lg font-bold text-[#78FF38]">
                      নিজের ব্যাংক ব্যালেন্সই খেয়ে ফেলব! ☕😭
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setMemeLikes((n) => n + 1)}
                      className="flex-1 py-2.5 rounded-2xl bg-white/15 font-extrabold text-xs"
                    >
                      😂 Relatable ({memeLikes})
                    </button>
                    <button
                      onClick={() => {
                        setStoryModal(null);
                        setActiveSection("memes");
                      }}
                      className="flex-1 py-2.5 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xs"
                    >
                      Make My Own →
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
