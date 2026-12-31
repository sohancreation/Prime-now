"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Calculator,
  Send,
  QrCode,
  CreditCard,
  PiggyBank,
  Users,
  Bot,
  Laugh,
  BarChart3,
  Trophy,
  Settings,
  Search,
  Bell,
  Sun,
  Moon,
  RotateCcw,
  Sparkles,
  Eye,
  EyeOff,
  X,
  LayoutGrid,
  ChevronLeft,
  Wifi,
  Signal,
  BatteryFull,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { NavSection } from "@/types";

export const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  bnLabel: string;
  emoji: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  color: string;
}> = [
  { id: "home", label: "Home", bnLabel: "হোম", emoji: "🏠", icon: Home, color: "from-[#4100FF] to-[#2500D8]" },
  { id: "aaj-koto", label: "আজ কত?", bnLabel: "আজ কত?", emoji: "🧮", icon: Calculator, badge: "CORE", color: "from-[#78FF38] to-[#22C55E]" },
  { id: "transfer", label: "Send Money", bnLabel: "টাকা পাঠান", emoji: "💸", icon: Send, color: "from-[#6366F1] to-[#4100FF]" },
  { id: "payments", label: "Bangla QR", bnLabel: "পেমেন্ট ও QR", emoji: "⚡", icon: QrCode, badge: "৳0 FEE", color: "from-[#06B6D4] to-[#2500D8]" },
  { id: "cards", label: "Card", bnLabel: "কার্ড", emoji: "💳", icon: CreditCard, color: "from-[#1E1B4B] to-[#4100FF]" },
  { id: "savings", label: "Savings", bnLabel: "সেভিংস", emoji: "⛰️", icon: PiggyBank, color: "from-[#10B981] to-[#047857]" },
  { id: "split", label: "Split NOW", bnLabel: "বিল স্প্লিট", emoji: "🤝", icon: Users, color: "from-[#EC4899] to-[#8B5CF6]" },
  { id: "ai", label: "PRIME AI", bnLabel: "প্রাইম AI", emoji: "🤖", icon: Bot, badge: "AI", color: "from-[#7C3AED] to-[#2500D8]" },
  { id: "memes", label: "NOW MEMES", bnLabel: "মিম ব্যাংক", emoji: "😂", icon: Laugh, badge: "GEN Z", color: "from-[#FF3B9A] to-[#FF7A00]" },
  { id: "insights", label: "Insights", bnLabel: "বিশ্লেষণ", emoji: "📊", icon: BarChart3, color: "from-[#0EA5E9] to-[#4100FF]" },
  { id: "rewards", label: "Rewards", bnLabel: "রিওয়ার্ডস", emoji: "🏆", icon: Trophy, color: "from-[#F59E0B] to-[#EA580C]" },
  { id: "settings", label: "Settings", bnLabel: "সেটিংস", emoji: "⚙️", icon: Settings, color: "from-[#475569] to-[#1E293B]" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    state,
    metrics,
    activeSection,
    setActiveSection,
    searchQuery,
    setSearchQuery,
    updateSettings,
    markNotificationsRead,
    resetDemo,
    recordTransaction,
    showToast,
    toast,
  } = usePrimeNow();

  const [showWelcome, setShowWelcome] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowWelcome(false), 1500);
    return () => clearTimeout(t);
  }, []);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const isBn = state.settings.language === "bn";
  const currentMeta = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  const filteredHub = searchQuery.trim()
    ? NAV_ITEMS.filter(
        (n) =>
          n.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.bnLabel.includes(searchQuery) ||
          n.id.includes(searchQuery.toLowerCase())
      )
    : NAV_ITEMS;

  const quickNav = (id: NavSection) => {
    setActiveSection(id);
    setHubOpen(false);
    setNotifOpen(false);
    setSearchQuery("");
  };

  return (
    <div className="min-h-[100dvh] w-full genz-studio-bg sm:py-5 sm:px-4 flex items-center justify-center relative overflow-x-hidden">
      {/* Desktop Ambient Left Info Column (Hidden on mobile/tablet so it NEVER looks like a desktop app) */}
      <div className="hidden xl:flex flex-col justify-between w-72 mr-10 text-white self-stretch max-h-[844px] py-6">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-[#78FF38]/40 text-[#78FF38] text-[11px] font-extrabold tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" /> MOBILE-ONLY GEN Z BANK
          </div>
          <div>
            <div className="font-bn text-5xl font-bold leading-tight">
              আজ কত?
            </div>
            <div className="text-2xl font-extrabold mt-1">
              Prime <span className="text-[#78FF38]">NOW</span>
            </div>
          </div>
          <p className="text-sm text-white/75 leading-relaxed">
            <span className="font-bn text-[#78FF38] font-bold">“টাকা কত আছে, সেটা জানলেই হয় না। জানতে হয়, আজ কত খরচ করা উচিত।”</span>
            <br />
            <span className="text-xs font-extrabold text-white/90 mt-1 inline-block">
              Spend Smart. Save Better. Live Freely.
            </span>
          </p>

          <div className="rounded-3xl bg-white/10 border border-white/15 p-4 space-y-2.5 backdrop-blur-md">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#78FF38]">
              Live Demo Status
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/70">Today&apos;s Safe Spend</span>
              <span className="font-extrabold text-[#78FF38]">৳{Math.max(0, metrics.remainingToday)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/70">Protected Money</span>
              <span className="font-extrabold">৳{metrics.protectedTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-white/70">Streak &amp; XP</span>
              <span className="font-extrabold">🔥 {state.streakDays}d · {state.xp} XP</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/55">
            Quick Demo Actions
          </div>
          <button
            onClick={() => {
              recordTransaction({
                title: "Campus Cha & Singara",
                merchant: "Mama's Tong Stall",
                amount: 40,
                isCredit: false,
                category: "Tea & Snacks",
                kind: "expense",
                channel: "Bangla QR",
              });
              showToast("☕ Cha ৳40 Logged!", "Watch আজ কত? recalculate live!");
            }}
            className="w-full py-2.5 px-4 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xs hover:brightness-105 transition text-left flex items-center justify-between"
          >
            <span>☕ Tap to Spend ৳40 Cha</span>
            <span>→</span>
          </button>
          <button
            onClick={() => quickNav("memes")}
            className="w-full py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-extrabold text-xs transition text-left flex items-center justify-between"
          >
            <span>😂 Open NOW MEMES Studio</span>
            <span>→</span>
          </button>
          <button
            onClick={resetDemo}
            className="w-full py-2.5 px-4 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 font-bold text-xs transition flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo to ৳133
          </button>
          <p className="text-[10.5px] text-white/45 leading-snug pt-1">
            Interactive frontend concept prototype · Simulated BDT data saved locally · Not a live banking service.
          </p>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* CENTERPIECE: NATIVE MOBILE APP CONTAINER (FULLSCREEN ON MOBILE,       */}
      {/* SLEEK TITANIUM IPHONE FRAME ON DESKTOP/TABLET)                        */}
      {/* ===================================================================== */}
      <div className="relative w-full sm:w-[416px] h-[100dvh] sm:h-[856px] sm:max-h-[94vh] sm:rounded-[50px] sm:p-[9px] sm:bg-gradient-to-br sm:from-[#5D5499] sm:via-[#1C163C] sm:to-[#4B3F8A] sm:shadow-[0_32px_90px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.16)] flex flex-col shrink-0">
        {/* Subtle Phone Hardware Side Buttons (Desktop showcase only) */}
        <div className="hidden sm:block absolute -left-[3px] top-28 w-[3px] h-8 bg-[#6860A8] rounded-l" />
        <div className="hidden sm:block absolute -left-[3px] top-40 w-[3px] h-14 bg-[#6860A8] rounded-l" />
        <div className="hidden sm:block absolute -right-[3px] top-36 w-[3px] h-16 bg-[#6860A8] rounded-r" />

        {/* INNER OLED PHONE SCREEN */}
        <div className="relative flex-1 w-full h-full sm:rounded-[42px] overflow-hidden bg-[#F5F3FF] dark:bg-[#0B0720] text-[#0D0924] dark:text-white flex flex-col transition-colors duration-300">
          {/* Animated Gen Z Splash Overlay inside the phone */}
          <AnimatePresence>
            {showWelcome && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.35 } }}
                onClick={() => setShowWelcome(false)}
                className="absolute inset-0 z-[90] prime-gradient flex flex-col items-center justify-center text-white cursor-pointer px-6 text-center"
              >
                <motion.div
                  initial={{ scale: 0.82, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-16 h-16 rounded-3xl bg-[#78FF38] text-[#0D0924] font-bn text-3xl font-extrabold flex items-center justify-center shadow-limeglow mb-5 rotate-[-6deg]">
                    ৳
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-[#78FF38]/40 text-[#78FF38] text-[10px] font-extrabold tracking-widest uppercase mb-3">
                    <Sparkles className="w-3 h-3" /> PRIME NOW · GEN Z DEMO
                  </div>
                  <div className="font-bn text-6xl font-bold tracking-tight">আজ কত?</div>
                  <p className="font-bn text-base font-bold text-[#78FF38] mt-2">
                    জানো নিজের মতো।
                  </p>
                  <p className="text-xs font-extrabold text-white/90 mt-2 tracking-wide">
                    Know your money. Own your month.
                  </p>
                  <p className="text-[11px] font-extrabold text-[#78FF38] tracking-widest mt-1">
                    YOU BE YOU.
                  </p>
                  <p className="text-[10px] text-white/60 mt-4">No login · Tap anywhere</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Simulated iOS Status Bar + Dynamic Island (Desktop Showcase Only) */}
          <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1 shrink-0 select-none bg-[#F5F3FF]/90 dark:bg-[#0B0720]/90 backdrop-blur-md z-30">
            <span className="text-[11px] font-extrabold tracking-tight">9:41</span>
            <div className="w-[96px] h-[24px] rounded-full bg-black flex items-center justify-end pr-2.5 shadow-inner">
              <span className="w-2.5 h-2.5 rounded-full bg-[#19234D] border border-[#2C3E8C]" />
            </div>
            <div className="flex items-center gap-1.5 opacity-85">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <BatteryFull className="w-4 h-4 text-[#16A34A] dark:text-[#78FF38]" />
            </div>
          </div>

          {/* Native Mobile App Header Bar */}
          <header className="shrink-0 px-4 pt-2 pb-2.5 bg-[#F5F3FF]/90 dark:bg-[#0B0720]/90 backdrop-blur-xl border-b border-[#2500D8]/10 dark:border-white/10 z-30 flex items-center justify-between gap-2">
            {activeSection === "home" ? (
              <button
                onClick={() => quickNav("rewards")}
                className="flex items-center gap-2.5 text-left group"
              >
                <div className="w-9 h-9 rounded-full p-[2px] story-ring shrink-0">
                  <div className="w-full h-full rounded-full bg-[#0D0924] text-[#78FF38] text-xs font-extrabold flex items-center justify-center">
                    NR
                  </div>
                </div>
                <div className="leading-tight">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#4100FF] dark:text-[#78FF38] flex items-center gap-1">
                    Prime NOW · Demo
                  </div>
                  <div className="text-sm font-extrabold flex items-center gap-1.5">
                    <span>Hi, Nabila</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38] font-extrabold">
                      🔥 {state.streakDays}d
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <button
                onClick={() => quickNav("home")}
                className="flex items-center gap-2 text-left"
              >
                <span className="w-8 h-8 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center">
                  <ChevronLeft className="w-4 h-4" />
                </span>
                <div className="leading-tight">
                  <div className="text-sm font-extrabold flex items-center gap-1.5">
                    <span>{currentMeta.emoji}</span>
                    <span className={activeSection === "aaj-koto" || isBn ? "font-bn" : ""}>
                      {isBn ? currentMeta.bnLabel : currentMeta.label}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                    Prime NOW · Simulated
                  </div>
                </div>
              </button>
            )}

            {/* Compact Mobile Utility Pills */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  updateSettings({ language: state.settings.language === "en" ? "bn" : "en" })
                }
                className="px-2 py-1.5 rounded-full text-[11px] font-extrabold bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 font-bn"
                title="Switch English / বাংলা"
              >
                {state.settings.language === "en" ? "বাং" : "EN"}
              </button>

              <button
                onClick={() => updateSettings({ hideBalance: !state.settings.hideBalance })}
                className="w-8 h-8 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center"
                title="Hide / Show Balances"
              >
                {state.settings.hideBalance ? (
                  <EyeOff className="w-3.5 h-3.5 text-[#4100FF] dark:text-[#78FF38]" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                onClick={() => updateSettings({ darkMode: !state.settings.darkMode })}
                className="w-8 h-8 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center"
                title="Toggle Dark / Light Mode"
              >
                {state.settings.darkMode ? (
                  <Sun className="w-3.5 h-3.5 text-[#78FF38]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#2500D8]" />
                )}
              </button>

              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setHubOpen(false);
                  markNotificationsRead();
                }}
                className="w-8 h-8 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center relative"
                title="Notifications"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#78FF38] text-[#0D0924] text-[9px] font-extrabold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setHubOpen(!hubOpen);
                  setNotifOpen(false);
                }}
                className="w-8 h-8 rounded-full bg-[#2500D8] text-[#78FF38] flex items-center justify-center shadow-sm"
                title="All AppNow Features"
                aria-label="Open AppNow Hub"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Scrollable Mobile App Screen Content */}
          <main className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-3.5 pb-28 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Notification Bottom Sheet (Inside Phone) */}
          <AnimatePresence>
            {notifOpen && (
              <div className="absolute inset-0 z-50 flex flex-col justify-end">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setNotifOpen(false)}
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="relative z-10 rounded-t-[30px] bg-white dark:bg-[#140E33] p-5 border-t border-white/15 max-h-[70%] flex flex-col"
                >
                  <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/20 mx-auto mb-3" />
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-extrabold">Notifications 🔔</span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="p-1.5 rounded-full bg-black/5 dark:bg-white/10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="overflow-y-auto no-scrollbar space-y-2">
                    {state.notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-2xl bg-[#F5F3FF] dark:bg-white/5 border border-black/5 dark:border-white/10"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold">{n.title}</span>
                          <span className="text-[10px] text-slate-400">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-1">{n.body}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* AppNow Modular "All 12 Features" Bottom Sheet Drawer (Inside Phone) */}
          <AnimatePresence>
            {hubOpen && (
              <div className="absolute inset-0 z-50 flex flex-col justify-end">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setHubOpen(false)}
                  className="absolute inset-0 bg-black/65 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="relative z-10 rounded-t-[32px] bg-white dark:bg-[#140E33] p-5 border-t border-white/15 max-h-[82%] flex flex-col gap-3.5"
                >
                  <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/20 mx-auto" />
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-base font-extrabold">AppNow Modular Hub ✨</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        All 12 Prime NOW features · Tap to jump
                      </div>
                    </div>
                    <button
                      onClick={() => setHubOpen(false)}
                      className="p-2 rounded-full bg-black/5 dark:bg-white/10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quick Search inside AppNow Hub */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search আজ কত?, Split NOW, Card, Memes…"
                      className="w-full pl-9 pr-3 py-2.5 rounded-2xl text-xs font-semibold bg-[#F5F3FF] dark:bg-white/10 border border-[#2500D8]/10 dark:border-white/10 focus:outline-none"
                    />
                  </div>

                  {/* 3-Column App Icon Grid */}
                  <div className="grid grid-cols-3 gap-2.5 overflow-y-auto no-scrollbar py-1">
                    {filteredHub.map((item) => {
                      const active = activeSection === item.id;
                      return (
                        <motion.button
                          whileTap={{ scale: 0.94 }}
                          key={item.id}
                          onClick={() => quickNav(item.id)}
                          className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 text-center border transition relative ${
                            active
                              ? "bg-[#2500D8] text-white border-[#78FF38] shadow-glow"
                              : "bg-[#F5F3FF] dark:bg-white/10 text-[#0D0924] dark:text-white border-transparent hover:border-[#4100FF]/40"
                          }`}
                        >
                          {item.badge && (
                            <span className="absolute -top-1.5 right-1.5 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#78FF38] text-[#0D0924]">
                              {item.badge}
                            </span>
                          )}
                          <span className="text-xl">{item.emoji}</span>
                          <span
                            className={`text-[11px] font-extrabold leading-tight ${
                              item.id === "aaj-koto" || isBn ? "font-bn" : ""
                            }`}
                          >
                            {isBn ? item.bnLabel : item.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => {
                      resetDemo();
                      setHubOpen(false);
                    }}
                    className="w-full py-2.5 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 font-extrabold text-xs flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data (Back to ৳133)
                  </button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* FLOATING GLASS MOBILE BOTTOM DOCK (With Raised Glowing Bangla QR Pill!) */}
          <nav
            aria-label="Mobile Navigation"
            className="absolute bottom-3 left-3 right-3 z-40 rounded-[28px] bg-white/95 dark:bg-[#130D32]/95 backdrop-blur-2xl border border-[#2500D8]/15 dark:border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.28)] px-2 py-1.5 flex items-center justify-between"
          >
            {[
              { id: "home" as NavSection, label: isBn ? "হোম" : "Home", icon: Home },
              { id: "aaj-koto" as NavSection, label: "আজ কত?", icon: Calculator },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeSection === tab.id;
              return (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  key={tab.id}
                  onClick={() => quickNav(tab.id)}
                  className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-2xl text-[10px] font-extrabold transition ${
                    active
                      ? "text-[#2500D8] dark:text-[#78FF38]"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className={tab.id === "aaj-koto" || isBn ? "font-bn" : ""}>{tab.label}</span>
                </motion.button>
              );
            })}

            {/* Center Raised Glowing QR Pay Action */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => quickNav("payments")}
              className="-mt-6 mx-1 w-14 h-14 rounded-full bg-gradient-to-br from-[#78FF38] to-[#3CE61F] text-[#0D0924] shadow-limeglow border-4 border-[#F5F3FF] dark:border-[#0B0720] flex flex-col items-center justify-center shrink-0"
              title="Bangla QR & Payments"
            >
              <QrCode className="w-6 h-6" />
              <span className="text-[8px] font-extrabold leading-none mt-0.5">QR</span>
            </motion.button>

            {[
              { id: "ai" as NavSection, label: isBn ? "AI" : "PRIME AI", icon: Bot },
              { id: "memes" as NavSection, label: isBn ? "মিম" : "Memes", icon: Laugh },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeSection === tab.id;
              return (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  key={tab.id}
                  onClick={() => quickNav(tab.id)}
                  className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-2xl text-[10px] font-extrabold transition ${
                    active
                      ? "text-[#2500D8] dark:text-[#78FF38]"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className={isBn ? "font-bn" : ""}>{tab.label}</span>
                </motion.button>
              );
            })}
          </nav>

          {/* In-Phone Live Toast Banner */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16 }}
                className="absolute top-16 left-3 right-3 z-[80] rounded-2xl bg-[#0D0924] dark:bg-[#78FF38] text-white dark:text-[#0D0924] px-4 py-2.5 shadow-2xl border border-[#78FF38]/50"
              >
                <div className="text-xs font-extrabold">{toast.title}</div>
                {toast.desc && (
                  <div className="text-[11px] opacity-85 mt-0.5 font-medium">{toast.desc}</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Desktop Right Quick-Jump Phone Dock (Hidden on mobile/tablet; lets judges jump straight to any module!) */}
      <div className="hidden xl:flex flex-col gap-2 w-56 ml-10 text-white self-center">
        <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/50 px-2 mb-1">
          Judge Quick-Jump (12 Views)
        </div>
        <div className="grid grid-cols-1 gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => quickNav(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition text-left ${
                  active
                    ? "bg-[#78FF38] text-[#0D0924] font-extrabold shadow-limeglow"
                    : "bg-white/10 hover:bg-white/15 text-white/80"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{item.emoji}</span>
                  <span className={item.id === "aaj-koto" ? "font-bn" : ""}>{item.label}</span>
                </span>
                {item.badge && !active && (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-white/15 text-[#78FF38]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
