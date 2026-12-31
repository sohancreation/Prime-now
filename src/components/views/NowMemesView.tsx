"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Laugh,
  Sparkles,
  Download,
  Share2,
  Flame,
  Trophy,
  Wand2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { MEME_TEMPLATES, MemeTemplate } from "@/lib/demoData";
import { formatBDT } from "@/lib/aiEngine";

const QUIZ_QUESTIONS = [
  {
    q: "মাসের ১ তারিখ ৳১০,০০০ ঢোকার পর তোমার প্রথম কাজ কী?",
    options: [
      { label: "ভাড়া আর সাজেক ফান্ড আগে লক করি", type: "The Sajek Strategist" },
      { label: "আগে বন্ধুদের সাথে টং-এ চা আর সিঙ্গারা!", type: "The Cha Enthusiast" },
      { label: "সোজা কাচ্চি ট্রিট — বাকিটা দেখা যাবে!", type: "The Kacchi Connoisseur" },
      { label: "কাউকে না বলে চুপচাপ Flexi DPS-এ ফেলি", type: "The Stealth Millionaire" },
    ],
  },
  {
    q: "বন্ধু বললো: 'দোস্ত ৫০০ টাকা ধার দে, কালকেই ফেরত দিবো।' তুমি কী করো?",
    options: [
      { label: "Split NOW-এ অ্যাড করে রিমাইন্ডার সেট করি", type: "The Sajek Strategist" },
      { label: "চা খাইয়ে মুড ঠিক করে ২০০ দেই", type: "The Cha Enthusiast" },
      { label: "দিয়ে দেই, পরে দুইজন মিলে কাচ্চি খাই", type: "The Kacchi Connoisseur" },
      { label: "বলি 'আমার আজ কত? লিমিট ৳১৩৩ ব্রো!'", type: "The Stealth Millionaire" },
    ],
  },
  {
    q: "মাসের ২৫ তারিখ তোমার ব্যাংক অ্যাকাউন্টের অবস্থা সাধারণত কেমন থাকে?",
    options: [
      { label: "প্রতিদিন ৳১৩৩ মেনে চলাই একদম স্মুথ", type: "The Sajek Strategist" },
      { label: "পকেটে চা খাওয়ার টাকা ঠিকই থাকে ☕", type: "The Cha Enthusiast" },
      { label: "ফুডপান্ডা দেখে দীর্ঘশ্বাস ফেলি 😭", type: "The Kacchi Connoisseur" },
      { label: "মাস শেষেও ৳১,০০০+ এক্সট্রা জমে যায়!", type: "The Stealth Millionaire" },
    ],
  },
  {
    q: "তোমার ড্রিম সেভিংস গোল কোনটা?",
    options: [
      { label: "সাজেক / কক্সবাজার ফ্রেন্ডস ট্রিপ ⛰️", type: "The Sajek Strategist" },
      { label: "ক্যাম্পাস টং-এর ভিআইপি কার্ড ☕", type: "The Cha Enthusiast" },
      { label: "ঢাকার সব বেস্ট ক্যাফে ট্রাই করা 🍔", type: "The Kacchi Connoisseur" },
      { label: "নিজের টাকায় ল্যাপটপ + ইমার্জেন্সি ফান্ড 💻", type: "The Stealth Millionaire" },
    ],
  },
];

function drawMemeToCanvas(template: MemeTemplate, topText: string, bottomText: string, footerStat: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, template.bgGradient[0]);
  grad.addColorStop(1, template.bgGradient[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  // Decorative original geometric glow circles
  ctx.fillStyle = "rgba(120, 255, 56, 0.14)";
  ctx.beginPath();
  ctx.arc(920, 180, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(65, 0, 255, 0.25)";
  ctx.beginPath();
  ctx.arc(160, 880, 240, 0, Math.PI * 2);
  ctx.fill();

  // Inner card border
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 984, 984);

  // Top badge
  ctx.fillStyle = template.accent;
  ctx.fillRect(80, 88, 340, 50);
  ctx.fillStyle = "#0D0924";
  ctx.font = "800 24px Inter, sans-serif";
  ctx.fillText(template.badge, 104, 122);

  // Center visual divider
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(80, 495, 920, 90);
  ctx.fillStyle = "#78FF38";
  ctx.font = "800 32px Inter, sans-serif";
  ctx.fillText("PRIME NOW · আজ কত?", 112, 552);

  // Wrap text helper
  const drawWrapped = (text: string, x: number, y: number, maxW: number, lineH: number, color: string) => {
    ctx.fillStyle = color;
    ctx.font = "800 54px 'Hind Siliguri', Inter, sans-serif";
    const words = text.split(" ");
    let line = "";
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + " ";
      if (ctx.measureText(test).width > maxW && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + " ";
        curY += lineH;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), x, curY);
  };

  drawWrapped(topText, 88, 260, 904, 72, "#FFFFFF");
  drawWrapped(bottomText, 88, 700, 904, 72, "#78FF38");

  // Footer live stat & watermark
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "700 26px Inter, sans-serif";
  ctx.fillText(footerStat, 88, 980);

  return canvas.toDataURL("image/png");
}

export function NowMemesView() {
  const {
    state,
    metrics,
    toggleJoinChallenge,
    progressChallenge,
    setPersonality,
    triggerConfetti,
    showToast,
  } = usePrimeNow();

  const [tab, setTab] = useState<"feed" | "generator" | "wrapped" | "challenges">("feed");
  const [reactions, setReactions] = useState<Record<string, number>>({
    m1: 142,
    m2: 98,
    m3: 215,
    m4: 176,
    motd: 312,
  });

  // Meme Generator state
  const [selectedTpl, setSelectedTpl] = useState<MemeTemplate>(MEME_TEMPLATES[0]);
  const [topCaption, setTopCaption] = useState(MEME_TEMPLATES[0].defaultTop);
  const [bottomCaption, setBottomCaption] = useState(MEME_TEMPLATES[0].defaultBottom);

  // Wrapped state
  const [wrappedSlide, setWrappedSlide] = useState(0);

  // Personality Quiz state
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);
  const [quizOpen, setQuizOpen] = useState(false);

  const stats = useMemo(() => {
    const expenses = state.transactions.filter((t) => !t.isCredit);
    const variableExpenses = expenses.filter(
      (t) => t.category !== "Rent & Mess" && t.category !== "Savings"
    );
    const totalSpent = expenses.reduce((s, t) => s + t.amount, 0);
    const teaSpent = expenses
      .filter((t) => t.category === "Tea & Snacks")
      .reduce((s, t) => s + t.amount, 0);
    const foodSpent = expenses
      .filter((t) => t.category === "Food & Dining" || t.category === "Tea & Snacks")
      .reduce((s, t) => s + t.amount, 0);
    const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
    const sajekGoal = state.goals[0];
    const sajekPct = sajekGoal ? Math.round((sajekGoal.saved / sajekGoal.target) * 100) : 70;
    const priciest = variableExpenses.reduce(
      (max, t) => (t.amount > (max?.amount ?? 0) ? t : max),
      variableExpenses[0]
    );
    return { totalSpent, teaSpent, foodSpent, totalSaved, sajekPct, priciest };
  }, [state.transactions, state.goals]);

  const personalizedMemes = [
    {
      id: "m1",
      tag: "SPENDING ALERT",
      situation: `Food & Tea total: ${formatBDT(stats.foodSpent)}`,
      top: "মাসের ৫ তারিখ: আমি কোটিপতি 😎",
      bottom: "মাসের ২৫ তারিখ: মা, বিকাশ করো! 😭",
      punchline: `With আজ কত? (৳${metrics.dailyLimitStart}/day), Day 25 looks just like Day 5.`,
      gradient: "from-[#2500D8] to-[#0D0924]",
    },
    {
      id: "m2",
      tag: "TEA CULTURE",
      situation: `Campus Tong & Cha logged: ${formatBDT(stats.teaSpent)}`,
      top: "চা খেতে খেতে একদিন",
      bottom: "নিজের ব্যাংক ব্যালেন্সই খেয়ে ফেলব! ☕",
      punchline: "Tip: Skip just ৳10/day of tong snacks → +৳300/mo straight to Sajek!",
      gradient: "from-[#4100FF] to-[#1E0B4B]",
    },
    {
      id: "m3",
      tag: "SAVINGS FLEX",
      situation: `Sajek Trip Goal is ${stats.sajekPct}% funded!`,
      top: "বন্ধুরা: চল সাজেক ঘুরতে যাই! ⛰️",
      bottom: "আমি: Sajek fund already ready! 💚",
      punchline: "Auto-protected via Now Flexi DPS on Day 1.",
      gradient: "from-[#11691C] to-[#0D0924]",
    },
    {
      id: "m4",
      tag: "DAY 30 PLOT TWIST",
      situation: `Protected Rent + Wi-Fi + Savings: ${formatBDT(metrics.protectedTotal)}`,
      top: "মা: হ্যালো, টাকা লাগবে নাকি?",
      bottom: "আমি: না মা, এমনি ফোন দিলাম! 🥹",
      punchline: "The ultimate Prime NOW graduation moment.",
      gradient: "from-[#2500D8] to-[#10391D]",
    },
  ];

  const selectTemplate = (tpl: MemeTemplate) => {
    setSelectedTpl(tpl);
    setTopCaption(tpl.defaultTop);
    setBottomCaption(tpl.defaultBottom);
  };

  const autofillFromStats = () => {
    setTopCaption(`আমার আজ কত? লিমিট ৳${metrics.dailyLimitStart}, সেভিংস ${stats.sajekPct}% ডান 😎`);
    setBottomCaption(`মাসের শেষেও মা-কে বলি: টাকা লাগবে না, এমনি ফোন দিলাম! 💚`);
    showToast("Auto-Filled from Your Live Stats!", "Ready to download or share.");
  };

  const downloadGeneratedMeme = () => {
    const url = drawMemeToCanvas(
      selectedTpl,
      topCaption,
      bottomCaption,
      `Today's আজ কত?: ৳${metrics.dailyLimitStart} · Saved: ${formatBDT(stats.totalSaved)} · #PrimeNOW`
    );
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `prime-now-meme-${selectedTpl.id}.png`;
    a.click();
    showToast("Meme PNG Downloaded! 🎉", "Ready for Instagram Story or Campus Group.");
  };

  const shareMemeText = async (text: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      showToast("Copied to Clipboard!", "Paste into WhatsApp, Messenger, or Reels caption.");
    } catch {
      showToast("Ready to Share!", text);
    }
  };

  const wrappedSlides = [
    {
      kicker: "SLIDE 1 OF 5 · MONTHLY PULSE",
      big: formatBDT(stats.totalSpent),
      title: "Total Money Moved This Cycle",
      desc: `Rent, Wi-Fi & Flexi DPS (${formatBDT(metrics.protectedTotal)}) were safely protected on Day 1 so your lifestyle never broke your hostel budget.`,
      bg: "from-[#2500D8] via-[#4100FF] to-[#0D0924]",
    },
    {
      kicker: "SLIDE 2 OF 5 · TOP OBSESSION",
      big: "☕ Tea & Snacks",
      title: "Your Favourite Spending Category",
      desc: `Between Campus Tong cha, singara, and evening adda, you spent ${formatBDT(stats.foodSpent)} on food & tea. Zero regrets — just smarter pacing!`,
      bg: "from-[#4100FF] via-[#2B0A6B] to-[#0D0924]",
    },
    {
      kicker: "SLIDE 3 OF 5 · BIGGEST SPLURGE",
      big: stats.priciest ? formatBDT(stats.priciest.amount) : "৳320",
      title: stats.priciest ? stats.priciest.title : "Dhanmondi Café Hangout",
      desc: "Most expensive variable hangout — and your আজ কত? engine smoothly recalculated the next morning without a single red warning!",
      bg: "from-[#8A1838] via-[#2B0A6B] to-[#0D0924]",
    },
    {
      kicker: "SLIDE 4 OF 5 · FUTURE YOU",
      big: formatBDT(stats.totalSaved),
      title: "Total Stacked Across Your Goals",
      desc: `Sajek Trip is ${stats.sajekPct}% funded, and your ৳0 Bangla QR payments saved you from painful cash-out fees.`,
      bg: "from-[#11691C] via-[#173B2A] to-[#0D0924]",
    },
    {
      kicker: "SLIDE 5 OF 5 · YOUR MONEY ERA",
      big: state.personality || "The Cha Enthusiast",
      title: "Your Prime NOW Financial Personality",
      desc: `Daily Streak: ${state.streakDays} Days 🔥 · XP: ${state.xp.toLocaleString()} · Ready to flex on Instagram Stories!`,
      bg: "from-[#2500D8] via-[#122645] to-[#0D0924]",
    },
  ];

  const downloadWrappedCard = () => {
    const url = drawMemeToCanvas(
      MEME_TEMPLATES[2],
      `My Prime NOW Wrapped: ${state.personality || "The Cha Enthusiast"}`,
      `Saved ${formatBDT(stats.totalSaved)} · ${state.streakDays}-Day Streak 🔥 · আজ কত? ৳${metrics.dailyLimitStart}`,
      `PRIME NOW · Know your money. Own your month.`
    );
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = "prime-now-wrapped-card.png";
    a.click();
    triggerConfetti();
    showToast("Wrapped Card Downloaded! ✨", "Share your money era on Stories!");
  };

  const handleQuizAnswer = (archetype: string) => {
    const next = [...quizAnswers, archetype];
    if (quizStep + 1 < QUIZ_QUESTIONS.length) {
      setQuizAnswers(next);
      setQuizStep(quizStep + 1);
    } else {
      // Pick most frequent archetype
      const counts: Record<string, number> = {};
      next.forEach((a) => (counts[a] = (counts[a] ?? 0) + 1));
      const winner = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
      setPersonality(winner);
      setQuizOpen(false);
      setQuizStep(0);
      setQuizAnswers([]);
      setWrappedSlide(4);
      triggerConfetti();
      showToast(`You are: ${winner}! 🎉`, "+50 XP awarded & Meme Wrapped updated!");
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="prime-gradient rounded-3xl p-6 text-white relative overflow-hidden shadow-glow">
        <div className="absolute -right-12 -bottom-16 w-64 h-64 rounded-full bg-[#78FF38]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#78FF38]/40 text-[#78FF38] text-xs font-extrabold mb-2">
              <Laugh className="w-3.5 h-3.5" /> VIRAL GEN Z BANKING
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-bn">
              NOW MEMES — টাকা শেষ, হাসি শেষ না!
            </h1>
            <p className="text-sm text-white/80 mt-1">
              Personalized Bangladeshi money memes, 10 original student-life templates, Meme Wrapped, and XP challenges.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 text-xs font-extrabold">
              Personality: <span className="text-[#78FF38]">{state.personality || "The Cha Enthusiast"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "feed" as const, label: "For You & Meme of the Day", icon: Laugh },
          { id: "generator" as const, label: "Meme Generator (10 Templates)", icon: Wand2 },
          { id: "wrapped" as const, label: "Meme Wrapped & Quiz", icon: Sparkles },
          { id: "challenges" as const, label: "Meme Challenges", icon: Trophy },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition ${
                active
                  ? "bg-[#2500D8] text-white shadow-glow"
                  : "glass-card hover:border-[#4100FF]/40"
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-[#78FF38]" : "text-[#4100FF] dark:text-[#78FF38]"}`} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PERSONALIZED MEMES + MEME OF THE DAY */}
      {tab === "feed" && (
        <div className="space-y-5">
          {/* Meme of the Day Spotlight */}
          <div className="rounded-3xl bg-gradient-to-r from-[#2500D8] via-[#4100FF] to-[#11691C] p-6 text-white shadow-glow relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#78FF38] text-[#0D0924] text-[11px] font-extrabold">
                  <Flame className="w-3.5 h-3.5" /> MEME OF THE DAY · DHAKA EDITION
                </span>
                <p className="font-bn text-xl sm:text-2xl font-bold leading-snug">
                  “৳১০,০০০ ক্যাশ-আউট করে ৳১৮৫ চার্জ দেখার পর আমার মুখ: 😐
                  <br />
                  Bangla QR দিয়ে ৳০ ফিতে চা খাওয়ার পর আমার মুখ: 😎☕”
                </p>
                <p className="text-xs text-white/80">
                  Real talk: Skipping cash-out fees once a month buys 9 cups of campus cha!
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setReactions((r) => ({ ...r, motd: (r.motd ?? 312) + 1 }))}
                  className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 font-extrabold text-sm transition"
                >
                  😂 {reactions.motd}
                </button>
                <button
                  onClick={() =>
                    shareMemeText(
                      "৳১০,০০০ ক্যাশ-আউট করে ৳১৮৫ চার্জ না দিয়ে Prime NOW Bangla QR (৳০ ফি)! #PrimeNOW #AajKoto"
                    )
                  }
                  className="px-4 py-2.5 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xs flex items-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          </div>

          {/* Personalized Meme Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {personalizedMemes.map((m) => (
              <div
                key={m.id}
                className={`rounded-3xl bg-gradient-to-br ${m.gradient} p-6 text-white border border-white/15 flex flex-col justify-between space-y-5 shadow-lg`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#78FF38] text-[#0D0924]">
                      {m.tag}
                    </span>
                    <span className="text-[11px] font-bold text-white/75">{m.situation}</span>
                  </div>

                  <div className="rounded-2xl bg-black/25 border border-white/10 p-4 space-y-2.5 font-bn">
                    <p className="text-lg font-bold text-white">{m.top}</p>
                    <div className="h-px bg-white/15" />
                    <p className="text-lg font-bold text-[#78FF38]">{m.bottom}</p>
                  </div>

                  <p className="text-xs text-white/80">{m.punchline}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <button
                    onClick={() => setReactions((r) => ({ ...r, [m.id]: (r[m.id] ?? 100) + 1 }))}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold transition"
                  >
                    😂 Relatable ({reactions[m.id]})
                  </button>
                  <button
                    onClick={() => shareMemeText(`${m.top}\n${m.bottom}\n— via Prime NOW (আজ কত?)`)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#78FF38] hover:text-[#0D0924] text-xs font-extrabold flex items-center gap-1.5 transition"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Copy Meme
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MEME GENERATOR (10 ORIGINAL BANGLADESHI TEMPLATES) */}
      {tab === "generator" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Template Picker & Controls */}
          <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold">10 Student-Life Templates</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  100% original graphics — edit Bangla or English captions live
                </p>
              </div>
              <button
                onClick={autofillFromStats}
                className="px-3 py-1.5 rounded-xl bg-[#4100FF]/12 dark:bg-[#78FF38]/15 text-[#2500D8] dark:text-[#78FF38] text-xs font-extrabold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Use My Stats
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {MEME_TEMPLATES.map((tpl, i) => (
                <button
                  key={tpl.id}
                  onClick={() => selectTemplate(tpl)}
                  className={`p-2.5 rounded-2xl text-left border transition ${
                    selectedTpl.id === tpl.id
                      ? "border-[#78FF38] bg-[#2500D8] text-white"
                      : "border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="text-[10px] font-extrabold opacity-75">#{i + 1} · {tpl.badge}</div>
                  <div className="text-xs font-extrabold mt-0.5 truncate">{tpl.name}</div>
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-extrabold text-slate-500">Top Caption (Bangla / English)</label>
                <input
                  value={topCaption}
                  onChange={(e) => setTopCaption(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm font-bold font-bn bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/15 dark:border-white/15"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold text-slate-500">Bottom Punchline</label>
                <input
                  value={bottomCaption}
                  onChange={(e) => setBottomCaption(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm font-bold font-bn bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/15 dark:border-white/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={downloadGeneratedMeme}
                className="py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition"
              >
                <Download className="w-4 h-4" /> Download PNG
              </button>
              <button
                onClick={() => shareMemeText(`${topCaption}\n${bottomCaption}\n— Made on Prime NOW`)}
                className="py-3 rounded-2xl bg-[#2500D8] text-white font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition"
              >
                <Share2 className="w-4 h-4" /> Copy & Share
              </button>
            </div>
          </div>

          {/* Right: Live Meme Canvas Card Preview */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div
              style={{
                background: `linear-gradient(135deg, ${selectedTpl.bgGradient[0]}, ${selectedTpl.bgGradient[1]})`,
              }}
              className="w-full max-w-md aspect-square rounded-3xl p-7 text-white relative overflow-hidden shadow-2xl border-2 border-white/15 flex flex-col justify-between"
            >
              <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#78FF38]/20 blur-2xl pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between">
                <span
                  style={{ backgroundColor: selectedTpl.accent }}
                  className="text-[#0D0924] text-[11px] font-extrabold px-3 py-1 rounded-full tracking-wider"
                >
                  {selectedTpl.badge}
                </span>
                <span className="text-xs font-extrabold text-white/75">PRIME NOW</span>
              </div>

              <div className="relative z-10 space-y-5 my-auto">
                <p className="font-bn text-2xl sm:text-3xl font-bold leading-snug text-white drop-shadow">
                  {topCaption || "Write your top caption…"}
                </p>

                <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 flex items-center justify-between text-xs font-extrabold">
                  <span className="font-bn text-[#78FF38]">আজ কত? ৳{metrics.dailyLimitStart}</span>
                  <span className="text-white/80">Saved {formatBDT(stats.totalSaved)}</span>
                </div>

                <p className="font-bn text-2xl sm:text-3xl font-bold leading-snug text-[#78FF38] drop-shadow">
                  {bottomCaption || "Write your punchline…"}
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between text-[11px] text-white/70 font-bold border-t border-white/15 pt-3">
                <span>টাকা শেষ, হাসি শেষ না!</span>
                <span>#PrimeNOW · Demo</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MEME WRAPPED & INTERACTIVE PERSONALITY QUIZ */}
      {tab === "wrapped" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Spotify-Wrapped Story Card */}
          <div className="lg:col-span-7">
            <motion.div
              key={wrappedSlide}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-3xl bg-gradient-to-br ${wrappedSlides[wrappedSlide].bg} p-7 sm:p-8 text-white min-h-[380px] flex flex-col justify-between shadow-2xl border border-white/15 relative overflow-hidden`}
            >
              {/* Story Progress Bars */}
              <div className="flex gap-1.5">
                {wrappedSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setWrappedSlide(idx)}
                    className={`h-1.5 flex-1 rounded-full transition ${
                      idx <= wrappedSlide ? "bg-[#78FF38]" : "bg-white/20"
                    }`}
                  />
                ))}
              </div>

              <div className="my-auto py-6 space-y-3">
                <div className="text-xs font-extrabold tracking-widest text-[#78FF38]">
                  {wrappedSlides[wrappedSlide].kicker}
                </div>
                <div className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                  {wrappedSlides[wrappedSlide].big}
                </div>
                <div className="text-lg font-extrabold text-white/95">
                  {wrappedSlides[wrappedSlide].title}
                </div>
                <p className="text-sm text-white/80 max-w-lg leading-relaxed">
                  {wrappedSlides[wrappedSlide].desc}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setWrappedSlide((s) => (s === 0 ? wrappedSlides.length - 1 : s - 1))}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setWrappedSlide((s) => (s + 1) % wrappedSlides.length)}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={downloadWrappedCard}
                  className="px-4 py-2.5 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xs flex items-center gap-2 hover:brightness-105 transition"
                >
                  <Download className="w-4 h-4" /> Download Social Card (PNG)
                </button>
              </div>
            </motion.div>
          </div>

          {/* Interactive Financial Personality Quiz */}
          <div className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
            {!quizOpen ? (
              <div className="space-y-4 my-auto text-center py-4">
                <div className="w-16 h-16 mx-auto rounded-3xl prime-gradient flex items-center justify-center shadow-glow">
                  <Sparkles className="w-8 h-8 text-[#78FF38]" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase text-[#4100FF] dark:text-[#78FF38]">
                    Your Current Archetype
                  </div>
                  <h3 className="text-2xl font-extrabold mt-1">
                    {state.personality || "The Cha Enthusiast"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Take our 4-question Banglish money quiz to discover your campus financial personality and unlock +50 XP!
                  </p>
                </div>
                <button
                  onClick={() => {
                    setQuizOpen(true);
                    setQuizStep(0);
                    setQuizAnswers([]);
                  }}
                  className="w-full py-3 rounded-2xl bg-[#2500D8] text-white font-extrabold text-sm hover:brightness-110 transition"
                >
                  Take Financial Personality Quiz
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#4100FF] dark:text-[#78FF38]">
                  <span>QUESTION {quizStep + 1} OF {QUIZ_QUESTIONS.length}</span>
                  <button onClick={() => setQuizOpen(false)} className="text-slate-400 hover:text-white">
                    Cancel
                  </button>
                </div>
                <h3 className="font-bn text-lg font-bold leading-snug">
                  {QUIZ_QUESTIONS[quizStep].q}
                </h3>
                <div className="space-y-2">
                  {QUIZ_QUESTIONS[quizStep].options.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => handleQuizAnswer(opt.type)}
                      className="w-full text-left px-4 py-3 rounded-2xl font-bn text-sm font-bold bg-[#F5F3FF] dark:bg-white/10 hover:bg-[#2500D8] hover:text-white border border-[#2500D8]/10 dark:border-white/10 transition"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: FINANCIAL MEME CHALLENGES */}
      {tab === "challenges" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.challenges.map((ch) => {
            const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
            return (
              <div key={ch.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bn text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#4100FF]/12 dark:bg-[#78FF38]/15 text-[#2500D8] dark:text-[#78FF38]">
                      {ch.banglaTag}
                    </span>
                    <span className="text-xs font-extrabold text-amber-500">+{ch.xp} XP</span>
                  </div>
                  <h3 className="text-lg font-extrabold">{ch.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ch.description}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span>
                      Progress: {ch.progress}/{ch.target} {ch.unit}
                    </span>
                    <span className="text-[#2500D8] dark:text-[#78FF38]">{pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#4100FF] to-[#78FF38] transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {ch.completed ? (
                    <div className="w-full py-2.5 rounded-xl bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38] text-xs font-extrabold flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Completed! XP Awarded
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => toggleJoinChallenge(ch.id)}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-extrabold hover:bg-black/5 dark:hover:bg-white/10 transition"
                      >
                        {ch.joined ? "Joined ✓" : "Join"}
                      </button>
                      <button
                        onClick={() => progressChallenge(ch.id, ch.unit === "৳" ? 150 : 1)}
                        className="flex-1 py-2.5 rounded-xl bg-[#78FF38] text-[#0D0924] text-xs font-extrabold hover:brightness-105 transition"
                      >
                        Log +{ch.unit === "৳" ? "৳150" : "1 Day"} Progress
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
