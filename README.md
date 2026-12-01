# Personal Expense Tracker

React + Vite + LocalStorage (version 1). Multi-user, light/dark theme, responsive.

## Run
    npm install
    npm run dev        # development
    npm run build      # production build (dist/)
    npm run lint

Open on `localhost` or HTTPS (password hashing needs the browser Web Crypto API).

## Modules
Dashboard · Transactions · Income (recurring income) · Expenses · Savings (targets + goals) ·
Daily Budget (automatic/manual, carry-forward) · Reports (daily/weekly/monthly/yearly/custom, CSV export) · Settings.

## How the daily budget works
- Available budget = month income − savings target
- Automatic base = available ÷ days in month (or the manual amount)
- Day N available = base + previous day's carry; carry = available − spent (negative when overspent)
- Rows are derived from transactions every time, so editing/deleting any expense recalculates all later days.
- A new month starts fresh (savings target and mode are inherited); set an opening carry-forward
  or use "last month's closing balance" on the Daily Budget page.

## Structure
- `src/services/*` – the only code that touches LocalStorage (swap for REST calls when the backend arrives)
- `src/utils/calculations.js` – all financial math (pure functions)
- `src/context/*` – Auth, Theme, Finance (per-user data), Toast

## Security note
LocalStorage auth is for development only. Real auth (JWT, server-side hashing) belongs in the Node/Express/MySQL backend (phases 10–12).
