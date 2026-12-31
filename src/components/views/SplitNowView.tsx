"use client";

import React, { useState } from "react";
import { Users, Plus, CheckCircle2, Receipt, ArrowRight } from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { formatBDT } from "@/lib/aiEngine";

export function SplitNowView() {
  const { state, addSplitGroup, addSplitExpense, settleSplitMember } = usePrimeNow();
  const [activeGroupId, setActiveGroupId] = useState(state.splitGroups[0]?.id ?? "");

  // New group
  const [newGroupName, setNewGroupName] = useState("");
  const [newMembers, setNewMembers] = useState("Nabila (You), Tasnim, Rafi, Farhan");

  // New expense
  const [expTitle, setExpTitle] = useState("Kacchi Treat");
  const [expTotal, setExpTotal] = useState("1200");
  const [paidBy, setPaidBy] = useState("Nabila (You)");
  const [splitMode, setSplitMode] = useState<"equal" | "custom">("equal");
  const [customShares, setCustomShares] = useState<Record<string, string>>({});

  const group = state.splitGroups.find((g) => g.id === activeGroupId) ?? state.splitGroups[0];

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const members = newMembers
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    if (members.length < 2) return;
    addSplitGroup(newGroupName.trim(), "🎉", members);
    setNewGroupName("");
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!group) return;
    const total = Math.round(Number(expTotal));
    if (!total || total <= 0) return;

    const shares: Record<string, number> = {};
    if (splitMode === "equal") {
      const perPerson = Math.round(total / group.members.length);
      group.members.forEach((m) => {
        shares[m] = perPerson;
      });
    } else {
      group.members.forEach((m) => {
        shares[m] = Math.round(Number(customShares[m] || 0));
      });
    }

    addSplitExpense(group.id, {
      title: expTitle || "Shared Expense",
      total,
      paidBy,
      date: new Date().toISOString().slice(0, 10),
      shares,
      settledBy: [paidBy],
    });
    setExpTitle("");
    setExpTotal("");
  };

  // Compute who owes whom in active group
  const balances: Record<string, number> = {};
  if (group) {
    group.members.forEach((m) => (balances[m] = 0));
    group.expenses.forEach((exp) => {
      Object.entries(exp.shares).forEach(([member, amt]) => {
        if (member === exp.paidBy || exp.settledBy.includes(member)) return;
        balances[member] = (balances[member] ?? 0) - amt;
        balances[exp.paidBy] = (balances[exp.paidBy] ?? 0) + amt;
      });
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#4100FF] dark:text-[#78FF38]">
          SPLIT NOW · ZERO AWKWARD FRIEND REMINDERS
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight mt-1">
          Group Bills, Hostel Mess &amp; Hangout Splits
        </h1>
      </div>

      {/* Group Selector Pills */}
      <div className="flex flex-wrap gap-2.5">
        {state.splitGroups.map((g) => (
          <button
            key={g.id}
            onClick={() => {
              setActiveGroupId(g.id);
              setPaidBy(g.members[0] ?? "Nabila (You)");
            }}
            className={`px-4 py-2.5 rounded-2xl text-sm font-extrabold inline-flex items-center gap-2 transition ${
              group?.id === g.id
                ? "bg-[#2500D8] text-white shadow-glow"
                : "glass-card hover:border-[#4100FF]"
            }`}
          >
            <span>{g.emoji}</span> {g.name}
            <span className="text-[11px] opacity-75">({g.members.length})</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Group Expenses + Balances */}
        <div className="lg:col-span-7 space-y-5">
          {group && (
            <>
              {/* Who Owes Whom Summary */}
              <div className="prime-gradient rounded-3xl p-6 text-white shadow-glow">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#78FF38]">
                      NET GROUP BALANCES · {group.name}
                    </div>
                    <div className="text-sm text-white/75 mt-0.5">
                      Live tracking so friend loans never vanish
                    </div>
                  </div>
                  <Users className="w-6 h-6 text-[#78FF38]" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {group.members.map((m) => {
                    const bal = balances[m] ?? 0;
                    return (
                      <div key={m} className="rounded-2xl bg-white/10 border border-white/15 p-3">
                        <div className="text-xs font-bold truncate">{m}</div>
                        <div
                          className={`text-lg font-extrabold mt-1 ${
                            bal > 0
                              ? "text-[#78FF38]"
                              : bal < 0
                              ? "text-rose-300"
                              : "text-white/70"
                          }`}
                        >
                          {bal > 0 ? `+৳${bal}` : bal < 0 ? `–৳${Math.abs(bal)}` : "Settled"}
                        </div>
                        <div className="text-[10px] text-white/65">
                          {bal > 0 ? "Gets back" : bal < 0 ? "Owes group" : "All clear"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Expense List with 1-Tap Settle */}
              <div className="glass-card rounded-3xl p-6 space-y-4">
                <h2 className="font-extrabold text-base flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" /> Shared Bills
                </h2>
                {group.expenses.length === 0 ? (
                  <p className="text-sm text-slate-500">No expenses yet — add one on the right!</p>
                ) : (
                  group.expenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-2xl bg-[#F5F3FF] dark:bg-white/5 p-4 border border-black/5 dark:border-white/10 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-extrabold text-base">{exp.title}</div>
                          <div className="text-xs text-slate-500">
                            Paid by <strong>{exp.paidBy}</strong> · {exp.date}
                          </div>
                        </div>
                        <div className="text-xl font-extrabold text-[#2500D8] dark:text-[#78FF38]">
                          {formatBDT(exp.total)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {Object.entries(exp.shares).map(([member, share]) => {
                          const isSettled = exp.settledBy.includes(member);
                          return (
                            <div
                              key={member}
                              className="flex items-center justify-between px-3 py-2 rounded-xl bg-white dark:bg-[#0D0924] text-xs"
                            >
                              <div>
                                <span className="font-bold">{member}</span>
                                <span className="text-slate-500 ml-1.5">৳{share}</span>
                              </div>
                              {isSettled ? (
                                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-[#78FF38] font-extrabold">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                                </span>
                              ) : (
                                <button
                                  onClick={() => settleSplitMember(group.id, exp.id, member)}
                                  className="px-2.5 py-1 rounded-lg bg-[#78FF38] text-[#0D0924] font-extrabold hover:brightness-105 inline-flex items-center gap-1"
                                >
                                  Settle <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Right: Add Shared Expense + Create Group */}
        <div className="lg:col-span-5 space-y-5">
          {group && (
            <form onSubmit={handleAddExpense} className="glass-card rounded-3xl p-6 space-y-4">
              <h3 className="font-extrabold text-base">Add Bill to {group.name}</h3>
              <div>
                <label className="text-xs font-bold text-slate-500">Bill Description</label>
                <input
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g., 4 friends dinner"
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500">Total Bill (৳)</label>
                  <input
                    type="number"
                    value={expTotal}
                    onChange={(e) => setExpTotal(e.target.value)}
                    placeholder="1200"
                    className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm font-extrabold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500">Paid By</label>
                  <select
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value)}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
                  >
                    {group.members.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Equal vs Unequal Toggle */}
              <div className="flex gap-2">
                {(["equal", "custom"] as const).map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setSplitMode(m)}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold capitalize ${
                      splitMode === m ? "bg-[#2500D8] text-white" : "bg-slate-100 dark:bg-white/10"
                    }`}
                  >
                    {m} Split
                  </button>
                ))}
              </div>

              {splitMode === "equal" && Number(expTotal) > 0 && (
                <div className="rounded-xl bg-[#78FF38]/15 text-[#11691C] dark:text-[#78FF38] px-3.5 py-2 text-xs font-extrabold">
                  Each of {group.members.length} friends owes ৳
                  {Math.round(Number(expTotal) / group.members.length)}
                </div>
              )}

              {splitMode === "custom" && (
                <div className="space-y-2">
                  {group.members.map((m) => (
                    <div key={m} className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{m}</span>
                      <input
                        type="number"
                        value={customShares[m] ?? ""}
                        onChange={(e) =>
                          setCustomShares((prev) => ({ ...prev, [m]: e.target.value }))
                        }
                        placeholder="৳ share"
                        className="w-28 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
                      />
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm hover:brightness-105 shadow-limeglow transition"
              >
                Split Expense Now
              </button>
            </form>
          )}

          {/* Create New Group */}
          <form onSubmit={handleAddGroup} className="glass-card rounded-3xl p-5 space-y-3">
            <div className="font-extrabold text-sm flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#4100FF] dark:text-[#78FF38]" /> Create New Group
            </div>
            <input
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name (e.g., Sylhet Trip Squad)"
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
            />
            <input
              value={newMembers}
              onChange={(e) => setNewMembers(e.target.value)}
              placeholder="Comma-separated friend names"
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#2500D8] text-white text-xs font-extrabold hover:bg-[#4100FF] transition"
            >
              Create Split Group
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
