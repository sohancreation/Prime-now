"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, ShieldCheck, X } from "lucide-react";
import { Transaction } from "@/types";
import { formatBDT } from "@/lib/aiEngine";

interface PendingTx {
  title: string;
  merchant: string;
  amount: number;
  isCredit: boolean;
  fee?: number;
  subtitle?: string;
}

interface Props {
  pending: PendingTx | null;
  onCancel: () => void;
  onConfirm: () => Transaction;
}

export function TransactionReceiptModal({ pending, onCancel, onConfirm }: Props) {
  const [phase, setPhase] = useState<"confirm" | "processing" | "success">("confirm");
  const [doneTx, setDoneTx] = useState<Transaction | null>(null);

  if (!pending) return null;

  const handleConfirm = () => {
    setPhase("processing");
    setTimeout(() => {
      const created = onConfirm();
      setDoneTx(created);
      setPhase("success");
    }, 800);
  };

  const handleClose = () => {
    setPhase("confirm");
    setDoneTx(null);
    onCancel();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3">
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="w-full max-w-[384px] rounded-[30px] bg-white dark:bg-[#161138] border border-[#2500D8]/20 dark:border-white/15 p-5 shadow-2xl text-[#0D0924] dark:text-white"
        >
          {phase === "confirm" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#4100FF]/12 dark:bg-[#78FF38]/15 text-[#2500D8] dark:text-[#78FF38]">
                  <ShieldCheck className="w-3.5 h-3.5" /> SIMULATED CONFIRM
                </span>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center py-2">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {pending.title}
                </div>
                <div className="text-4xl font-extrabold mt-1 text-[#2500D8] dark:text-[#78FF38]">
                  {pending.isCredit ? "+" : ""}
                  {formatBDT(pending.amount)}
                </div>
                <div className="text-xs font-semibold mt-1 opacity-80">{pending.merchant}</div>
              </div>

              <div className="rounded-2xl bg-[#F5F3FF] dark:bg-white/5 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Service Fee</span>
                  <span className="font-extrabold text-emerald-600 dark:text-[#78FF38]">
                    {pending.fee ? `৳${pending.fee}` : "৳0 (Free)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Mode</span>
                  <span className="font-extrabold">Local Demo Simulation</span>
                </div>
              </div>

              {pending.subtitle && (
                <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                  {pending.subtitle}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={handleClose}
                  className="py-3 rounded-2xl border border-slate-200 dark:border-white/15 text-xs font-extrabold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className="py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] text-xs font-extrabold shadow-limeglow"
                >
                  Confirm &amp; Pay ✓
                </button>
              </div>
            </div>
          )}

          {phase === "processing" && (
            <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-12 h-12 text-[#4100FF] dark:text-[#78FF38] animate-spin" />
              <div className="text-base font-extrabold">Processing Simulated Payment…</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Updating your live আজ কত? safe number
              </div>
            </div>
          )}

          {phase === "success" && doneTx && (
            <div className="space-y-4 text-center">
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 280, damping: 16 }}
                className="w-16 h-16 mx-auto rounded-full bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38] flex items-center justify-center"
              >
                <CheckCircle2 className="w-10 h-10" />
              </motion.div>
              <div>
                <div className="text-lg font-extrabold">Done! (Demo Receipt) ✨</div>
                <div className="text-3xl font-extrabold text-[#2500D8] dark:text-[#78FF38] mt-1">
                  {doneTx.isCredit ? "+" : "–"}
                  {formatBDT(doneTx.amount)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {doneTx.merchant}
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F3FF] dark:bg-white/5 p-3 text-xs space-y-1 text-left">
                <div className="flex justify-between">
                  <span className="text-slate-500">Demo Txn ID</span>
                  <span className="font-mono font-extrabold">{doneTx.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Reward Earned</span>
                  <span className="font-extrabold text-[#4100FF] dark:text-[#78FF38]">+25 XP</span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-3 rounded-2xl bg-[#2500D8] text-white text-xs font-extrabold"
              >
                Back to App
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
