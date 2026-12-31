"use client";

import React, { useMemo } from "react";
import {
  Trophy,
  Flame,
  Star,
  ShieldCheck,
  Award,
  CheckCircle2,
  Lock,
  Sparkles,
  Crown,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { LEADERBOARD_DEMO } from "@/lib/demoData";

const LEVELS = [
  { level: 1, title: "Money Beginner", minXp: 0, maxXp: 499 },
  { level: 2, title: "Budget Explorer", minXp: 500, maxXp: 1199 },
  { level: 3, title: "Smart Spender", minXp: 1200, maxXp: 1999 },
  { level: 4, title: "Savings Master", minXp: 2000, maxXp: 2999 },
  { level: 5, title: "Money Legend", minXp: 3000, maxXp: 5000 },
];

export function RewardsView() {
  const { state, toggleJoinChallenge, progressChallenge, showToast } = usePrimeNow();

  const currentLevel = useMemo(() => {
    return (
      [...LEVELS].reverse().find((l) => state.xp >= l.minXp) ?? LEVELS[0]
    );
  }, [state.xp]);

  const nextLevel = LEVELS.find((l) => l.level === currentLevel.level + 1);
  const xpProgressPct = nextLevel
    ? Math.min(
        100,
        Math.round(((state.xp - currentLevel.minXp) / (nextLevel.minXp - currentLevel.minXp)) * 100)
      )
    : 100;

  // Dynamic live leaderboard sorted by XP
  const leaderboard = useMemo(() => {
    return LEADERBOARD_DEMO.map((entry) =>
      entry.isUser
        ? {
            ...entry,
            xp: state.xp,
            streak: state.streakDays,
            badge: currentLevel.title,
          }
        : entry
    )
      .sort((a, b) => b.xp - a.xp)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [state.xp, state.streakDays, currentLevel.title]);

  const badges = useMemo(() => {
    const hasVoice = state.transactions.some((t) => t.channel === "Voice AI");
    const hasQr = state.transactions.some((t) => t.channel === "Bangla QR");
    const sajekHalf = (state.goals[0]?.saved ?? 0) >= (state.goals[0]?.target ?? 6000) * 0.5;
    const settledSplit = state.transactions.some((t) => t.category === "Friends & Split");

    return [
      {
        id: "b1",
        name: "Day-1 Protector",
        desc: "Protected rent, Wi-Fi & savings before spending",
        unlocked: state.budget.rentAndMess > 0 && state.budget.savingsAllocation > 0,
        emoji: "🛡️",
      },
      {
        id: "b2",
        name: "14-Day Streak Fire",
        desc: "Stayed inside আজ কত? for 2 full weeks",
        unlocked: state.streakDays >= 14,
        emoji: "🔥",
      },
      {
        id: "b3",
        name: "Bangla QR Zero-Fee",
        desc: "Paid merchants with ৳0 cash-out loss",
        unlocked: hasQr,
        emoji: "⚡",
      },
      {
        id: "b4",
        name: "Voice AI Pioneer",
        desc: "Logged an expense via Banglish Voice AI",
        unlocked: hasVoice,
        emoji: "🎙️",
      },
      {
        id: "b5",
        name: "Sajek Halfway Club",
        desc: "Funded 50%+ of your Sajek trip goal",
        unlocked: sajekHalf,
        emoji: "⛰️",
      },
      {
        id: "b6",
        name: "Split NOW Peacemaker",
        desc: "Settled group hangout bills cleanly",
        unlocked: settledSplit,
        emoji: "🤝",
      },
      {
        id: "b7",
        name: "Savings Master Tier",
        desc: "Reach 2,000 XP through consistent habits",
        unlocked: state.xp >= 2000,
        emoji: "💎",
      },
      {
        id: "b8",
        name: "Money Legend",
        desc: "Hit Level 5 (3,000 XP) — campus legend status",
        unlocked: state.xp >= 3000,
        emoji: "👑",
      },
    ];
  }, [state]);

  return (
    <div className="space-y-6">
      {/* Level & Streak Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 prime-gradient rounded-3xl p-6 sm:p-7 text-white relative overflow-hidden shadow-glow">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#78FF38]/20 blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#78FF38]/40 text-[#78FF38] text-xs font-extrabold mb-2">
                  <Trophy className="w-3.5 h-3.5" /> LEVEL {currentLevel.level} OF 5
                </div>
                <h1 className="text-3xl font-extrabold">{currentLevel.title}</h1>
                <p className="text-xs text-white/80 mt-1">
                  Rewards consistency & healthy habits — never high spending!
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold text-[#78FF38]">
                  {state.xp.toLocaleString()} XP
                </div>
                <div className="text-xs text-white/75">
                  {nextLevel
                    ? `${(nextLevel.minXp - state.xp).toLocaleString()} XP to ${nextLevel.title}`
                    : "Maximum Level Reached!"}
                </div>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="space-y-2">
              <div className="h-3.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  style={{ width: `${xpProgressPct}%` }}
                  className="h-full rounded-full bg-[#78FF38] transition-all duration-500"
                />
              </div>
              <div className="grid grid-cols-5 gap-1 pt-1">
                {LEVELS.map((l) => {
                  const reached = state.xp >= l.minXp;
                  return (
                    <div
                      key={l.level}
                      className={`text-[10px] font-bold ${
                        reached ? "text-[#78FF38]" : "text-white/45"
                      }`}
                    >
                      L{l.level}: {l.title.split(" ")[1]}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Streak Card */}
        <div className="lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-extrabold uppercase text-slate-500">Daily Budget Streak</div>
              <div className="text-3xl font-extrabold mt-1 flex items-center gap-2">
                {state.streakDays} Days <Flame className="w-7 h-7 text-amber-500 fill-amber-500" />
              </div>
            </div>
            <button
              onClick={() =>
                showToast("Streak Shield Active 🛡️", "Stay under today's আজ কত? to reach Day 15!")
              }
              className="p-2.5 rounded-2xl bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]"
              title="Streak Shield"
            >
              <ShieldCheck className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
              <div key={idx} className="space-y-1">
                <div
                  className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-extrabold ${
                    idx < 6
                      ? "bg-[#78FF38] text-[#0D0924]"
                      : "bg-[#4100FF]/20 text-[#4100FF] dark:text-[#78FF38] border border-dashed border-[#78FF38]"
                  }`}
                >
                  {idx < 6 ? "✓" : "•"}
                </div>
                <div className="text-[10px] font-bold text-slate-400">{d}</div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Zero debt days for 2 weeks straight. Consistency beats big deposits every time!
          </p>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Award className="w-5 h-5 text-[#4100FF] dark:text-[#78FF38]" /> Achievement Badges
          </h2>
          <span className="text-xs font-extrabold text-[#2500D8] dark:text-[#78FF38]">
            {badges.filter((b) => b.unlocked).length} / {badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl p-4 border transition ${
                b.unlocked
                  ? "bg-[#F5F3FF] dark:bg-white/10 border-[#78FF38]/40"
                  : "bg-slate-100/60 dark:bg-white/5 border-transparent opacity-60"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{b.emoji}</span>
                {b.unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <div className="text-xs font-extrabold">{b.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {b.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Challenges + Demo Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Challenges */}
        <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#4100FF] dark:text-[#78FF38]" /> Weekly Habit Challenges
          </h2>
          <div className="space-y-3">
            {state.challenges.map((ch) => {
              const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl bg-[#F5F3FF] dark:bg-white/5 p-4 border border-[#2500D8]/10 dark:border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold">{ch.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{ch.description}</div>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-amber-500">+{ch.xp} XP</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#4100FF] to-[#78FF38]"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">
                      {ch.progress}/{ch.target} {ch.unit}
                    </span>
                    {!ch.completed ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleJoinChallenge(ch.id)}
                          className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-white dark:bg-white/10"
                        >
                          {ch.joined ? "Joined" : "Join"}
                        </button>
                        <button
                          onClick={() => progressChallenge(ch.id, ch.unit === "৳" ? 150 : 1)}
                          className="text-[11px] font-extrabold px-3 py-1 rounded-lg bg-[#78FF38] text-[#0D0924]"
                        >
                          +Progress
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-extrabold text-emerald-500">Completed ✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fictional Demo Leaderboard */}
        <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" /> Habit Leaderboard (Demo)
            </h2>
            <span className="text-[11px] font-bold text-slate-400">Ranked by Consistency XP</span>
          </div>

          <div className="space-y-2.5">
            {leaderboard.map((u) => (
              <div
                key={u.handle}
                className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 border transition ${
                  u.isUser
                    ? "bg-[#2500D8] text-white border-[#78FF38] shadow-glow"
                    : "bg-[#F5F3FF] dark:bg-white/5 border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                      u.rank === 1
                        ? "bg-[#78FF38] text-[#0D0924]"
                        : u.isUser
                        ? "bg-white/15 text-white"
                        : "bg-black/5 dark:bg-white/10"
                    }`}
                  >
                    #{u.rank}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold flex items-center gap-1.5">
                      {u.name}
                      {u.rank === 1 && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                    </div>
                    <div
                      className={`text-[11px] font-semibold ${
                        u.isUser ? "text-white/75" : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {u.badge} · 🔥 {u.streak}d streak · {u.savedPct}% saved
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`text-sm font-extrabold ${
                      u.isUser ? "text-[#78FF38]" : "text-[#2500D8] dark:text-[#78FF38]"
                    }`}
                  >
                    {u.xp.toLocaleString()} XP
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            Fictional demo leaderboard. Earn XP by logging expenses, saving to goals, or finishing challenges to climb to #1!
          </p>
        </div>
      </div>
    </div>
  );
}
