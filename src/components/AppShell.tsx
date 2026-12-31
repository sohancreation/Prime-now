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
  Menu,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { NavSection } from "@/types";

export const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  bnLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}> = [
  { id: "home", label: "Home", bnLabel: "হোম", icon: Home },
  { id: "aaj-koto", label: "আজ কত?", bnLabel: "আজ কত?", icon: Calculator, badge: "CORE" },
  { id: "transfer", label: "Send Money", bnLabel: "টাকা পাঠান", icon: Send },
  { id: "payments", label: "Payments", bnLabel: "পেমেন্ট ও QR", icon: QrCode },
  { id: "cards", label: "Cards", bnLabel: "কার্ড", icon: CreditCard },
  { id: "savings", label: "Savings", bnLabel: "সেভিংস", icon: PiggyBank },
  { id: "split", label: "Split NOW", bnLabel: "বিল স্প্লিট", icon: Users },
  { id: "ai", label: "PRIME AI", bnLabel: "প্রাইম AI", icon: Bot, badge: "AI" },
  { id: "memes", label: "NOW MEMES", bnLabel: "মিম ব্যাংক", icon: Laugh, badge: "GEN Z" },
  { id: "insights", label: "Financial Insights", bnLabel: "বিশ্লেষণ", icon: BarChart3 },
  { id: "rewards", label: "Rewards", bnLabel: "রিওয়ার্ডস", icon: Trophy },
  { id: "settings", label: "Settings", bnLabel: "সেটিংস", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    state,
    activeSection,
    setActiveSection,
    searchQuery,
    setSearchQuery,
    updateSettings,
    markNotificationsRead,
    resetDemo,
    toast,
  } = usePrimeNow();

  const [showWelcome, setShowWelcome] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowWelcome(false), 1650);
    return () => clearTimeout(t);
  }, []);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const isBn = state.settings.language === "bn";

  const quickSearchMatches = searchQuery.trim()
    ? NAV_ITEMS.filter(
        (n) =>
          n.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.bnLabel.includes(searchQuery) ||
          n.id.includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="min-h-screen flex bg-[#F5F3FF] dark:bg-[#0D0924] text-[#0D0924] dark:text-white transition-colors duration-300">
      {/* Animated Welcome Overlay ("Welcome to your money era.") */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
            onClick={() => setShowWelcome(false)}
            className="fixed inset-0 z-[100] prime-gradient flex flex-col items-center justify-center text-white cursor-pointer px-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#78FF38]/40 text-[#78FF38] text-xs font-extrabold tracking-widest uppercase mb-5">
                <Sparkles className="w-4 h-4" /> PRIME NOW · CONCEPT DEMO
              </div>
              <div className="font-bn text-6xl sm:text-7xl font-bold tracking-tight mb-3">আজ কত?</div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#78FF38]">
                Welcome to your money era.
              </p>
              <p className="text-sm text-white/70 mt-3">
                No login required · Tap anywhere to enter
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 sticky top-0 h-screen border-r border-[#2500D8]/10 dark:border-white/10 bg-white/90 dark:bg-[#100B2C]/95 backdrop-blur-xl px-4 py-5">
        {/* Brand Logo */}
        <button
          onClick={() => setActiveSection("home")}
          className="flex items-center gap-3 px-2 mb-5 text-left group"
        >
          <div className="w-10 h-10 rounded-2xl prime-gradient flex items-center justify-center shadow-glow relative">
            <span className="font-bn text-lg font-extrabold text-[#78FF38]">৳</span>
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#78FF38] border-2 border-white dark:border-[#100B2C]" />
          </div>
          <div>
            <div className="font-extrabold text-lg leading-none tracking-tight flex items-center gap-1.5">
              <span>Prime</span>
              <span className="text-[#4100FF] dark:text-[#78FF38]">NOW</span>
            </div>
            <div className="text-[11px] font-bn font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              আজ কত? · You be you.
            </div>
          </div>
        </button>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto no-scrollbar space-y-1 pr-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? "bg-[#2500D8] text-white shadow-glow"
                    : "text-slate-600 dark:text-slate-300 hover:bg-[#2500D8]/10 dark:hover:bg-white/10"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? "text-[#78FF38]" : ""}`} />
                  <span className={item.id === "aaj-koto" || isBn ? "font-bn" : ""}>
                    {isBn ? item.bnLabel : item.label}
                  </span>
                </span>
                {item.badge && (
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      active
                        ? "bg-[#78FF38] text-[#0D0924]"
                        : "bg-[#4100FF]/12 dark:bg-[#78FF38]/15 text-[#2500D8] dark:text-[#78FF38]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Demo Disclaimer & Reset */}
        <div className="mt-4 pt-3 border-t border-[#2500D8]/10 dark:border-white/10 space-y-2">
          <div className="rounded-xl bg-[#F5F3FF] dark:bg-white/5 px-3 py-2 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
            <strong className="text-[#2500D8] dark:text-[#78FF38]">Interactive Demo:</strong> Simulated
            student banking prototype — not a live banking service.
          </div>
          <button
            onClick={resetDemo}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Out Full Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="relative w-72 max-w-[85vw] bg-white dark:bg-[#100B2C] h-full p-5 flex flex-col z-10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="font-extrabold text-lg">
                  Prime <span className="text-[#4100FF] dark:text-[#78FF38]">NOW</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold ${
                        active
                          ? "bg-[#2500D8] text-white"
                          : "text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${active ? "text-[#78FF38]" : ""}`} />
                        <span>{isBn ? item.bnLabel : item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#78FF38] text-[#0D0924]">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-6">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#F5F3FF]/85 dark:bg-[#0D0924]/85 border-b border-[#2500D8]/10 dark:border-white/10 px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white dark:bg-white/10 border border-black/5 dark:border-white/10"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="lg:hidden font-extrabold text-base tracking-tight">
                Prime <span className="text-[#4100FF] dark:text-[#78FF38]">NOW</span>
              </div>

              {/* Global Search */}
              <div className="relative hidden sm:block w-64 md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  placeholder="Search আজ কত?, Split NOW, QR, Memes…"
                  className="w-full pl-10 pr-4 py-2 rounded-2xl text-xs font-medium bg-white dark:bg-white/10 border border-[#2500D8]/12 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#4100FF] dark:focus:ring-[#78FF38]"
                />
                {searchFocused && quickSearchMatches.length > 0 && (
                  <div className="absolute left-0 right-0 top-11 rounded-2xl bg-white dark:bg-[#161138] border border-[#2500D8]/15 dark:border-white/15 shadow-2xl p-2 z-50">
                    {quickSearchMatches.map((m) => (
                      <button
                        key={m.id}
                        onMouseDown={() => {
                          setActiveSection(m.id);
                          setSearchQuery("");
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#F5F3FF] dark:hover:bg-white/10 text-left"
                      >
                        <span>{m.label}</span>
                        <span className="font-bn text-slate-400">{m.bnLabel}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38] border border-[#78FF38]/40">
                ● DEMO MODE
              </span>

              {/* Language Toggle */}
              <button
                onClick={() =>
                  updateSettings({ language: state.settings.language === "en" ? "bn" : "en" })
                }
                className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 hover:border-[#4100FF] transition font-bn"
                title="Switch English / বাংলা"
              >
                {state.settings.language === "en" ? "বাংলা" : "EN"}
              </button>

              {/* Privacy Hide Balance */}
              <button
                onClick={() => updateSettings({ hideBalance: !state.settings.hideBalance })}
                className="p-2 rounded-xl bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 hover:border-[#4100FF] transition"
                title="Hide / Show Balances"
              >
                {state.settings.hideBalance ? (
                  <EyeOff className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>

              {/* Dark / Light Toggle */}
              <button
                onClick={() => updateSettings({ darkMode: !state.settings.darkMode })}
                className="p-2 rounded-xl bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 hover:border-[#4100FF] transition"
                title="Toggle Dark / Light Mode"
              >
                {state.settings.darkMode ? (
                  <Sun className="w-4 h-4 text-[#78FF38]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#2500D8]" />
                )}
              </button>

              {/* Notification Center */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    markNotificationsRead();
                  }}
                  className="p-2 rounded-xl bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 relative hover:border-[#4100FF] transition"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#78FF38] text-[#0D0924] text-[10px] font-extrabold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-white dark:bg-[#161138] border border-[#2500D8]/15 dark:border-white/15 shadow-2xl p-3 z-50"
                    >
                      <div className="flex items-center justify-between px-2 pb-2 border-b border-black/5 dark:border-white/10">
                        <span className="text-xs font-extrabold uppercase tracking-wider">
                          Notifications
                        </span>
                        <button
                          onClick={() => setNotifOpen(false)}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          Close
                        </button>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
                        {state.notifications.map((n) => (
                          <div key={n.id} className="p-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold">{n.title}</span>
                              <span className="text-[10px] text-slate-400">{n.time}</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-300 mt-1">{n.body}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Pill */}
              <button
                onClick={() => setActiveSection("rewards")}
                className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white dark:bg-white/10 border border-black/5 dark:border-white/10 hover:border-[#78FF38] transition"
              >
                <div className="w-7 h-7 rounded-full bg-[#78FF38] text-[#0D0924] text-xs font-extrabold flex items-center justify-center">
                  NR
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-extrabold">Nabila</div>
                  <div className="text-[10px] text-[#4100FF] dark:text-[#78FF38] font-bold">
                    {state.xp} XP · 🔥 {state.streakDays}d
                  </div>
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#100B2C]/95 backdrop-blur-xl border-t border-[#2500D8]/10 dark:border-white/10 px-2 py-2 flex items-center justify-around">
        {[
          { id: "home" as NavSection, label: "Home", icon: Home },
          { id: "aaj-koto" as NavSection, label: "আজ কত?", icon: Calculator },
          { id: "payments" as NavSection, label: "QR/Pay", icon: QrCode },
          { id: "ai" as NavSection, label: "PRIME AI", icon: Bot },
          { id: "memes" as NavSection, label: "Memes", icon: Laugh },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-bold transition ${
                active
                  ? "text-[#2500D8] dark:text-[#78FF38]"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className={tab.id === "aaj-koto" ? "font-bn" : ""}>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Live Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-2xl bg-[#0D0924] dark:bg-[#78FF38] text-white dark:text-[#0D0924] px-4 py-3 shadow-2xl border border-[#78FF38]/40"
          >
            <div className="text-sm font-extrabold">{toast.title}</div>
            {toast.desc && (
              <div className="text-xs opacity-85 mt-0.5 font-medium">{toast.desc}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
