"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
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
  const [step, setStep] = useState<"confirm" | "processing" | "success">("confirm");
  const [completedTx, setCompletedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    if (pending) {
      setStep("confirm");
      setCompletedTx(null);
    }
  }, [pending]);

  if (!pending) return null;

  const handleConfirm = () => {
    setStep("processing");
    setTimeout(() => {
      const tx = onConfirm();
      setCompletedTx(tx);
      setStep("success");
    }, 900);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92 }}
          className="w-full max-w-md rounded-3xl bg-white dark:bg-[#151036] border border-[#2500D8]/20 dark:border-white/15 p-6 shadow-2xl relative"
        >
          <button
            onClick={onCancel}
            className="absolute right-4 top-4 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {step === "confirm" && (
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4100FF]/10 dark:bg-[#78FF38]/15 text-[#2500D8] dark:text-[#78FF38] text-xs font-bold mb-4">
                <ShieldCheck className="w-3.5 h-3.5" /> SIMULATED TRANSACTION PREVIEW
              </div>
              <h3 className="text-xl font-extrabold">Confirm {pending.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {pending.subtitle || "Demo transaction — no real money will move."}
              </p>

              <div className="my-5 rounded-2xl bg-[#F5F3FF] dark:bg-[#0D0924] p-5 border border-[#2500D8]/10 dark:border-white/10">
                <div className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">
                  Amount
                </div>
                <div className="text-4xl font-extrabold mt-1 text-[#2500D8] dark:text-[#78FF38]">
                  {pending.isCredit ? "+" : ""}
                  {formatBDT(pending.amount)}
                </div>
                <div className="mt-4 space-y-2 text-sm border-t border-black/10 dark:border-white/10 pt-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Recipient / Source</span>
                    <span className="font-bold">{pending.merchant}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Prime NOW Fee</span>
                    <span className="font-bold text-emerald-600 dark:text-[#78FF38]">
                      {pending.fee ? formatBDT(pending.fee) : "৳0 (Free)"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={onCancel}
                  className="py-3 rounded-2xl font-bold text-sm border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className="py-3 rounded-2xl font-extrabold text-sm bg-[#78FF38] text-[#0D0924] hover:brightness-105 shadow-limeglow transition"
                >
                  Confirm Demo
                </button>
              </div>
            </div>
          )}

          {step === "processing" && (
            <div className="py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#4100FF]/15 dark:bg-[#4100FF]/30 flex items-center justify-center mx-auto mb-4">
                <Loader2 className="w-8 h-8 text-[#4100FF] dark:text-[#78FF38] animate-spin" />
              </div>
              <h3 className="text-lg font-extrabold">Processing Simulated Transfer…</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Recalculating your <span className="font-bn font-bold">আজ কত?</span> safe daily number
              </p>
            </div>
          )}

          {step === "success" && completedTx && (
            <div className="text-center py-2">
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="w-16 h-16 rounded-full bg-[#78FF38] text-[#0D0924] flex items-center justify-center mx-auto mb-4 shadow-limeglow"
              >
                <CheckCircle2 className="w-9 h-9" />
              </motion.div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#4100FF]/10 dark:bg-[#78FF38]/15 text-[#2500D8] dark:text-[#78FF38] mb-2">
                <Sparkles className="w-3.5 h-3.5" /> DEMO RECEIPT · +25 XP
              </div>
              <h3 className="text-2xl font-extrabold">
                {completedTx.isCredit ? "+" : ""}
                {formatBDT(completedTx.amount)}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{completedTx.merchant}</p>

              <div className="my-5 rounded-2xl bg-[#F5F3FF] dark:bg-[#0D0924] p-4 text-left text-xs space-y-2 border border-black/5 dark:border-white/10">
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-bold">{completedTx.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Channel</span>
                  <span className="font-bold">{completedTx.channel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-bold text-emerald-600 dark:text-[#78FF38]">Simulated Success</span>
                </div>
              </div>

              <button
                onClick={onCancel}
                className="w-full py-3.5 rounded-2xl font-extrabold text-sm bg-[#2500D8] text-white hover:bg-[#4100FF] transition"
              >
                Done — Back to Dashboard
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
