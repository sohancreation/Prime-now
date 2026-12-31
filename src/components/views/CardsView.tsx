"use client";

import React from "react";
import { motion } from "framer-motion";
import { Snowflake, Eye, EyeOff, ShieldCheck, Globe, Wifi, ShoppingBag, Sparkles } from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { formatBDT } from "@/lib/aiEngine";

export function CardsView() {
  const { state, updateCard, showToast } = usePrimeNow();
  const { card } = state;

  const cardThemeClass =
    card.theme === "electric"
      ? "from-[#4100FF] via-[#2500D8] to-[#0D0924] border-[#78FF38]/70"
      : card.theme === "midnight"
      ? "from-[#1A1344] via-[#0D0924] to-[#050312] border-indigo-400/50"
      : "from-[#166534] via-[#0F3D1F] to-[#0D0924] border-[#78FF38]";

  const cardTxs = state.transactions.filter(
    (t) => t.channel === "Numberless Card" || t.category === "Food & Dining" || t.category === "Shopping"
  );

  const txCountTowardWaiver = Math.min(24, 18 + state.transactions.length - 10);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#4100FF] dark:text-[#78FF38]">
          BANGLADESH’S FIRST NUMBERLESS MASTERCARD
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight mt-1">Card Control &amp; Zero-CVV Security</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive 3D Numberless Card + Customization */}
        <div className="lg:col-span-6 space-y-5">
          <motion.div
            whileHover={{ rotateY: 6, rotateX: -4, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className={`relative rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-br border-2 shadow-2xl overflow-hidden aspect-[1.6/1] flex flex-col justify-between ${cardThemeClass} ${
              card.frozen ? "grayscale opacity-75" : ""
            }`}
          >
            <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#78FF38]/20 blur-2xl pointer-events-none" />

            {/* Top Row */}
            <div className="flex items-center justify-between relative z-10">
              <div>
                <div className="font-extrabold text-lg tracking-wide flex items-center gap-1.5">
                  <span>Prime</span>
                  <span className="text-[#78FF38]">NOW</span>
                </div>
                <div className="text-[10px] tracking-[0.2em] text-white/70 font-bold">
                  NUMBERLESS DEBIT
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-extrabold tracking-wider">
                {card.frozen ? "❄️ FROZEN" : "NO NUMBER · NO CVV"}
              </span>
            </div>

            {/* EMV Chip & Virtual Reveal */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="w-12 h-9 rounded-lg bg-gradient-to-br from-amber-200 to-amber-500 border border-amber-700/40 shadow-inner" />
              {card.revealed ? (
                <div className="text-right font-mono text-xs sm:text-sm bg-black/35 px-3 py-1.5 rounded-xl border border-white/15">
                  <div>5412 •••• •••• 8841 (Demo)</div>
                  <div className="text-[11px] text-[#78FF38]">EXP 08/30 · CVV 419</div>
                </div>
              ) : (
                <div className="text-xs font-bold text-white/60">
                  Details locked inside app · Skim-proof plastic
                </div>
              )}
            </div>

            {/* Bottom Row */}
            <div className="flex items-end justify-between relative z-10">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-white/60">CARDHOLDER</div>
                <div className="text-base sm:text-lg font-extrabold tracking-widest">
                  {card.holderName || "NABILA RAHMAN"}
                </div>
              </div>
              {/* Mastercard Emblem */}
              <div className="flex items-center">
                <span className="w-8 h-8 rounded-full bg-[#EB001B]/90 inline-block" />
                <span className="w-8 h-8 rounded-full bg-[#F79E1B]/90 inline-block -ml-3" />
              </div>
            </div>
          </motion.div>

          {/* Quick Card Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                updateCard({ frozen: !card.frozen });
                showToast(
                  card.frozen ? "Card Unfrozen ✓" : "Card Frozen Instantly ❄️",
                  card.frozen ? "Ready for contactless & online payments." : "All card transactions paused."
                );
              }}
              className={`py-3.5 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 transition ${
                card.frozen
                  ? "bg-[#78FF38] text-[#0D0924] shadow-limeglow"
                  : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25"
              }`}
            >
              <Snowflake className="w-4 h-4" />
              {card.frozen ? "Unfreeze Card" : "1-Tap Freeze Card"}
            </button>

            <button
              onClick={() => updateCard({ revealed: !card.revealed })}
              className="py-3.5 rounded-2xl font-extrabold text-sm glass-card inline-flex items-center justify-center gap-2 hover:border-[#4100FF] transition"
            >
              {card.revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {card.revealed ? "Hide Virtual Numbers" : "Reveal Virtual Numbers"}
            </button>
          </div>

          {/* Personalize Card Color & Name */}
          <div className="glass-card rounded-3xl p-5 space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#4100FF] dark:text-[#78FF38]" /> Personalize Your Physical Card
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-500">Printed Name</label>
                <input
                  value={card.holderName}
                  maxLength={22}
                  onChange={(e) => updateCard({ holderName: e.target.value.toUpperCase() })}
                  className="w-full mt-1 px-3 py-2 rounded-xl text-xs font-extrabold uppercase bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Card Colorway</label>
                <div className="flex gap-2 mt-1">
                  {[
                    { id: "electric" as const, label: "Electric", dot: "bg-[#4100FF]" },
                    { id: "midnight" as const, label: "Midnight", dot: "bg-[#0D0924]" },
                    { id: "lime-edge" as const, label: "Forest", dot: "bg-emerald-600" },
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => updateCard({ theme: c.id })}
                      className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                        card.theme === c.id
                          ? "border-[#78FF38] bg-[#78FF38]/15"
                          : "border-slate-200 dark:border-white/10"
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${c.dot}`} />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Security Controls, Limits & 24-TXN Fee Waiver */}
        <div className="lg:col-span-6 space-y-5">
          {/* Card Fee Waiver Ring */}
          <div className="glass-card rounded-3xl p-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#4100FF] dark:text-[#78FF38]">
                ANNUAL FEE WAIVER TRACKER
              </div>
              <h3 className="text-lg font-extrabold mt-0.5">
                {txCountTowardWaiver} / 24 transactions this year
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Just 2 taps a month keeps your Numberless Mastercard <strong>৳0 annual fee</strong>.
              </p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-[#2500D8] text-[#78FF38] font-extrabold text-base flex items-center justify-center shrink-0">
              {Math.round((txCountTowardWaiver / 24) * 100)}%
            </div>
          </div>

          {/* Spending Limit & Toggles */}
          <div className="glass-card rounded-3xl p-6 space-y-5">
            <div>
              <div className="flex justify-between text-sm font-extrabold mb-2">
                <span>Daily Card Spending Limit</span>
                <span className="text-[#2500D8] dark:text-[#78FF38]">{formatBDT(card.dailyLimit)}</span>
              </div>
              <input
                type="range"
                min={500}
                max={25000}
                step={500}
                value={card.dailyLimit}
                onChange={(e) => updateCard({ dailyLimit: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            <div className="space-y-3 pt-2 border-t border-black/5 dark:border-white/10">
              {[
                {
                  key: "onlinePayments" as const,
                  label: "E-Commerce & Online Payments",
                  desc: "Daraz, Foodpanda, Pathao & subscriptions",
                  icon: ShoppingBag,
                  val: card.onlinePayments,
                },
                {
                  key: "contactless" as const,
                  label: "Contactless Tap-to-Pay (POS)",
                  desc: "Instant NFC tap at campus cafés & stores",
                  icon: Wifi,
                  val: card.contactless,
                },
                {
                  key: "internationalPayments" as const,
                  label: "International / Dual-Currency",
                  desc: "Requires passport endorsement in live app",
                  icon: Globe,
                  val: card.internationalPayments,
                },
              ].map((ctrl) => {
                const Icon = ctrl.icon;
                return (
                  <div key={ctrl.key} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-[#4100FF]/12 text-[#2500D8] dark:text-[#78FF38] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-sm font-bold">{ctrl.label}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{ctrl.desc}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => updateCard({ [ctrl.key]: !ctrl.val })}
                      className={`w-12 h-7 rounded-full p-1 transition ${
                        ctrl.val ? "bg-[#78FF38]" : "bg-slate-300 dark:bg-white/15"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-[#0D0924] transition-transform ${
                          ctrl.val ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card Transactions */}
          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#78FF38]" /> Recent Card Activity
              </h3>
            </div>
            <div className="space-y-2">
              {cardTxs.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="flex justify-between items-center p-2.5 rounded-xl bg-[#F5F3FF] dark:bg-white/5 text-xs"
                >
                  <div>
                    <div className="font-bold">{t.title}</div>
                    <div className="text-slate-500 text-[11px]">{t.merchant}</div>
                  </div>
                  <div className="font-extrabold">–{formatBDT(t.amount)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
