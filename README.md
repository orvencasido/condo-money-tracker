# AdriOrbs - Condo Expenses

Minimalist, matcha-themed Progressive Web App (PWA) designed for iPhone, iPad, and desktop to track condo bills and weekly shared expenses.

## Features

- **To Pay** — Add, check/uncheck (auto-records Date Paid), edit, and delete recurring condo bills with optional amounts.
- **Weekly Sheets** — Organize expenses by week (`Week 1`, `Week 2`, etc.), track **Name**, **Amount (₱)**, **Paid By** (`Adrianne`, `Orven`, `Adrianne & Orven`, or `Others`), **Mode of Payment** (`GCash`, `Cash`, `Maribank`, `Metrobank`, `BPI`, `Maya`, or custom), and **Date**.
- **Automatic Totals & Split** — Live weekly total plus per-person breakdown (`Adrianne`, `Orven`, `Shared`).
- **Excel Export** — One-tap export of any week to `.xlsx` with formatted amounts and a `TOTAL` row.
- **Shared PIN Lock** — Minimalist iOS-style passcode screen (`NEXT_PUBLIC_APP_PIN`).
- **iOS / iPadOS PWA Ready** — Standalone display, safe-area insets, Apple Touch Icon, and native iOS font stack.

## Setup

### 1. Configure Environment Variables

Copy `.env.example` to `.env.local` and paste your Supabase URL, publishable key, and desired shared PIN:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
NEXT_PUBLIC_APP_PIN=1234
```

### 2. Run Supabase Schema & Data Migration

1. Open your Supabase Dashboard → **SQL Editor**.
2. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and run it.
3. This creates the `to_pay_items`, `weeks`, and `weekly_expenses` tables, sets up RLS policies, and migrates all existing data (`To Pay` + `Week 1` through `Week 4`). It is safe to re-run without duplicating rows.

### 3. Run Locally

```bash
npm install
npm run dev
```

## Install on iPhone / iPad (PWA)

1. Open your deployed URL in **Safari** on iPhone or iPad.
2. Tap the **Share** button.
3. Tap **Add to Home Screen**.

## 6-Hour Expense Reminders (iOS / iPadOS / Desktop Push)

1. Generate VAPID keys once:
   ```bash
   npx web-push generate-vapid-keys
   ```
2. Add these environment variables in `.env.local` and your hosting provider (e.g., Vercel):
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT` (e.g., `mailto:you@example.com`)
   - `CRON_SECRET` (optional bearer token for `/api/push/send`)
3. Run the `push_subscriptions` SQL block in [`supabase/schema.sql`](./supabase/schema.sql) inside your Supabase SQL Editor.
4. Open the installed Home Screen app, tap the **Bell** icon in the top right, toggle **Every 6 hours** on, and tap **Send Test Notification** to verify.
5. [`vercel.json`](./vercel.json) automatically triggers `/api/push/send` every 6 hours (`0 */6 * * *`). You can also trigger `GET /api/push/send` from any free cron service (like cron-job.org) with header `Authorization: Bearer <CRON_SECRET>`.
