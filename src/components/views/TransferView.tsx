"use client";

import React, { useState } from "react";
import { Send, Building2, Smartphone, PlusCircle, Banknote, Share2, Check } from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { TransactionReceiptModal } from "@/components/TransactionReceiptModal";
import { formatBDT } from "@/lib/aiEngine";

type TransferTab = "send" | "bank" | "mfs" | "add" | "cashout";

export function TransferView() {
  const { state, metrics, recordTransaction, showToast } = usePrimeNow();
  const [tab, setTab] = useState<TransferTab>("send");
  const [selectedContact, setSelectedContact] = useState(state.contacts[1]);
  const [recipient, setRecipient] = useState("Rafiul Islam · 01819-887766");
  const [provider, setProvider] = useState("bKash");
  const [bankName, setBankName] = useState("BRAC Bank PLC");
  const [amount, setAmount] = useState("500");
  const [note, setNote] = useState("");
  const [copiedCard, setCopiedCard] = useState(false);

  const [pending, setPending] = useState<{
    title: string;
    merchant: string;
    amount: number;
    isCredit: boolean;
    fee?: number;
    subtitle?: string;
  } | null>(null);

  const hide = state.settings.hideBalance;

  const initiate = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.round(Number(amount));
    if (!num || num <= 0) {
      showToast("Enter a valid amount", "Minimum ৳10 for demo transfer");
      return;
    }

    if (tab === "add") {
      setPending({
        title: `Add Money (${provider} / Bank)`,
        merchant: `Pull from ${provider}`,
        amount: num,
        isCredit: true,
        fee: 0,
        subtitle: "Astha-style 1-tap pull into Prime NOW — simulated demo credit.",
      });
    } else if (tab === "cashout") {
      setPending({
        title: "ATM Cash Out (Simulated)",
        merchant: "Prime Bank ATM · Cardless Code",
        amount: num,
        isCredit: false,
        fee: 0,
        subtitle: "Free at Prime Bank ATMs (vs ৳18.50/1k at MFS agents).",
      });
    } else if (tab === "mfs") {
      setPending({
        title: `Prime NOW → ${provider} Transfer`,
        merchant: `${provider} · ${recipient}`,
        amount: num,
        isCredit: false,
        fee: 0,
        subtitle: "Prime NOW to MFS transfers are ৳0 fee.",
      });
    } else if (tab === "bank") {
      setPending({
        title: "NPSB Interbank Transfer",
        merchant: `${bankName} · ${recipient}`,
        amount: num,
        isCredit: false,
        fee: 0,
        subtitle: "Instant NPSB transfer (demo simulation).",
      });
    } else {
      setPending({
        title: "Prime NOW Send Money",
        merchant: recipient,
        amount: num,
        isCredit: false,
        fee: 0,
        subtitle: "Instant zero-fee Prime NOW P2P transfer (demo).",
      });
    }
  };

  const confirmPending = () => {
    const p = pending!;
    return recordTransaction({
      title: p.title,
      merchant: p.merchant,
      amount: p.amount,
      isCredit: p.isCredit,
      category: p.isCredit ? "Income" : "Transfer",
      kind: p.isCredit ? "income" : "transfer",
      channel: tab === "mfs" ? "MFS" : tab === "bank" || tab === "add" ? "NPSB" : "Prime NOW",
      note: note || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <TransactionReceiptModal
        pending={pending}
        onCancel={() => setPending(null)}
        onConfirm={confirmPending}
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#4100FF] dark:text-[#78FF38]">
            MONEY MOVEMENT · ZERO-FEE RAILS
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">Send, Add &amp; Transfer Money</h1>
        </div>
        <div className="glass-card rounded-2xl px-4 py-2 text-xs font-bold">
          Available Spend Pool:{" "}
          <span className="text-[#2500D8] dark:text-[#78FF38] text-sm font-extrabold">
            {formatBDT(metrics.remainingSpendPool, hide)}
          </span>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "send" as TransferTab, label: "Send Money", icon: Send },
          { id: "mfs" as TransferTab, label: "To bKash / Nagad", icon: Smartphone },
          { id: "bank" as TransferTab, label: "Bank Transfer (NPSB)", icon: Building2 },
          { id: "add" as TransferTab, label: "Add Money / Pull", icon: PlusCircle },
          { id: "cashout" as TransferTab, label: "Cash Out (ATM)", icon: Banknote },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition ${
                active
                  ? "bg-[#2500D8] text-white shadow-glow"
                  : "glass-card hover:border-[#4100FF]"
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-[#78FF38]" : ""}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Transfer Form */}
        <form onSubmit={initiate} className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
          {/* Saved Contacts (My Bennys) */}
          {tab !== "add" && tab !== "cashout" && (
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                My Bennys (Unified Saved Contacts)
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {state.contacts.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => {
                      setSelectedContact(c);
                      setRecipient(`${c.name} · ${c.phone}`);
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border shrink-0 transition ${
                      selectedContact.id === c.id
                        ? "bg-[#2500D8] text-white border-[#2500D8]"
                        : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10"
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-white"
                      style={{ backgroundColor: c.color }}
                    >
                      {c.initials}
                    </span>
                    <div className="text-left">
                      <div className="text-xs font-extrabold leading-tight">{c.name}</div>
                      <div className="text-[10px] opacity-75">{c.bank}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contextual Provider / Bank Selector */}
          {(tab === "mfs" || tab === "add") && (
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {tab === "add" ? "Pull From Source" : "Select MFS Wallet (৳0 Fee)"}
              </label>
              <div className="grid grid-cols-3 gap-2.5 mt-2">
                {(tab === "add"
                  ? ["Prime Bank (My Prime)", "bKash Pull", "Other Bank NPSB"]
                  : ["bKash", "Nagad", "Rocket"]
                ).map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setProvider(p)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition ${
                      provider === p
                        ? "bg-[#78FF38] text-[#0D0924] border-[#78FF38]"
                        : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "bank" && (
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Destination Bank (NPSB Instant)
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full mt-2 px-4 py-3 rounded-2xl text-sm font-bold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
              >
                <option>BRAC Bank PLC</option>
                <option>The City Bank PLC</option>
                <option>Eastern Bank PLC (EBL)</option>
                <option>Dutch-Bangla Bank PLC</option>
                <option>Prime Bank PLC (My Prime)</option>
              </select>
            </div>
          )}

          {tab !== "add" && tab !== "cashout" && (
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Recipient Name / Number
              </label>
              <input
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full mt-2 px-4 py-3 rounded-2xl text-sm font-bold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Amount (BDT ৳)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full mt-2 px-4 py-3.5 rounded-2xl text-2xl font-extrabold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15 text-[#2500D8] dark:text-[#78FF38]"
            />
            <div className="flex flex-wrap gap-2 mt-2.5">
              {[200, 500, 1000, 2000, 5000].map((preset) => (
                <button
                  type="button"
                  key={preset}
                  onClick={() => setAmount(String(preset))}
                  className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#F5F3FF] dark:bg-white/10 hover:bg-[#78FF38] hover:text-[#0D0924] transition"
                >
                  ৳{preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Reference / Note (Optional)
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Mess rent, Kacchi share, Monthly allowance…"
              className="w-full mt-2 px-4 py-2.5 rounded-2xl text-sm bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm hover:brightness-105 shadow-limeglow transition"
          >
            Review Simulated{" "}
            {tab === "add"
              ? "Add Money"
              : tab === "cashout"
              ? "ATM Cash Out"
              : "Transfer"}
          </button>
        </form>

        {/* Right: "Basha Theke Taka" Shareable Parent Funding Card + Recent Transfers */}
        <div className="lg:col-span-5 space-y-5">
          <div className="prime-gradient rounded-3xl p-6 text-white shadow-glow">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#78FF38]">
              SHAREABLE PARENT FUNDING CARD
            </div>
            <div className="font-bn text-2xl font-bold mt-1">“বাসা থেকে টাকা” কার্ড</div>
            <p className="text-xs text-white/80 mt-1.5 leading-relaxed">
              Forward this Bangla card to Ma/Baba on WhatsApp. From Prime Bank (My Prime) it is{" "}
              <strong className="text-[#78FF38]">৳0 fee</strong>; from any other bank it is ≤৳10 (saving up to ৳185 vs. agent cash-out).
            </p>

            <div className="mt-4 rounded-2xl bg-black/30 border border-white/15 p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white/65">Account Holder</span>
                <span className="font-bold">{state.userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/65">Prime NOW A/C</span>
                <span className="font-mono font-bold text-[#78FF38]">{state.accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/65">Routing Bank</span>
                <span className="font-bold">Prime Bank PLC (Digital)</span>
              </div>
            </div>

            <button
              onClick={() => {
                setCopiedCard(true);
                navigator.clipboard?.writeText(
                  `মা, এই মাসের টাকা আমার Prime NOW অ্যাকাউন্টে পাঠিয়ে দিও (ক্যাশ-আউট চার্জ লাগবে না!): ${state.accountNumber} · Prime Bank PLC`
                );
                showToast("Parent Card Copied!", "Ready to forward on WhatsApp / Messenger");
                setTimeout(() => setCopiedCard(false), 2000);
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#78FF38] text-[#0D0924] font-extrabold text-xs inline-flex items-center justify-center gap-2 hover:brightness-105 transition"
            >
              {copiedCard ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copiedCard ? "Copied Bangla Message!" : "Copy & Forward to Ma / Baba"}
            </button>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <h3 className="font-extrabold text-sm mb-3">Recent Transfers &amp; Deposits</h3>
            <div className="space-y-2">
              {state.transactions
                .filter((t) => t.kind === "transfer" || t.kind === "income")
                .slice(0, 4)
                .map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#F5F3FF] dark:bg-white/5 text-xs"
                  >
                    <div>
                      <div className="font-bold">{tx.title}</div>
                      <div className="text-slate-500 text-[11px]">{tx.merchant}</div>
                    </div>
                    <div
                      className={`font-extrabold ${
                        tx.isCredit ? "text-emerald-600 dark:text-[#78FF38]" : ""
                      }`}
                    >
                      {tx.isCredit ? "+" : "–"}
                      {formatBDT(tx.amount, hide)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
