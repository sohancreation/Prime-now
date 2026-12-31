"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  QrCode,
  Smartphone,
  Zap,
  Flame,
  Droplets,
  Wifi,
  GraduationCap,
  Store,
  ScanLine,
} from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { TransactionReceiptModal } from "@/components/TransactionReceiptModal";
import { TxCategory } from "@/types";

const BILL_SERVICES = [
  { id: "qr", label: "Bangla QR", icon: QrCode, provider: "Universal Bangla QR (39L+ shops)", category: "Tea & Snacks" as TxCategory, defaultAmt: 120 },
  { id: "recharge", label: "Mobile Recharge", icon: Smartphone, provider: "Grameenphone / Robi / Banglalink", category: "Bills & Utilities" as TxCategory, defaultAmt: 100 },
  { id: "electricity", label: "Electricity", icon: Zap, provider: "DESCO / DPDC / NESCO Prepaid", category: "Bills & Utilities" as TxCategory, defaultAmt: 850 },
  { id: "gas", label: "Gas Bill", icon: Flame, provider: "Titas Gas Transmission", category: "Bills & Utilities" as TxCategory, defaultAmt: 550 },
  { id: "water", label: "Water Bill", icon: Droplets, provider: "Dhaka WASA", category: "Bills & Utilities" as TxCategory, defaultAmt: 350 },
  { id: "internet", label: "Internet Wi-Fi", icon: Wifi, provider: "Link3 / AmberIT / Carnival", category: "Bills & Utilities" as TxCategory, defaultAmt: 700 },
  { id: "education", label: "Education Fees", icon: GraduationCap, provider: "Tuition / Exam / Library Fee", category: "Education" as TxCategory, defaultAmt: 2500 },
  { id: "merchant", label: "Merchant Pay", icon: Store, provider: "Daraz / Foodpanda / Shwapno", category: "Shopping" as TxCategory, defaultAmt: 450 },
];

const QR_MERCHANTS = [
  { name: "Mama's Campus Cha Tong", item: "Cha + Singara", amount: 60, cat: "Tea & Snacks" as TxCategory },
  { name: "Nilkhet Print & Photocopy", item: "Lecture Slides Pack", amount: 140, cat: "Education" as TxCategory },
  { name: "Kacchi Express Dhanmondi", item: "Half Mutton Kacchi", amount: 280, cat: "Food & Dining" as TxCategory },
  { name: "Shwapno Express Mart", item: "Hostel Groceries", amount: 420, cat: "Shopping" as TxCategory },
];

export function PaymentsView() {
  const { recordTransaction } = usePrimeNow();
  const [selected, setSelected] = useState(BILL_SERVICES[0]);
  const [accountRef, setAccountRef] = useState("01711-889900");
  const [merchantName, setMerchantName] = useState("Mama's Campus Cha Tong");
  const [amount, setAmount] = useState("120");
  const [scanning, setScanning] = useState(false);

  const [pending, setPending] = useState<{
    title: string;
    merchant: string;
    amount: number;
    isCredit: boolean;
    subtitle?: string;
  } | null>(null);

  const handleSelectService = (svc: (typeof BILL_SERVICES)[number]) => {
    setSelected(svc);
    setAmount(String(svc.defaultAmt));
    setMerchantName(svc.provider);
  };

  const simulateQrScan = (m: (typeof QR_MERCHANTS)[number]) => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setMerchantName(m.name);
      setAmount(String(m.amount));
      setPending({
        title: `Bangla QR Pay · ${m.item}`,
        merchant: m.name,
        amount: m.amount,
        isCredit: false,
        subtitle: "Zero-fee Bangla QR payment · updates your আজ কত? number immediately.",
      });
    }, 650);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.round(Number(amount));
    if (!num || num <= 0) return;
    setPending({
      title: `${selected.label} Payment`,
      merchant: selected.id === "qr" ? merchantName : `${merchantName} (${accountRef})`,
      amount: num,
      isCredit: false,
      subtitle: "Simulated bill/merchant payment — updates demo balance & insights.",
    });
  };

  return (
    <div className="space-y-6">
      <TransactionReceiptModal
        pending={pending}
        onCancel={() => setPending(null)}
        onConfirm={() =>
          recordTransaction({
            title: pending!.title,
            merchant: pending!.merchant,
            amount: pending!.amount,
            isCredit: false,
            category: selected.category,
            kind: selected.id === "qr" || selected.id === "merchant" ? "expense" : "bills",
            channel: selected.id === "qr" ? "Bangla QR" : "Prime NOW",
          })
        }
      />

      <div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#4100FF] dark:text-[#78FF38]">
          PAYMENTS &amp; BANGLA QR · 39 LAKH+ SHOPS
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight mt-1">Bills, Recharge &amp; Bangla QR</h1>
      </div>

      {/* 8-Service Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {BILL_SERVICES.map((svc) => {
          const Icon = svc.icon;
          const active = selected.id === svc.id;
          return (
            <button
              key={svc.id}
              onClick={() => handleSelectService(svc)}
              className={`p-3 rounded-2xl flex flex-col items-center gap-2 text-center transition border ${
                active
                  ? "bg-[#2500D8] text-white border-[#2500D8] shadow-glow"
                  : "glass-card hover:border-[#4100FF]"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "text-[#78FF38]" : "text-[#4100FF] dark:text-[#78FF38]"}`} />
              <span className="text-xs font-extrabold leading-tight">{svc.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Bangla QR Scanner Viewfinder */}
        <div className="lg:col-span-5 prime-gradient rounded-3xl p-6 text-white flex flex-col justify-between shadow-glow">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#78FF38]">
                BANGLA QR SCANNER (DEMO)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold">
                ৳0 Fee
              </span>
            </div>

            {/* Simulated Viewfinder */}
            <div className="relative h-52 rounded-2xl bg-black/45 border-2 border-[#78FF38]/60 flex flex-col items-center justify-center overflow-hidden">
              <motion.div
                animate={{ y: [-70, 70, -70] }}
                transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                className="w-4/5 h-0.5 bg-[#78FF38] shadow-[0_0_16px_#78FF38]"
              />
              <ScanLine className="w-12 h-12 text-[#78FF38]/80 absolute" />
              <div className="absolute bottom-3 text-xs font-bold text-white/80">
                {scanning ? "Decoding Bangla QR Merchant…" : "Tap any campus merchant below to simulate scan"}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/70">
              1-Tap Demo Bangla QR Merchants
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QR_MERCHANTS.map((m) => (
                <button
                  key={m.name}
                  onClick={() => simulateQrScan(m)}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#78FF38] hover:text-[#0D0924] text-left transition border border-white/15"
                >
                  <div className="text-xs font-extrabold truncate">{m.name}</div>
                  <div className="text-[11px] opacity-80">
                    {m.item} · <strong>৳{m.amount}</strong>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bill / Recharge Payment Form */}
        <form onSubmit={handlePaySubmit} className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold">{selected.label}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{selected.provider}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38] text-xs font-extrabold">
              Instant Demo Pay
            </span>
          </div>

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              {selected.id === "qr" ? "Merchant Name" : "Biller / Provider"}
            </label>
            <input
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              className="w-full mt-2 px-4 py-3 rounded-2xl text-sm font-bold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
            />
          </div>

          {selected.id !== "qr" && (
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {selected.id === "recharge" ? "Mobile Number" : "Account / Meter / Student ID"}
              </label>
              <input
                value={accountRef}
                onChange={(e) => setAccountRef(e.target.value)}
                className="w-full mt-2 px-4 py-3 rounded-2xl text-sm font-bold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Payment Amount (৳)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full mt-2 px-4 py-3.5 rounded-2xl text-2xl font-extrabold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15 text-[#2500D8] dark:text-[#78FF38]"
            />
            <div className="flex flex-wrap gap-2 mt-2.5">
              {[50, 100, 300, 700, 1200].map((v) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => setAmount(String(v))}
                  className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#F5F3FF] dark:bg-white/10 hover:bg-[#78FF38] hover:text-[#0D0924] transition"
                >
                  ৳{v}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#2500D8] hover:bg-[#4100FF] text-white font-extrabold text-sm shadow-glow transition"
          >
            Pay ৳{amount || 0} (Simulated)
          </button>
        </form>
      </div>
    </div>
  );
}
