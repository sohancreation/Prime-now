# Prime NOW — আজ কত?

**One number for today.**  
*"The question every student asks. The bank that answers it."*

An interactive, next-generation digital banking web application prototype designed for Bangladeshi Gen Z. Built with **Next.js 15, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, and Recharts**.

> **Interactive Demonstration Notice:** This application is a frontend concept prototype using simulated Bangladeshi (`৳`) demo data persisted locally in `localStorage`. It requires **no login, no OTP, and no API keys**, and is **not** connected to live banking rails.

---

## Core Experience: আজ কত?

With a typical monthly student allowance of **৳10,000**:
- **Hostel Rent & Mess:** `৳4,300` (protected)
- **Phone & Wi-Fi:** `৳700` (protected)
- **Flexi DPS Savings Goal:** `৳1,000` (protected)
- **Available Spend Pool:** `৳4,000` ÷ `30 days` → **`৳133 / day`**

Every simulated spend, transfer, goal deposit, or plan slider change dynamically recalculates today's safe balance and tomorrow's daily number in real time—with zero judgment or scolding.

---

## Included Modules (12 Interactive Views)

1. **Home Dashboard** — Animated welcome screen, live `আজ কত?` counter & circular ring, `Try Spend ৳90` / `৳400` live recalculation, KPI cards, quick actions, daily tips, and streak pulse.
2. **আজ কত? Planner** — Live monthly budget sliders, transparent formula breakdown, proportional split bar, and What-If spending simulator.
3. **Send Money & Cash** — Send Money, bKash/Nagad MFS (simulated), Bank Transfer (NPSB), Add Money, Cash Out, `My Bennys` saved contacts, copyable Bangla **“বাসা থেকে টাকা” Parent Card**, and 3-step confirmation → processing → receipt modal.
4. **Payments & Bangla QR** — Animated Bangla QR scanner viewfinder with instant merchant presets, Mobile Recharge, Electricity, Gas, Water, Internet, Education Fees, and Merchant Pay.
5. **Numberless Mastercard** — Interactive 3D hover card, 1-tap Freeze/Unfreeze, Virtual Numbers Reveal, printed name & colorways, 24-TXN annual fee waiver tracker, daily limit slider, and channel toggles.
6. **Savings & Wealth** — Goal-based savings with confetti rewards, **Now Flexi DPS** simulator, **Fixed Deposit (FDR)** simulator, and **Sanchaypatra** information & estimator.
7. **Split NOW** — Create groups, split bills equally or unequally, inspect net who-owes-whom balances, and settle up in 1 tap.
8. **PRIME AI** — Banglish Voice & Text Expense Logger (supports Bangla digits `০-৯`, Banglish, and English with Web Speech API + text fallback), Live-Data AI Financial Chat, Spending Coach, and Simulated AI Receipt OCR Scanner → Split NOW handoff.
9. **NOW MEMES (`টাকা শেষ, হাসি শেষ না!`)** — Contextual Bangladeshi financial memes, Meme of the Day, **Meme Generator with 10 original student-life templates & PNG Canvas download**, Spotify-style **5-slide Meme Wrapped** (downloadable PNG), **4-question Financial Personality Quiz**, and XP Challenges.
10. **Financial Insights** — Interactive Recharts area, donut, bar, and line charts plus full filterable transaction history (`All`, `Income`, `Expense`, `Transfer`, `Bills`, `Savings`).
11. **Rewards** — Duolingo-style XP progression across 5 levels (*Money Beginner* → *Money Legend*), 14-day streak tracker, 8 dynamic achievement badges, weekly habit challenges, and live demo leaderboard.
12. **Settings** — Dark / Light mode, English / বাংলা UI toggle, Gen Z Meme Mode, Privacy Balance Mask, Haptics, and 1-click **Reset Demo Data**.

---

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

For a production build:

```bash
npm run build
npm run start
```
