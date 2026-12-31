"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Receipt,
  TrendingUp,
  CheckCircle2,
  Upload,
  Users,
  AlertCircle,
  Coffee,
  ShieldCheck,
  Wand2,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { formatBDT, generatePrimeAiReply, parseBanglishExpense, ParsedExpense } from "@/lib/aiEngine";
import { TxCategory } from "@/types";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface SampleReceipt {
  id: string;
  merchant: string;
  location: string;
  date: string;
  items: Array<{ name: string; price: number }>;
  category: TxCategory;
  splitSuggested: boolean;
}

const SAMPLE_RECEIPTS: SampleReceipt[] = [
  {
    id: "r1",
    merchant: "Kacchi Bhai · Dhanmondi",
    location: "Satmasjid Road, Dhaka",
    date: "Today · 8:15 PM",
    items: [
      { name: "Basmati Kacchi (Half) x4", price: 1000 },
      { name: "Borhani 4 Glasses", price: 160 },
      { name: "Mineral Water x2", price: 40 },
    ],
    category: "Food & Dining",
    splitSuggested: true,
  },
  {
    id: "r2",
    merchant: "North End Coffee Roasters",
    location: "Dhanmondi Branch",
    date: "Today · 4:40 PM",
    items: [
      { name: "Iced Americano", price: 240 },
      { name: "Caramel Latte", price: 280 },
      { name: "Chocolate Brownie", price: 120 },
    ],
    category: "Tea & Snacks",
    splitSuggested: true,
  },
  {
    id: "r3",
    merchant: "Nilkhet Print & Bindery",
    location: "Nilkhet Book Market",
    date: "Today · 11:20 AM",
    items: [
      { name: "Course Pack Spiral Print", price: 220 },
      { name: "Lab Manual Photocopy", price: 110 },
      { name: "Assignment Cover & Pen", price: 90 },
    ],
    category: "Education",
    splitSuggested: false,
  },
];

const VOICE_EXAMPLES = [
  "Cha 40 taka.",
  "Rickshaw 60 taka.",
  "Ajke burger 180 taka.",
  "বন্ধুকে ২০০ টাকা দিলাম।",
];

const CHAT_PROMPTS = [
  "Can I afford a ৳500 dinner today?",
  "How much did I spend on food this week?",
  "How can I save ৳1,000 this month?",
  "Can I afford a trip to Sajek next month?",
  "আমার টাকা এত তাড়াতাড়ি শেষ হয় কেন?",
];

const CATEGORIES: TxCategory[] = [
  "Tea & Snacks",
  "Food & Dining",
  "Transport",
  "Bills & Utilities",
  "Education",
  "Shopping",
  "Friends & Split",
  "Rent & Mess",
  "Savings",
];

export function PrimeAiView() {
  const { state, metrics, recordTransaction, addSplitExpense, setActiveSection, showToast } =
    usePrimeNow();

  const [tab, setTab] = useState<"voice" | "chat" | "analysis" | "receipt">("voice");

  // Voice / Banglish Logger state
  const [voiceInput, setVoiceInput] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"bn-BD" | "en-US">("bn-BD");
  const [parsed, setParsed] = useState<ParsedExpense | null>(() =>
    parseBanglishExpense("Cha 40 taka.")
  );
  const [editTitle, setEditTitle] = useState("Tong Cha & Snacks");
  const [editAmount, setEditAmount] = useState("40");
  const [editCategory, setEditCategory] = useState<TxCategory>("Tea & Snacks");
  const [loggedSuccess, setLoggedSuccess] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Chat state
  const [chatInput, setChatInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<Array<{ id: string; role: "ai" | "user"; text: string }>>([
    {
      id: "m0",
      role: "ai",
      text: `Hey ${state.userName.split(" ")[0]}! 👋 I'm PRIME AI — your Bangla, English & Banglish money buddy. Today's safe spend (আজ কত?) is ৳${metrics.dailyLimitStart}. Ask me anything about your spending, Sajek trip, or tonight's dinner!`,
    },
  ]);

  // Receipt scanner state
  const [scanning, setScanning] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [scannedReceipt, setScannedReceipt] = useState<SampleReceipt | null>(SAMPLE_RECEIPTS[0]);

  const applyParse = (text: string) => {
    setVoiceInput(text);
    setLoggedSuccess(null);
    const res = parseBanglishExpense(text);
    setParsed(res);
    if (res) {
      setEditTitle(res.title);
      setEditAmount(String(res.amount));
      setEditCategory(res.category);
    }
  };

  const toggleMic = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRec) {
      // Graceful simulated voice demo when browser lacks SpeechRecognition
      setListening(true);
      const demoPhrase = VOICE_EXAMPLES[Math.floor(Math.random() * VOICE_EXAMPLES.length)];
      showToast("Simulated Mic Mode", "Browser Speech API unavailable — running live Banglish sample.");
      setTimeout(() => {
        setListening(false);
        applyParse(demoPhrase);
      }, 1200);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = voiceLang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;
      setListening(true);

      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? "";
        if (spoken) applyParse(spoken);
        setListening(false);
      };
      rec.onerror = () => {
        setListening(false);
        showToast("Mic Permission Skipped", "Type or tap a Banglish example chip below.");
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const confirmVoiceExpense = () => {
    const amt = Math.max(1, Math.round(Number(editAmount) || 0));
    if (!amt) return;

    const tx = recordTransaction({
      title: editTitle.trim() || "Voice Logged Expense",
      merchant: parsed?.merchant || "Cash / Local Merchant",
      amount: amt,
      isCredit: false,
      category: editCategory,
      kind: editCategory === "Savings" ? "savings" : editCategory === "Bills & Utilities" ? "bills" : "expense",
      channel: "Voice AI",
      note: voiceInput ? `Voice/Banglish: "${voiceInput}"` : "Logged via PRIME AI",
    });

    setLoggedSuccess(`${tx.id} · ৳${amt.toLocaleString()} logged! আজ কত? updated live.`);
    showToast("Logged via PRIME AI ✓", `৳${amt} (${editCategory}) deducted from daily spend pool.`);
  };

  const sendChat = (promptText?: string) => {
    const q = (promptText ?? chatInput).trim();
    if (!q) return;
    setChatInput("");
    const userMsg = { id: `u-${Date.now()}`, role: "user" as const, text: q };
    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);

    setTimeout(() => {
      const reply = generatePrimeAiReply(q, state);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "ai", text: reply }]);
      setThinking(false);
    }, 360);
  };

  // Spending Analysis calculations
  const analysis = useMemo(() => {
    const variableTx = state.transactions.filter(
      (t) => !t.isCredit && t.category !== "Rent & Mess" && t.category !== "Savings"
    );
    const byCat: Record<string, number> = {};
    variableTx.forEach((t) => {
      byCat[t.category] = (byCat[t.category] ?? 0) + t.amount;
    });
    const sorted = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const topCategory = sorted[0]?.[0] ?? "Tea & Snacks";
    const topAmount = sorted[0]?.[1] ?? 170;

    const teaTotal = (byCat["Tea & Snacks"] ?? 0) + 470; // realistic month-to-date tea accumulation
    const diningTotal = byCat["Food & Dining"] ?? 0;
    const largestSingle = variableTx.reduce((max, t) => (t.amount > max.amount ? t : max), variableTx[0]);
    const projectedMonthlySpend = Math.round(
      metrics.availableMonthlySpend - metrics.remainingSpendPool + metrics.dailyLimitStart * state.budget.remainingDays
    );

    return {
      topCategory,
      topAmount,
      teaTotal,
      diningTotal,
      largestSingle,
      projectedMonthlySpend,
      sorted,
    };
  }, [state.transactions, metrics, state.budget.remainingDays]);

  const runReceiptScan = (receipt: SampleReceipt, previewUrl?: string) => {
    if (previewUrl) setUploadedPreview(previewUrl);
    else setUploadedPreview(null);
    setScanning(true);
    setTimeout(() => {
      setScannedReceipt(receipt);
      setScanning(false);
      showToast("OCR Extraction Ready", `${receipt.merchant} · ${receipt.items.length} items detected`);
    }, 950);
  };

  const handleReceiptFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const dynamicReceipt: SampleReceipt = {
      id: `upload-${Date.now()}`,
      merchant: file.name.replace(/\.[^/.]+$/, "").slice(0, 28) || "Uploaded Dhaka Merchant",
      location: "Scanned via PRIME AI OCR (Simulated)",
      date: "Just now",
      items: [
        { name: "Detected Meal / Combo", price: 360 },
        { name: "Beverage & Add-ons", price: 140 },
        { name: "VAT / Service (5%)", price: 25 },
      ],
      category: "Food & Dining",
      splitSuggested: true,
    };
    runReceiptScan(dynamicReceipt, url);
  };

  const receiptTotal = scannedReceipt
    ? scannedReceipt.items.reduce((acc, item) => acc + item.price, 0)
    : 0;

  const sendReceiptToSplit = () => {
    if (!scannedReceipt || !state.splitGroups[0]) return;
    const grp = state.splitGroups[0];
    const perHead = Math.round(receiptTotal / grp.members.length);
    const shares: Record<string, number> = {};
    grp.members.forEach((m) => {
      shares[m] = perHead;
    });
    addSplitExpense(grp.id, {
      title: `${scannedReceipt.merchant} (AI OCR)`,
      total: receiptTotal,
      paidBy: "Nabila (You)",
      date: new Date().toISOString().slice(0, 10),
      shares,
      settledBy: ["Nabila (You)"],
    });
    setActiveSection("split");
  };

  const previewAmountNum = Math.max(0, Math.round(Number(editAmount) || 0));
  const previewTomorrow = Math.max(
    0,
    Math.round(
      Math.max(0, metrics.remainingSpendPool - previewAmountNum) /
        Math.max(1, state.budget.remainingDays - 1)
    )
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="prime-gradient rounded-3xl p-6 text-white relative overflow-hidden shadow-glow">
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-[#78FF38]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#78FF38]/40 text-[#78FF38] text-xs font-extrabold mb-2">
              <Bot className="w-3.5 h-3.5" /> PRIME AI · BANGLISH FINANCIAL COMPANION
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Speak Banglish. Understand your money.
            </h1>
            <p className="text-sm text-white/80 mt-1 max-w-2xl">
              Log cash expenses in Bangla or Banglish, ask real-time affordability questions, scan group receipts, and get judgment-free coaching.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-extrabold text-[#78FF38]">
              <ShieldCheck className="w-4 h-4" /> Zero-Hallucination Math
            </div>
            <div className="text-white/80">
              AI parses & coaches · <span className="font-bn font-bold">আজ কত?</span> ledger stays 100% deterministic.
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "voice" as const, label: "Banglish Voice Log", icon: Mic },
          { id: "chat" as const, label: "AI Financial Chat", icon: Bot },
          { id: "analysis" as const, label: "Spending Coach", icon: TrendingUp },
          { id: "receipt" as const, label: "AI Receipt Scanner", icon: Receipt },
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

      {/* TAB 1: BANGLISH VOICE & TEXT EXPENSE LOGGER */}
      {tab === "voice" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">Banglish Voice & Quick Text Logger</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Understands বাংলা, English & Banglish numbers (e.g. ২০০ or 200)
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-white/10 p-1 text-xs font-bold">
                <button
                  onClick={() => setVoiceLang("bn-BD")}
                  className={`px-2.5 py-1 rounded-lg font-bn ${
                    voiceLang === "bn-BD" ? "bg-[#2500D8] text-white" : ""
                  }`}
                >
                  বাংলা
                </button>
                <button
                  onClick={() => setVoiceLang("en-US")}
                  className={`px-2.5 py-1 rounded-lg ${
                    voiceLang === "en-US" ? "bg-[#2500D8] text-white" : ""
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {/* Big Mic Button + Input */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={toggleMic}
                className={`w-20 h-20 rounded-full shrink-0 flex items-center justify-center transition-all shadow-lg ${
                  listening
                    ? "bg-[#78FF38] text-[#0D0924] scale-105 animate-pulse"
                    : "prime-gradient text-white hover:scale-105"
                }`}
                title="Tap to speak in Bangla or English"
              >
                {listening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8 text-[#78FF38]" />}
              </button>

              <div className="flex-1 w-full space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {listening ? "Listening… speak now" : "Say or type your cash spend"}
                </label>
                <input
                  value={voiceInput}
                  onChange={(e) => applyParse(e.target.value)}
                  placeholder='Try: "Cha 40 taka" or "বন্ধুকে ২০০ টাকা দিলাম"'
                  className="w-full px-4 py-3 rounded-2xl text-sm font-semibold font-bn bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#4100FF] dark:focus:ring-[#78FF38]"
                />
              </div>
            </div>

            {/* 1-Tap Banglish Examples */}
            <div>
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
                Tap a realistic Bangladeshi example:
              </div>
              <div className="flex flex-wrap gap-2">
                {VOICE_EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => applyParse(ex)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold font-bn bg-[#4100FF]/10 dark:bg-white/10 text-[#2500D8] dark:text-[#78FF38] hover:bg-[#4100FF] hover:text-white transition"
                  >
                    “{ex}”
                  </button>
                ))}
              </div>
            </div>

            {loggedSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-[#78FF38]/20 border border-[#78FF38]/50 p-3.5 flex items-center gap-2.5 text-xs font-extrabold text-[#11691C] dark:text-[#78FF38]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{loggedSuccess}</span>
              </motion.div>
            )}
          </div>

          {/* Live AI Extraction & Editable Confirmation Card */}
          <div className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4100FF] dark:text-[#78FF38]">
                  <Wand2 className="w-4 h-4" /> AI TRANSACTION PREVIEW
                </span>
                {parsed && (
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]">
                    {Math.round(parsed.confidence * 100)}% match
                  </span>
                )}
              </div>

              {parsed ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500">Amount (BDT ৳)</label>
                    <input
                      type="number"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-xl font-extrabold bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/15 dark:border-white/15"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500">Description</label>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full mt-1 px-3.5 py-2 rounded-xl text-sm font-bold bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/15 dark:border-white/15"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500">Category</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value as TxCategory)}
                      className="w-full mt-1 px-3.5 py-2 rounded-xl text-sm font-bold bg-[#F5F3FF] dark:bg-[#1E174A] border border-[#2500D8]/15 dark:border-white/15"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Impact Preview */}
                  <div className="rounded-2xl bg-[#2500D8]/10 dark:bg-white/5 p-3 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Today left after this:</span>
                      <span className="font-extrabold">
                        {formatBDT(metrics.remainingToday - previewAmountNum)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Tomorrow&apos;s আজ কত?:</span>
                      <span className="font-extrabold text-[#2500D8] dark:text-[#78FF38]">
                        {formatBDT(previewTomorrow)}/day
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/20 p-6 text-center text-xs text-slate-500">
                  Type or speak an expense containing an amount (e.g. “Cha 40 taka”) to preview instant extraction.
                </div>
              )}
            </div>

            <button
              disabled={!parsed}
              onClick={confirmVoiceExpense}
              className="w-full py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm hover:brightness-105 disabled:opacity-40 transition shadow-md"
            >
              Confirm & Update আজ কত? (+25 XP)
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: AI FINANCIAL CHAT */}
      {tab === "chat" && (
        <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
          {/* Starter Questions */}
          <div className="flex flex-wrap gap-2">
            {CHAT_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendChat(q)}
                className="px-3 py-1.5 rounded-full text-xs font-bold font-bn bg-[#F5F3FF] dark:bg-white/10 hover:bg-[#2500D8] hover:text-white border border-[#2500D8]/15 dark:border-white/10 transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Feed */}
          <div className="h-[340px] overflow-y-auto space-y-3 pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line font-bn ${
                    m.role === "user"
                      ? "bg-[#2500D8] text-white rounded-br-sm"
                      : "bg-[#F5F3FF] dark:bg-white/10 text-[#0D0924] dark:text-white rounded-bl-sm border border-[#2500D8]/10 dark:border-white/10"
                  }`}
                >
                  {m.role === "ai" && (
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#4100FF] dark:text-[#78FF38] mb-1">
                      <Sparkles className="w-3.5 h-3.5" /> PRIME AI
                    </div>
                  )}
                  {m.text}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-2.5 text-xs font-bold bg-[#F5F3FF] dark:bg-white/10 animate-pulse">
                  PRIME AI is checking your live budget…
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChat();
            }}
            className="flex gap-2"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask in English, Bangla, or Banglish…"
              className="flex-1 px-4 py-3 rounded-2xl text-sm font-medium font-bn bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#4100FF] dark:focus:ring-[#78FF38]"
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm flex items-center gap-2 hover:brightness-105 transition"
            >
              <Send className="w-4 h-4" /> Ask
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: AI SPENDING ANALYSIS & COACH */}
      {tab === "analysis" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card rounded-3xl p-5">
              <div className="text-xs font-extrabold uppercase text-slate-500">Highest Variable Category</div>
              <div className="text-2xl font-extrabold mt-1 text-[#2500D8] dark:text-[#78FF38]">
                {analysis.topCategory}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {formatBDT(analysis.topAmount)} across recent logs
              </div>
            </div>

            <div className="glass-card rounded-3xl p-5">
              <div className="text-xs font-extrabold uppercase text-slate-500">Unusual Spike Detected</div>
              <div className="text-2xl font-extrabold mt-1">
                {analysis.largestSingle ? formatBDT(analysis.largestSingle.amount) : "৳320"}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {analysis.largestSingle?.title ?? "Dhanmondi Café Hangout"} — above ৳{metrics.dailyLimitStart} daily avg
              </div>
            </div>

            <div className="glass-card rounded-3xl p-5">
              <div className="text-xs font-extrabold uppercase text-slate-500">Month-End Prediction</div>
              <div className="text-2xl font-extrabold mt-1 text-emerald-500">
                On Track · +৳{state.budget.savingsAllocation.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Projected spend: {formatBDT(analysis.projectedMonthlySpend)} · Zero rent touch!
              </div>
            </div>
          </div>

          {/* AI Financial Coach Cards */}
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#4100FF] dark:text-[#78FF38]" />
              <h2 className="text-lg font-extrabold">Your Friendly AI Financial Coach</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#F5F3FF] dark:bg-white/5 p-5 border border-[#2500D8]/10 dark:border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  <Coffee className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" /> The ৳10 Cha Micro-Hack
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  You spent <strong>৳{analysis.teaTotal}</strong> on tea & snacks this month. Reducing this by just{" "}
                  <strong>৳10/day</strong> (1 less biscuit/cha per 2 days) saves <strong>৳300 monthly</strong> — without giving up campus adda!
                </p>
                <button
                  onClick={() => setActiveSection("memes")}
                  className="text-xs font-extrabold text-[#2500D8] dark:text-[#78FF38] hover:underline"
                >
                  Join the Cha Budget Challenge (+250 XP) →
                </button>
              </div>

              <div className="rounded-2xl bg-[#F5F3FF] dark:bg-white/5 p-5 border border-[#2500D8]/10 dark:border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  <AlertCircle className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" /> Stop Losing ৳185 to Cash-Out Fees
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Cashing out a ৳10,000 allowance at an MFS agent drains up to <strong>৳185/month</strong>. Keeping funds inside Prime NOW and paying via{" "}
                  <strong>Bangla QR (৳0 fee)</strong> adds ৳2,220/year directly into your Sajek fund.
                </p>
                <button
                  onClick={() => setActiveSection("payments")}
                  className="text-xs font-extrabold text-[#2500D8] dark:text-[#78FF38] hover:underline"
                >
                  Try Bangla QR Payment →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AI RECEIPT SCANNER */}
      {tab === "receipt" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold">Upload or Pick a Receipt</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulated AI OCR extracts merchant, line items, and total so you can split with friends in 1 tap.
            </p>

            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#4100FF]/35 dark:border-[#78FF38]/35 rounded-2xl p-6 cursor-pointer hover:bg-[#4100FF]/5 transition text-center">
              <Upload className="w-7 h-7 text-[#4100FF] dark:text-[#78FF38]" />
              <span className="text-xs font-extrabold">Upload Receipt Photo (JPG / PNG)</span>
              <span className="text-[11px] text-slate-400">Processed locally in browser demo</span>
              <input type="file" accept="image/*" onChange={handleReceiptFileUpload} className="hidden" />
            </label>

            {uploadedPreview && (
              <div className="rounded-2xl overflow-hidden border border-white/15 h-32">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={uploadedPreview} alt="Uploaded receipt preview" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500">Or scan a sample Bangladeshi bill:</div>
              {SAMPLE_RECEIPTS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => runReceiptScan(r)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition flex items-center justify-between ${
                    scannedReceipt?.id === r.id
                      ? "border-[#78FF38] bg-[#2500D8]/10 dark:bg-[#78FF38]/10"
                      : "border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div>
                    <div className="text-xs font-extrabold">{r.merchant}</div>
                    <div className="text-[11px] text-slate-400">{r.location}</div>
                  </div>
                  <span className="text-xs font-extrabold text-[#2500D8] dark:text-[#78FF38]">
                    ৳{r.items.reduce((a, b) => a + b.price, 0)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 glass-card rounded-3xl p-6 flex flex-col justify-between space-y-5">
            {scanning ? (
              <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl prime-gradient flex items-center justify-center animate-bounce">
                  <Receipt className="w-8 h-8 text-[#78FF38]" />
                </div>
                <div className="text-sm font-extrabold">Running Simulated OCR Extraction…</div>
                <div className="w-56 h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{ repeat: Infinity, duration: 0.9 }}
                    className="h-full w-1/2 bg-[#78FF38] rounded-full"
                  />
                </div>
              </div>
            ) : scannedReceipt ? (
              <>
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]">
                        OCR EXTRACTED · DEMO
                      </span>
                      <h3 className="text-xl font-extrabold mt-2">{scannedReceipt.merchant}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {scannedReceipt.location} · {scannedReceipt.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400 font-bold">Total Bill</div>
                      <div className="text-2xl font-extrabold text-[#2500D8] dark:text-[#78FF38]">
                        {formatBDT(receiptTotal)}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F5F3FF] dark:bg-white/5 p-4 divide-y divide-black/5 dark:divide-white/10">
                    {scannedReceipt.items.map((item, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between text-sm">
                        <span className="font-semibold">{item.name}</span>
                        <span className="font-extrabold">৳{item.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={sendReceiptToSplit}
                    className="py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition"
                  >
                    <Users className="w-4 h-4" /> Split with Friends (৳
                    {Math.round(receiptTotal / Math.max(1, state.splitGroups[0]?.members.length ?? 4))}/ea)
                  </button>
                  <button
                    onClick={() => {
                      recordTransaction({
                        title: scannedReceipt.merchant,
                        merchant: scannedReceipt.merchant,
                        amount: receiptTotal,
                        isCredit: false,
                        category: scannedReceipt.category,
                        kind: "expense",
                        channel: "Voice AI",
                        note: "Scanned via PRIME AI Receipt OCR",
                      });
                      showToast("Receipt Logged ✓", `৳${receiptTotal} added to today's spend.`);
                    }}
                    className="py-3 rounded-2xl bg-[#2500D8] text-white font-extrabold text-sm hover:brightness-110 transition"
                  >
                    Log Full ৳{receiptTotal.toLocaleString()} as My Spend
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
