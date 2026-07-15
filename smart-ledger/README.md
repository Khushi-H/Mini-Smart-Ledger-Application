# 💰 Smart Ledger — AI-powered expense & budget tracker

A full-stack income/expense tracker with **monthly budgets per category**, a **safe-to-spend buffer**, a **Time Machine** that lets you scrub through your real balance history and simulate hypothetical future bills or income, and two **Gemini-powered AI features**: an expense advisor and a receipt scanner.

Built with **Next.js (TypeScript)** on the frontend and **NestJS** on the backend.

---

## 🆕 What's new in this update

**Account & security**

- **Email verification via OTP** — new accounts get a 6-digit code by email (2-minute expiry) and must verify before they can sign in.
- **Forgot / reset password via OTP** — request a reset code by email, confirm it, set a new password.
- **Show/hide password** toggle on every password field.
- **Light/Dark mode** — a toggle in the sidebar (and on the auth pages) that re-themes the whole app instantly and remembers your choice.
- **Redesigned landing page** — the page you land on at `/` is now an actual marketing/welcome page instead of an instant redirect.

**AI features (Google Gemini, free tier)**

- **"Guilt-Free" Expense Advisor** — on the Insights page, ask "Can I afford this?" for anything you're considering buying; it weighs your real balance, this month's spending, and your budgets, and gives a verdict (Go for it! / Wait a bit / Strictly avoid) with a short explanation.
- **Smart OCR Receipt Scanner** — on the Add Transaction form, upload/snap a photo of a receipt and it auto-fills amount, date, merchant name, and category for you to review and save.

**Fixes**

- **Time Machine "what-if" simulation** — a hypothetical transaction added for "today" (offset 0) now actually applies instead of leaving the projected balance/graph flat.
- **Budgets** now filter strictly to the current calendar month/year, so a transaction from another month can no longer leak into this month's progress bar.
- **Overview dashboard** now scopes its totals to the active month instead of an ever-growing all-time total, and stays in sync with the Time Machine slider (scrub to a past date and Overview reflects that date).
- **Transactions** — you can now **view** full details, **update**, or **delete** any transaction (previously only delete existed).

**Carried over from the previous update**

- Monthly budgets per category with a live progress bar and over-budget warning.
- Safe-to-spend buffer, set in Settings.
- CSV export of all transactions.
- Sidebar navigation (Overview, Transactions, Budgets, Insights, Settings), confirmation modals, and toast notifications.

---

## 🧱 Tech stack

| Layer           | Technology                                                                       |
| --------------- | -------------------------------------------------------------------------------- |
| Frontend        | Next.js 14 (App Router) + React + TypeScript + Tailwind CSS                      |
| Backend         | NestJS + TypeORM + JWT auth (Passport)                                           |
| Database        | SQLite (`better-sqlite3`) — a local file, zero cost, zero setup                  |
| Email           | Nodemailer (any SMTP provider) — powers OTP verification & password reset emails |
| AI              | Google Gemini API (free tier) — powers the Expense Advisor & Receipt Scanner     |
| Fonts           | Self-hosted via `@fontsource` (Sora, Inter, IBM Plex Mono)                       |
| Charts/diagrams | Hand-rolled SVG                                                                  |

---

## 🔑 Environment variables

### Backend (`backend/.env` — copy from `backend/.env.example`)

| Variable                                              | Required? | Notes                                                                                                                                 |
| ----------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                                                | No        | Defaults to `4000`                                                                                                                    |
| `JWT_SECRET`                                          | **Yes**   | Any long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`                  |
| `JWT_EXPIRES_IN`                                      | No        | Defaults to `7d`                                                                                                                      |
| `DB_PATH`                                             | No        | Defaults to `ledger.sqlite`                                                                                                           |
| `CORS_ORIGIN`                                         | **Yes**   | The frontend's URL (e.g. `http://localhost:3000`, or your deployed frontend URL)                                                      |
| `GEMINI_API_KEY`                                      | No        | Free key from [aistudio.google.com](https://aistudio.google.com). Leave blank to disable the two AI features gracefully               |
| `GEMINI_MODEL`                                        | No        | Defaults to `gemini-3-flash-preview`                                                                                                  |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | No        | Any SMTP provider. Leave blank in local dev — OTP codes print to the console instead of emailing, so the flow is still fully testable |
| `MAIL_FROM`                                           | No        | Defaults to a generic sender name                                                                                                     |

### Frontend (`frontend/.env.local` — copy from `frontend/.env.local.example`)

| Variable              | Required? | Notes                                                                                                                          |
| --------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL` | **Yes**   | The backend's API base URL, e.g. `http://localhost:4000/api` locally, or `https://your-backend.onrender.com/api` in production |

> ⚠️ Never commit a real `.env` or `.env.local` file — only the `.example` versions (with placeholder values) belong in the repo. `.gitignore` already excludes the real ones.

---

## 🚀 Running it locally

You'll need **Node.js 18+ (an LTS version, e.g. 20 or 22)** and **npm**.

> ⚠️ If you're on **Node.js v24** and `npm install` fails in `backend` with a `better-sqlite3` / `node-gyp` error, switch to a Node LTS version, or make sure `backend/package.json` pins `"better-sqlite3": "^12.0.0"`.

### 1. Backend (NestJS API)

```bash
cd backend
cp .env.example .env
# open .env and fill in JWT_SECRET at minimum; GEMINI_* and SMTP_* are optional
npm install
npm run build
npm run start:dev
```

The API starts on **http://localhost:4000/api**. A `ledger.sqlite` file is created automatically on first run.

### 2. Frontend (Next.js app)

Open a **second terminal**:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

The app runs on **http://localhost:3000**.

### Running the production build instead

```bash
# backend
cd backend && npm run build && npm run start:prod

# frontend
cd frontend && npm run build && npm run start
```

---

## 🗂️ Project structure

```
smart-ledger/
├── backend/                        # NestJS API
│   └── src/
│       ├── auth/                   # register/login/logout, OTP verify+resend,
│       │                           #   forgot/reset password, JWT strategy & guard
│       ├── users/                  # user entity/service + /users/me profile endpoint
│       ├── transactions/           # CRUD for income/expense entries
│       ├── analytics/              # Time Machine (past scrubber + what-if simulator)
│       ├── budgets/                # per-category monthly budgets
│       ├── ai/                     # NEW - Gemini-powered advisor + receipt scanner
│       └── common/                 # date-range filter helper, OTP helper, mail service
└── frontend/                       # Next.js app
    └── src/
        ├── app/
        │   ├── page.tsx             # NEW - attractive landing page
        │   ├── login/, register/    # auth pages (password show/hide)
        │   ├── verify-otp/          # NEW - signup OTP entry + 2-min countdown
        │   ├── forgot-password/     # NEW - request a reset code
        │   ├── reset-password/      # NEW - confirm code + set new password
        │   └── dashboard/
        │       ├── layout.tsx        # sidebar shell
        │       ├── page.tsx          # Overview tab (month/anchor-scoped)
        │       ├── transactions/     # Transactions tab (view/update/delete + CSV export)
        │       ├── budgets/          # Budgets tab
        │       ├── insights/         # Time Machine + AI Expense Advisor
        │       └── settings/         # profile + safe-to-spend buffer
        ├── components/
        │   ├── Sidebar.tsx, ConfirmModal.tsx, ToastProvider.tsx, BudgetsPanel.tsx
        │   ├── TransactionForm.tsx, TransactionList.tsx, TransactionDetailModal.tsx (NEW - view)
        │   ├── CategoryChart.tsx, StatCard.tsx, TimeMachine.tsx, AuthShell.tsx
        │   ├── PasswordInput.tsx      # NEW - reusable show/hide password field
        │   ├── ThemeToggle.tsx        # NEW - light/dark switch
        │   ├── ExpenseAdvisor.tsx     # NEW - "Can I afford this?" AI card
        │   └── ReceiptScanner.tsx     # NEW - photo-to-form AI upload
        ├── hooks/
        │   ├── useAuth.tsx            # JWT auth context (register/verify/login/reset flows)
        │
        │   └── useDateAnchor.tsx      # global "which date am I viewing" context
        └── lib/
            ├── api.ts                 # typed API client
            ├── date.ts                # month/date helpers
            └── csv.ts                 # client-side CSV export helper
```

---

## ☁️ Deploying to Render

This repo is a **monorepo**: one GitHub repo containing both `backend/` and `frontend/` as subfolders. On Render, you create **two separate Web Services** from the same repo, each pointed at its own subfolder via **Root Directory**.

### 1. Push to GitHub

```bash
git init                       # only if not already a git repo
git add .
git commit -m "Smart Ledger: AI features, OTP auth, dark mode, bug fixes"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

A public repo is fine **as long as your real `.env` files were never committed** (only the `.example` ones, with placeholders).

### 2. Backend service on Render

Render dashboard → **New +** → **Web Service** → connect your GitHub repo.

| Field              | Value                          |
| ------------------ | ------------------------------ |
| **Root Directory** | `backend`                      |
| **Build Command**  | `npm install && npm run build` |
| **Start Command**  | `npm run start:prod`           |
| **Instance Type**  | Free (or any paid tier)        |

**Environment variables** (Render → your service → Environment):

```
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=7d
DB_PATH=ledger.sqlite
CORS_ORIGIN=<your frontend's Render URL — set this after step 3>
GEMINI_API_KEY=<your key, optional>
GEMINI_MODEL=gemini-3-flash-preview
SMTP_HOST=<optional>
SMTP_PORT=587
SMTP_USER=<optional>
SMTP_PASS=<optional>
MAIL_FROM=Smart Ledger <no-reply@yourdomain.com>
```

Don't set `PORT` — Render injects its own and NestJS already reads `process.env.PORT`.

Deploy. Render will give you a URL like `https://smart-ledger-backend.onrender.com`. Your API lives at `https://smart-ledger-backend.onrender.com/api`.

> ⚠️ **SQLite on Render's free tier is ephemeral** — the disk resets on every redeploy/restart, so your data won't persist long-term. For anything beyond a demo, attach a Render **Persistent Disk** (paid) and point `DB_PATH` at a file on it (e.g. `/data/ledger.sqlite`), or migrate to Render's managed PostgreSQL and swap TypeORM's `better-sqlite3` driver for `pg`.

### 3. Frontend service on Render

Render dashboard → **New +** → **Web Service** (not "Static Site" — Next.js needs a Node server to run) → same GitHub repo.

| Field              | Value                          |
| ------------------ | ------------------------------ |
| **Root Directory** | `frontend`                     |
| **Build Command**  | `npm install && npm run build` |
| **Start Command**  | `npm run start`                |

**Environment variables:**

```
NEXT_PUBLIC_API_URL=https://smart-ledger-backend.onrender.com/api
```

(use the exact backend URL from step 2)

Deploy. Render will give you a URL like `https://smart-ledger-frontend.onrender.com` — **this is the one live link you share/use**; it serves the whole app, and it talks to the backend URL behind the scenes.

### 4. Close the loop

Go back to the **backend** service → Environment → set `CORS_ORIGIN` to the frontend URL from step 3 → save (Render redeploys automatically).

### 5. Test the live app

Open the frontend URL → the landing page should load → register an account (check your email, or the backend's Render logs, for the OTP if SMTP isn't configured) → verify → explore Overview, Transactions, Budgets, Insights (AI advisor), Settings.

---

## 🔒 Security notes

- `.gitignore` excludes `.env`, `.env.local`, and `*.sqlite` — only the `.example` templates (with placeholders, never real values) should ever be committed.
- If a real secret (JWT secret, Gemini key, SMTP password) is ever accidentally committed, pasted in a chat, or otherwise exposed, **rotate it immediately** at its source (regenerate the Gemini key at aistudio.google.com, revoke/recreate the Gmail App Password at myaccount.google.com/apppasswords, generate a fresh `JWT_SECRET`).
- Rotating `JWT_SECRET` invalidates all existing login sessions — users will simply need to log in again.
