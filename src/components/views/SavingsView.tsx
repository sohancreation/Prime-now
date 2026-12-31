"use client";

import React, { useState } from "react";
import { Mountain, Smartphone, Laptop, Shield, BookOpen, Sparkles, Plus, TrendingUp, Landmark } from "lucide-react";
import { usePrimeNow } from "@/context/PrimeNowContext";
import { formatBDT } from "@/lib/aiEngine";

const GOAL_ICONS = {
  mountain: Mountain,
  phone: Smartphone,
  laptop: Laptop,
  shield: Shield,
  book: BookOpen,
  sparkles: Sparkles,
};

export function SavingsView() {
  const { state, contributeToGoal, addGoal, openDps, openFdr } = usePrimeNow();
  const [subTab, setSubTab] = useState<"goals" | "dps" | "fdr" | "sanchaypatra">("goals");

  // New Goal Form
  const [newTitle, setNewTitle] = useState("");
  const [newTarget, setNewTarget] = useState("15000");
  const [newDeadline, setNewDeadline] = useState("2027-09-01");

  // Flexi DPS Simulator
  const [dpsMonthly, setDpsMonthly] = useState(1000);
  const [dpsMonths, setDpsMonths] = useState(12);
  const dpsRate = dpsMonths >= 24 ? 9.25 : 8.5;
  const dpsPrincipal = dpsMonthly * dpsMonths;
  const dpsMaturity = Math.round(dpsPrincipal * (1 + (dpsRate / 100) * ((dpsMonths + 1) / 24)));

  // FDR Simulator
  const [fdrPrincipal, setFdrPrincipal] = useState(5000);
  const [fdrMonths, setFdrMonths] = useState(6);
  const fdrRate = fdrMonths >= 12 ? 9.75 : 9.25;
  const fdrReturn = Math.round(fdrPrincipal * (1 + (fdrRate / 100) * (fdrMonths / 12)));

  // Sanchaypatra Estimator
  const [spAmount, setSpAmount] = useState(50000);
  const spAnnualReturn = Math.round(spAmount * 0.115);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || Number(newTarget) <= 0) return;
    addGoal({
      title: newTitle.trim(),
      banglaTitle: newTitle.trim(),
      target: Math.round(Number(newTarget)),
      saved: 0,
      deadline: newDeadline,
      icon: "sparkles",
      color: "#78FF38",
      monthlyAuto: Math.round(Number(newTarget) / 6),
    });
    setNewTitle("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#4100FF] dark:text-[#78FF38]">
            WEALTH THAT GROWS WITH YOU
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">
            Goals, Flexi DPS, FDR &amp; Sanchaypatra
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "goals" as const, label: "Savings Goals" },
            { id: "dps" as const, label: "Now Flexi DPS" },
            { id: "fdr" as const, label: "Fixed Deposit (FDR)" },
            { id: "sanchaypatra" as const, label: "Sanchaypatra" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                subTab === t.id
                  ? "bg-[#2500D8] text-white shadow-glow"
                  : "glass-card hover:border-[#4100FF]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* GOALS TAB */}
      {subTab === "goals" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {state.goals.map((g) => {
              const Icon = GOAL_ICONS[g.icon] ?? Sparkles;
              const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
              const remaining = Math.max(0, g.target - g.saved);
              return (
                <div key={g.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-2xl bg-[#4100FF]/15 text-[#2500D8] dark:text-[#78FF38] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <h3 className="font-extrabold text-base leading-tight">{g.title}</h3>
                          <div className="font-bn text-xs text-slate-500">{g.banglaTitle}</div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#78FF38]/20 text-[#11691C] dark:text-[#78FF38]">
                        {pct}%
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span>{formatBDT(g.saved)} saved</span>
                        <span className="text-slate-500">Target {formatBDT(g.target)}</span>
                      </div>
                      <div className="h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#4100FF] to-[#78FF38] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                        {remaining === 0
                          ? "🎉 Goal achieved! Ready to celebrate."
                          : `${formatBDT(remaining)} to go · Target date: ${g.deadline}`}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {[200, 500, 1000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => contributeToGoal(g.id, amt)}
                        className="flex-1 py-2 rounded-xl text-xs font-extrabold bg-[#F5F3FF] dark:bg-white/10 hover:bg-[#78FF38] hover:text-[#0D0924] transition"
                      >
                        +৳{amt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Create New Goal Card */}
          <form onSubmit={handleCreateGoal} className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-4 h-fit">
            <div className="flex items-center gap-2 font-extrabold text-base">
              <Plus className="w-5 h-5 text-[#4100FF] dark:text-[#78FF38]" /> Create New Goal
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Start a Sajek trip, laptop, or semester fee vault. Hit 100% to trigger confetti &amp; +200 XP!
            </p>
            <div>
              <label className="text-xs font-bold text-slate-500">Goal Name</label>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Cox's Bazar Trip / MacBook"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Target Amount (৳)</label>
              <input
                type="number"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Target Date</label>
              <input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0D0924] border border-slate-200 dark:border-white/15"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm hover:brightness-105 shadow-limeglow transition"
            >
              Launch Goal Vault
            </button>
          </form>
        </div>
      )}

      {/* FLEXI DPS TAB */}
      {subTab === "dps" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#78FF38]" /> Now Flexi DPS Simulator
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Deposit any amount, any day — no penalty if a student month gets tight.
            </p>
            <div>
              <div className="flex justify-between text-sm font-extrabold mb-2">
                <span>Monthly Deposit</span>
                <span className="text-[#4100FF] dark:text-[#78FF38]">{formatBDT(dpsMonthly)} / mo</span>
              </div>
              <input
                type="range"
                min={250}
                max={10000}
                step={250}
                value={dpsMonthly}
                onChange={(e) => setDpsMonthly(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm font-extrabold mb-2">
                <span>Tenure</span>
                <span>{dpsMonths} months ({dpsRate}% est. p.a.)</span>
              </div>
              <div className="flex gap-2">
                {[6, 12, 24, 36].map((m) => (
                  <button
                    key={m}
                    onClick={() => setDpsMonths(m)}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold ${
                      dpsMonths === m ? "bg-[#2500D8] text-white" : "bg-slate-100 dark:bg-white/10"
                    }`}
                  >
                    {m} mo
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl prime-gradient text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#78FF38] uppercase">Estimated Maturity Value</div>
                <div className="text-4xl font-extrabold mt-1">{formatBDT(dpsMaturity)}</div>
                <div className="text-xs text-white/75 mt-1">
                  Your deposits: {formatBDT(dpsPrincipal)} · Est. profit: +{formatBDT(dpsMaturity - dpsPrincipal)}
                </div>
              </div>
              <button
                onClick={() => openDps(`Flexi DPS (${dpsMonths}m)`, dpsMonthly, dpsMonths, dpsRate)}
                className="px-5 py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm hover:brightness-105 shrink-0"
              >
                Open Demo DPS
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3">
            <h3 className="font-extrabold text-base">Your Active Demo DPS Accounts</h3>
            {state.dpsAccounts.map((d) => (
              <div key={d.id} className="p-4 rounded-2xl bg-[#F5F3FF] dark:bg-white/5 flex justify-between items-center">
                <div>
                  <div className="font-extrabold text-sm">{d.name}</div>
                  <div className="text-xs text-slate-500">
                    {formatBDT(d.monthly)}/mo · {d.months} months · {d.rate}%
                  </div>
                </div>
                <div className="font-extrabold text-[#2500D8] dark:text-[#78FF38]">
                  {formatBDT(d.balance)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FDR TAB */}
      {subTab === "fdr" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
            <h2 className="text-xl font-extrabold">Instant Fixed Deposit (FDR from ৳1,000)</h2>
            <div>
              <div className="flex justify-between text-sm font-extrabold mb-2">
                <span>Deposit Principal</span>
                <span className="text-[#4100FF] dark:text-[#78FF38]">{formatBDT(fdrPrincipal)}</span>
              </div>
              <input
                type="range"
                min={1000}
                max={100000}
                step={1000}
                value={fdrPrincipal}
                onChange={(e) => setFdrPrincipal(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="flex gap-2">
              {[3, 6, 12, 24].map((m) => (
                <button
                  key={m}
                  onClick={() => setFdrMonths(m)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold ${
                    fdrMonths === m ? "bg-[#2500D8] text-white" : "bg-slate-100 dark:bg-white/10"
                  }`}
                >
                  {m} Months
                </button>
              ))}
            </div>
            <div className="rounded-2xl bg-[#151036] text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#78FF38] font-extrabold">EST. MATURITY ({fdrRate}% P.A.)</div>
                <div className="text-3xl font-extrabold mt-1">{formatBDT(fdrReturn)}</div>
              </div>
              <button
                onClick={() => openFdr(`Instant FDR (${fdrMonths}m)`, fdrPrincipal, fdrMonths, fdrRate)}
                className="px-5 py-3 rounded-2xl bg-[#78FF38] text-[#0D0924] font-extrabold text-sm"
              >
                Create Demo FDR
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3">
            <h3 className="font-extrabold text-base">Active Demo FDRs</h3>
            {state.fdrAccounts.map((f) => (
              <div key={f.id} className="p-4 rounded-2xl bg-[#F5F3FF] dark:bg-white/5 flex justify-between">
                <div>
                  <div className="font-extrabold text-sm">{f.name}</div>
                  <div className="text-xs text-slate-500">{f.months} months · {f.rate}% p.a.</div>
                </div>
                <div className="font-extrabold text-[#2500D8] dark:text-[#78FF38]">{formatBDT(f.principal)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SANCHAYPATRA TAB */}
      {subTab === "sanchaypatra" && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl prime-gradient text-[#78FF38] flex items-center justify-center">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#4100FF] dark:text-[#78FF38]">
                  GOVERNMENT-BACKED WEALTH · ZERO BRANCH QUEUES
                </span>
                <h2 className="text-2xl font-extrabold">National Savings Certificate (সঞ্চয়পত্র)</h2>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-extrabold">
              Casebook Roadmap Integration
            </span>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Unlike MFS wallets that stop at micro-savings, Prime NOW bridges young earners directly into sovereign{" "}
            <strong>National Savings Certificates (Sanchaypatra)</strong> — letting graduates like Rafi invest from their phone without visiting a branch counter.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div className="space-y-3">
              <div className="flex justify-between text-sm font-extrabold">
                <span>Illustrative Investment</span>
                <span className="text-[#4100FF] dark:text-[#78FF38]">{formatBDT(spAmount)}</span>
              </div>
              <input
                type="range"
                min={10000}
                max={500000}
                step={10000}
                value={spAmount}
                onChange={(e) => setSpAmount(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-xs text-slate-500">
                *Illustrative ~11.5% gross annual benchmark before applicable source tax. Subject to National Savings Directorate rules.
              </div>
            </div>

            <div className="prime-gradient rounded-2xl p-5 text-white">
              <div className="text-xs font-extrabold text-[#78FF38] uppercase">Est. Annual Gross Yield</div>
              <div className="text-4xl font-extrabold mt-1">+{formatBDT(spAnnualReturn)} / yr</div>
              <div className="text-xs text-white/75 mt-1">
                ≈ {formatBDT(Math.round(spAnnualReturn / 12))}/month passive income stream
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
