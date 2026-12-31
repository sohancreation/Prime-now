import { PrimeNowState, TxCategory } from "@/types";

const BANGLA_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function normalizeBanglaNumbers(input: string): string {
  return input.replace(/[০-৯]/g, (d) => BANGLA_DIGITS[d] ?? d);
}

export interface ParsedExpense {
  amount: number;
  title: string;
  merchant: string;
  category: TxCategory;
  confidence: number;
  raw: string;
}

export function parseBanglishExpense(rawInput: string): ParsedExpense | null {
  const normalized = normalizeBanglaNumbers(rawInput).trim();
  const match = normalized.match(/(\d+(?:,\d{3})*(?:\.\d+)?)/);
  if (!match) return null;

  const amount = Math.round(parseFloat(match[1].replace(/,/g, "")));
  if (!amount || amount <= 0) return null;

  const low = normalized.toLowerCase();

  let category: TxCategory = "Shopping";
  let title = "Quick Expense";
  let merchant = "Cash / Local Merchant";

  if (/(cha|চা|tea|coffee|কফি|singara|সিঙ্গারা|samosa|biscuit|tong|টং|snack)/.test(low)) {
    category = "Tea & Snacks";
    title = /coffee|কফি/.test(low) ? "Coffee & Snacks" : "Tong Cha & Snacks";
    merchant = "Campus Cha Tong";
  } else if (/(rickshaw|রিকশা|cng|সিএনজি|bus|বাস|uber|pathao|ভাড়া|vara|transport|metro)/.test(low)) {
    category = "Transport";
    title = /rickshaw|রিকশা/.test(low) ? "Rickshaw Fare" : "City Transport";
    merchant = "Local Transport";
  } else if (/(burger|বার্গার|kacchi|কাচ্চি|biryani|বিরিয়ানি|pizza|food|খাবার|lunch|dinner|breakfast|ভাত|rice|restaurant|cafe|ক্যাফে)/.test(low)) {
    category = "Food & Dining";
    title = /burger|বার্গার/.test(low)
      ? "Burger Treat"
      : /kacchi|কাচ্চি|biryani|বিরিয়ানি/.test(low)
      ? "Kacchi / Biryani Meal"
      : "Food & Dining";
    merchant = "Dhaka Food Spot";
  } else if (/(bondhu|বন্ধু|friend|dost|দোস্ত|dhar|ধার|lend|split|দিলাম)/.test(low)) {
    category = "Friends & Split";
    title = "Lent to Friend (Track on Split NOW)";
    merchant = "Friend Transfer";
  } else if (/(wifi|ওয়াইফাই|internet|net|recharge|রিচার্জ|mb|electricity|বিদ্যুৎ|bill|বিল|gas|wasa)/.test(low)) {
    category = "Bills & Utilities";
    title = "Utility / Recharge Bill";
    merchant = "Digital Bill Pay";
  } else if (/(book|বই|print|photocopy|ফটোকপি|pen|khata|tuition|fee|ফি|exam)/.test(low)) {
    category = "Education";
    title = "Study & Print Expense";
    merchant = "Campus Stationery";
  } else if (/(rent|ভাড়া|mess|মেস|hostel|হোস্টেল)/.test(low)) {
    category = "Rent & Mess";
    title = "Hostel / Mess Payment";
    merchant = "Mess Manager";
  } else if (/(save|সাজেক|sajek|dps|জমা)/.test(low)) {
    category = "Savings";
    title = "Savings Deposit";
    merchant = "Now Flexi DPS";
  }

  return {
    amount,
    title,
    merchant,
    category,
    confidence: 0.96,
    raw: rawInput,
  };
}

export function computeBudgetMetrics(state: PrimeNowState) {
  const { monthlyIncoming, rentAndMess, phoneAndWifi, savingsAllocation, remainingDays } = state.budget;
  const protectedTotal = rentAndMess + phoneAndWifi + savingsAllocation;
  const availableMonthlySpend = Math.max(0, monthlyIncoming - protectedTotal);
  const safeDays = Math.max(1, remainingDays);
  const dailyLimitStart = Math.round(availableMonthlySpend / safeDays);
  const remainingSpendPool = Math.max(0, availableMonthlySpend - state.spentToday);
  const remainingToday = dailyLimitStart - state.spentToday;
  const tomorrowLimit =
    safeDays > 1 ? Math.max(0, Math.round(remainingSpendPool / (safeDays - 1))) : remainingSpendPool;
  const totalBalance = Math.max(0, protectedTotal + remainingSpendPool);

  return {
    protectedTotal,
    availableMonthlySpend,
    dailyLimitStart,
    remainingSpendPool,
    remainingToday,
    tomorrowLimit,
    totalBalance,
  };
}

export function generatePrimeAiReply(question: string, state: PrimeNowState): string {
  const q = normalizeBanglaNumbers(question).toLowerCase();
  const m = computeBudgetMetrics(state);

  const foodTotal = state.transactions
    .filter((t) => !t.isCredit && (t.category === "Food & Dining" || t.category === "Tea & Snacks"))
    .reduce((acc, t) => acc + t.amount, 0);

  const chaTotal = state.transactions
    .filter((t) => !t.isCredit && t.category === "Tea & Snacks")
    .reduce((acc, t) => acc + t.amount, 0);

  const sajekGoal = state.goals.find((g) => g.title.toLowerCase().includes("sajek"));

  // Check affordability query with explicit number
  const numMatch = q.match(/(\d+(?:,\d{3})*)/);
  if (/(afford|পারবো|parbo|dinner|spend|খরচ|buy|কিনব)/.test(q) && numMatch) {
    const cost = parseInt(numMatch[1].replace(/,/g, ""), 10);
    const afterPool = Math.max(0, m.remainingSpendPool - cost);
    const nextDays = Math.max(1, state.budget.remainingDays - 1);
    const newTomorrow = Math.round(afterPool / nextDays);

    if (cost <= m.remainingToday) {
      return `Yes! ৳${cost.toLocaleString()} fits comfortably inside today's ৳${m.dailyLimitStart} limit. You'll still have ৳${(m.remainingToday - cost).toLocaleString()} left today — and tomorrow stays around ৳${newTomorrow}/day. Go enjoy it! 🎉`;
    }
    return `You can do ৳${cost.toLocaleString()} without touching your protected Rent (৳${state.budget.rentAndMess.toLocaleString()}) or Sajek fund — no scolding! Just know it exceeds today's ৳${m.dailyLimitStart} safe number by ৳${(cost - m.remainingToday).toLocaleString()}, so tomorrow's limit eases smoothly from ৳${m.dailyLimitStart} → ৳${newTomorrow}/day. Want to split it on Split NOW to cut your share in half?`;
  }

  if (/(sajek|সাজেক|trip|ঘুরতে)/.test(q)) {
    const remaining = sajekGoal ? Math.max(0, sajekGoal.target - sajekGoal.saved) : 1800;
    return `Sajek is super close! ⛰️ Your Sajek fund already holds ৳${(sajekGoal?.saved ?? 4200).toLocaleString()} of ৳${(sajekGoal?.target ?? 6000).toLocaleString()} (only ৳${remaining.toLocaleString()} left). If you keep your ৳${state.budget.savingsAllocation.toLocaleString()}/month Flexi DPS + sweep just ৳30/day of leftover tea budget, you'll hit 100% before next month ends — zero calls home needed!`;
  }

  if (/(food|খাবার|tea|cha|চা|eat|week)/.test(q)) {
    return `Across your recent history, you spent ৳${foodTotal.toLocaleString()} on Food & Tea (including ৳${chaTotal.toLocaleString()} at tea stalls ☕). That's your #1 variable leak! Cutting just ৳15/day of snack/cha spend saves ৳450/month — nearly half your Sajek deposit.`;
  }

  if (/(save|জমাব|সঞ্চয়|1000|১০০০)/.test(q)) {
    return `Easy 3-step blueprint to lock ৳1,000+ this month:\n1. Your Day-1 Auto-Split already locks ৳${state.budget.savingsAllocation.toLocaleString()} into Now Flexi DPS.\n2. Pay via Bangla QR instead of agent cash-outs (saves up to ৳185 per ৳10,000).\n3. Use Split NOW on group meals so ৳200–300 friend IOUs actually come back!`;
  }

  if (/(তাড়াতাড়ি|শেষ|run out|running out|broke|কেন|why)/.test(q)) {
    return `তিনটা কারণে মাসের ২০–২২ তারিখেই টাকা শেষ হয়ে যায়:\n১. ভাড়া আর হাতখরচ একসাথে থাকলে ব্যালেন্স দেখে মনে হয় অনেক টাকা আছে।\n২. প্রতিদিন ছোট ছোট চা/রিকশা খরচ (৳৫০–১০০) মাসে ৳২,০০০+ হয়ে যায়।\n৩. বন্ধুদের ধার দেওয়া টাকা (Split NOW ছাড়া) হিসাবের বাইরে চলে যায়।\n\nPrime NOW-এর 'আজ কত?' (৳${m.dailyLimitStart}/দিন) শুধু এই ৩টা লিক বন্ধ করার জন্যই বানানো!`;
  }

  return `Here's your live snapshot, ${state.userName.split(" ")[0]}:\n• Today's safe spend (আজ কত?): ৳${m.dailyLimitStart} (৳${Math.max(0, m.remainingToday)} remaining today)\n• Protected money: ৳${m.protectedTotal.toLocaleString()} (Rent + Wi-Fi + Flexi DPS)\n• Remaining spend pool: ৳${m.remainingSpendPool.toLocaleString()} across ${state.budget.remainingDays} days.\n\nTry asking: "Can I afford a ৳500 dinner today?" or log an expense in Banglish like "Cha 40 taka"!`;
}

export function formatBDT(amount: number, hide = false): string {
  if (hide) return "৳••••";
  const sign = amount < 0 ? "–" : "";
  return `${sign}৳${Math.abs(Math.round(amount)).toLocaleString("en-IN")}`;
}
