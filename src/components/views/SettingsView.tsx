"use client";

import React from "react";
import {
  Settings,
  Sun,
  Moon,
  Languages,
  Laugh,
  EyeOff,
  Smartphone,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";

export function SettingsView() {
  const { state, updateSettings, resetDemo, showToast } = usePrimeNow();

  const ToggleRow = ({
    icon: Icon,
    title,
    desc,
    checked,
    onToggle,
  }: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    desc: string;
    checked: boolean;
    onToggle: () => void;
  }) => (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#4100FF]/12 dark:bg-white/10 text-[#2500D8] dark:text-[#78FF38] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="text-sm font-extrabold">{title}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</div>
        </div>
      </div>
      <button
        onClick={onToggle}
        role="switch"
        aria-checked={checked}
        className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
          checked ? "bg-[#78FF38]" : "bg-slate-300 dark:bg-white/15"
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-[#0D0924] transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4100FF] dark:text-[#78FF38]">
          <Settings className="w-4 h-4" /> PREFERENCES & DEMO CONTROLS
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Settings</h1>
      </div>

      {/* Profile Summary */}
      <div className="prime-gradient rounded-3xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-glow">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xl flex items-center justify-center">
            NR
          </div>
          <div>
            <div className="text-lg font-extrabold">{state.userName}</div>
            <div className="text-xs text-white/80">{state.userTitle}</div>
            <div className="text-[11px] font-mono text-[#78FF38] mt-1">
              Demo Account: {state.accountNumber}
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs">
          <div className="text-white/70">Financial Personality</div>
          <div className="font-extrabold text-[#78FF38] flex items-center gap-1 mt-0.5">
            <Sparkles className="w-3.5 h-3.5" /> {state.personality || "The Cha Enthusiast"}
          </div>
        </div>
      </div>

      {/* Preferences Card */}
      <div className="glass-card rounded-3xl px-6 py-2 divide-y divide-black/5 dark:divide-white/10">
        <ToggleRow
          icon={state.settings.darkMode ? Moon : Sun}
          title="Dark Mode"
          desc="Switch between Midnight Indigo (#0D0924) and Clean Lavender Light Mode"
          checked={state.settings.darkMode}
          onToggle={() => updateSettings({ darkMode: !state.settings.darkMode })}
        />

        <ToggleRow
          icon={Languages}
          title="বাংলা Interface Mode"
          desc="Toggle sidebar navigation and key dashboard prompts between English and বাংলা"
          checked={state.settings.language === "bn"}
          onToggle={() =>
            updateSettings({ language: state.settings.language === "bn" ? "en" : "bn" })
          }
        />

        <ToggleRow
          icon={Laugh}
          title="NOW MEMES Mode (Gen Z Tone)"
          desc="Show playful Bangladeshi student memes and humorous money alerts"
          checked={state.settings.memeMode}
          onToggle={() => updateSettings({ memeMode: !state.settings.memeMode })}
        />

        <ToggleRow
          icon={EyeOff}
          title="Privacy Balance Mask"
          desc="Hide BDT amounts on screen when checking Prime NOW in crowded places"
          checked={state.settings.hideBalance}
          onToggle={() => updateSettings({ hideBalance: !state.settings.hideBalance })}
        />

        <ToggleRow
          icon={Smartphone}
          title="Haptic Feedback"
          desc="Subtle tactile vibration on simulated transactions and slider updates (supported devices)"
          checked={state.settings.haptics}
          onToggle={() => updateSettings({ haptics: !state.settings.haptics })}
        />
      </div>

      {/* Reset Demo Data */}
      <div className="glass-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold">Reset Interactive Demo Data</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Restores local browser state back to the Day-1 ৳10,000 student scenario (৳4,300 rent, ৳700 Wi-Fi, ৳1,000 savings → ৳133/day).
          </p>
        </div>
        <button
          onClick={() => {
            resetDemo();
            showToast("Demo Restored ✓", "Back to fresh ৳133/day student baseline.");
          }}
          className="shrink-0 px-5 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs flex items-center gap-2 transition"
        >
          <RotateCcw className="w-4 h-4" /> Reset Demo Data
        </button>
      </div>

      {/* Explicit Demonstration Disclaimer */}
      <div className="rounded-3xl bg-[#2500D8]/10 dark:bg-white/5 border border-[#2500D8]/20 dark:border-white/15 p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#2500D8] dark:text-[#78FF38] shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="font-extrabold text-[#0D0924] dark:text-white">
            Product Demonstration Notice
          </div>
          <p>
            <strong>Prime NOW — আজ কত?</strong> is an interactive frontend prototype demonstrating a next-generation digital banking experience for Bangladeshi Gen Z. All balances, transfers, QR scans, Flexi DPS/FDR projections, and AI responses run locally in your browser via <code>localStorage</code> with simulated demo data — no real bank accounts, live payment rails, credentials, or API keys are used.
          </p>
        </div>
      </div>
    </div>
  );
}
