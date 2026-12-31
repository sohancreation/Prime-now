export type NavSection =
  | "home"
  | "aaj-koto"
  | "transfer"
  | "payments"
  | "cards"
  | "savings"
  | "split"
  | "ai"
  | "memes"
  | "insights"
  | "rewards"
  | "settings";

export type TxCategory =
  | "Tea & Snacks"
  | "Food & Dining"
  | "Transport"
  | "Bills & Utilities"
  | "Rent & Mess"
  | "Shopping"
  | "Transfer"
  | "Savings"
  | "Income"
  | "Education"
  | "Friends & Split";

export type TxKind = "income" | "expense" | "transfer" | "bills" | "savings";

export interface Transaction {
  id: string;
  title: string;
  merchant: string;
  amount: number; // positive number; direction determined by isCredit
  isCredit: boolean;
  category: TxCategory;
  kind: TxKind;
  date: string; // ISO date string
  dayOfMonth: number;
  note?: string;
  channel: "Bangla QR" | "Prime NOW" | "Numberless Card" | "NPSB" | "MFS" | "Voice AI" | "Scheduled";
  simulated: true;
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  bank: string;
  initials: string;
  color: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  banglaTitle: string;
  target: number;
  saved: number;
  deadline: string; // YYYY-MM-DD
  icon: "mountain" | "phone" | "laptop" | "shield" | "book" | "sparkles";
  color: string;
  monthlyAuto: number;
}

export interface SplitExpense {
  id: string;
  title: string;
  total: number;
  paidBy: string; // member name
  date: string;
  shares: Record<string, number>;
  settledBy: string[];
}

export interface SplitGroup {
  id: string;
  name: string;
  emoji: string;
  members: string[];
  expenses: SplitExpense[];
}

export interface Challenge {
  id: string;
  title: string;
  banglaTag: string;
  description: string;
  xp: number;
  progress: number;
  target: number;
  unit: string;
  joined: boolean;
  completed: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  type: "meme" | "tx" | "ai" | "reward";
  read: boolean;
}

export interface CardSettings {
  holderName: string;
  theme: "electric" | "midnight" | "lime-edge";
  frozen: boolean;
  onlinePayments: boolean;
  internationalPayments: boolean;
  contactless: boolean;
  dailyLimit: number;
  revealed: boolean;
}

export interface BudgetPlan {
  monthlyIncoming: number;
  rentAndMess: number;
  phoneAndWifi: number;
  savingsAllocation: number;
  remainingDays: number;
}

export interface AppSettings {
  darkMode: boolean;
  language: "en" | "bn";
  memeMode: boolean;
  haptics: boolean;
  hideBalance: boolean;
}

export interface PrimeNowState {
  userName: string;
  userTitle: string;
  accountNumber: string;
  budget: BudgetPlan;
  spentToday: number;
  transactions: Transaction[];
  contacts: Contact[];
  goals: SavingsGoal[];
  splitGroups: SplitGroup[];
  card: CardSettings;
  xp: number;
  streakDays: number;
  challenges: Challenge[];
  notifications: NotificationItem[];
  settings: AppSettings;
  personality: string | null;
  dpsAccounts: Array<{ id: string; name: string; monthly: number; months: number; rate: number; balance: number }>;
  fdrAccounts: Array<{ id: string; name: string; principal: number; months: number; rate: number }>;
}
