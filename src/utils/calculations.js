// Pure financial calculations. Nothing here touches React or LocalStorage, so
// every number on screen can be traced back to the transaction list.

import {
  addMonths,
  currentMonth,
  daysInMonth,
  eachDay,
  formatMonthShort,
  monthEnd,
  monthStart,
  todayISO,
} from "./dateUtils";

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export const sumAmounts = (list) => round2(list.reduce((sum, t) => sum + Number(t.amount || 0), 0));

export const ofType = (list, type) => list.filter((t) => t.type === type);

export const inMonth = (list, month) => list.filter((t) => t.date.slice(0, 7) === month);

export const inRange = (list, from, to) => list.filter((t) => t.date >= from && t.date <= to);

// Income / expense / balance / savings-rate for any list of transactions.
export function summarize(list) {
  const income = sumAmounts(ofType(list, "income"));
  const expense = sumAmounts(ofType(list, "expense"));
  const balance = round2(income - expense);
  const savingsRate = income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0;
  return { income, expense, balance, savingsRate };
}

// Spending (or income) per category, largest first.
export function categoryTotals(list, type) {
  const rows = ofType(list, type);
  const total = sumAmounts(rows);
  const map = new Map();
  rows.forEach((t) => {
    const row = map.get(t.category) || { category: t.category, total: 0, count: 0 };
    row.total += Number(t.amount);
    row.count += 1;
    map.set(t.category, row);
  });
  return [...map.values()]
    .map((r) => ({ ...r, total: round2(r.total), percent: total > 0 ? (r.total / total) * 100 : 0 }))
    .sort((a, b) => b.total - a.total);
}

// Search / type / category / date filters plus sorting (latest or oldest).
export function filterTransactions(list, filters) {
  const search = (filters.search || "").trim().toLowerCase();
  const result = list.filter((t) => {
    if (search && !t.title.toLowerCase().includes(search)) return false;
    if (filters.type && filters.type !== "all" && t.type !== filters.type) return false;
    if (filters.category && filters.category !== "all" && t.category !== filters.category) return false;
    if (filters.dateFrom && t.date < filters.dateFrom) return false;
    if (filters.dateTo && t.date > filters.dateTo) return false;
    return true;
  });
  const dir = filters.sort === "oldest" ? 1 : -1;
  return result.sort(
    (a, b) =>
      dir * a.date.localeCompare(b.date) || dir * String(a.createdAt || "").localeCompare(String(b.createdAt || ""))
  );
}

// ---------- Recurring income ----------

const recurringKey = (t) => `${t.title.trim().toLowerCase()}|${t.category}`;

// Recurring income from earlier months that has not been added to `month` yet.
// The most recent record of each source is used as the template.
export function pendingRecurringIncome(transactions, month) {
  const income = ofType(transactions, "income");
  const present = new Set(inMonth(income, month).map(recurringKey));
  const templates = new Map();
  income
    .filter((t) => t.recurring && t.date.slice(0, 7) < month)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((t) => templates.set(recurringKey(t), t));
  return [...templates.entries()].filter(([key]) => !present.has(key)).map(([, t]) => t);
}

// ---------- Savings ----------

// Target = money the user PLANS to set aside (reduces the spending budget).
// Actual = money genuinely left (income - expenses). They are never added
// together, so savings are not double counted.
export function monthSavings(transactions, month, budget) {
  const { income, expense } = summarize(inMonth(transactions, month));
  const target = Number(budget?.savingsTarget) || 0;
  const actual = round2(income - expense);
  const progress = target > 0 ? Math.max(0, Math.min(100, (actual / target) * 100)) : 0;
  return {
    month,
    income,
    expense,
    target,
    spendingBudget: round2(income - target),
    actual,
    progress,
    met: target > 0 && actual >= target,
  };
}

export const goalSaved = (goal) =>
  round2(Math.max(0, (goal.contributions || []).reduce((sum, c) => sum + Number(c.amount || 0), 0)));

export const goalProgress = (goal) =>
  goal.targetAmount > 0 ? Math.max(0, Math.min(100, (goalSaved(goal) / goal.targetAmount) * 100)) : 0;

// ---------- Daily budget with carry-forward ----------
//
// Month-level allocation:
//   available budget = total income of the month - savings target
//   automatic base   = available budget / days in the month
//   manual base      = the amount the user typed
//
// Day by day (from day 1, or from the opening carry-forward):
//   available(day) = base + carry(day - 1)
//   remaining(day) = available(day) - spent(day)
//   carry(day)     = remaining(day)      (negative when overspent)
//
// The rows are DERIVED from transactions every time, never stored as running
// totals. That is why editing or deleting an old expense automatically
// recalculates every later day, and why a day can never be counted twice.
export function computeDailyBudget(transactions, month, budget, today = todayISO()) {
  const days = daysInMonth(month);
  const monthTxns = inMonth(transactions, month);
  const income = sumAmounts(ofType(monthTxns, "income"));
  const target = Number(budget?.savingsTarget) || 0;
  const availableBudget = round2(Math.max(0, income - target));
  const autoBase = round2(availableBudget / days);

  const manual = budget?.manualDailyBudget;
  const isManual = budget?.dailyBudgetMode === "manual" && manual !== null && manual !== undefined && manual !== "";
  const base = isManual ? round2(Number(manual)) : autoBase;
  const openingCarry = round2(Number(budget?.carryForward) || 0);

  const thisMonth = currentMonth();
  const lastDay = month < thisMonth ? days : month === thisMonth ? Number(today.slice(8)) : 0;

  const spentByDate = {};
  ofType(monthTxns, "expense").forEach((t) => {
    spentByDate[t.date] = (spentByDate[t.date] || 0) + Number(t.amount);
  });

  const rows = [];
  let carry = openingCarry;
  for (let d = 1; d <= lastDay; d += 1) {
    const date = `${month}-${String(d).padStart(2, "0")}`;
    const spent = round2(spentByDate[date] || 0);
    const available = round2(base + carry);
    const remaining = round2(available - spent);
    rows.push({ date, base, carryIn: round2(carry), available, spent, remaining, carryOut: remaining });
    carry = remaining;
  }

  const todayRow = month === thisMonth ? rows[rows.length - 1] || null : null;
  const monthSpent = sumAmounts(ofType(monthTxns, "expense"));
  const spentBeforeToday = round2(rows.slice(0, -1).reduce((s, r) => s + r.spent, 0));
  const daysLeft = month === thisMonth ? days - lastDay + 1 : 0;

  return {
    month,
    days,
    income,
    target,
    availableBudget,
    autoBase,
    base,
    isManual,
    openingCarry,
    rows,
    today: todayRow,
    todayProgress: todayRow
      ? todayRow.available > 0
        ? Math.min(100, (todayRow.spent / todayRow.available) * 100)
        : todayRow.spent > 0
        ? 100
        : 0
      : 0,
    monthSpent,
    monthRemaining: round2(availableBudget - monthSpent),
    daysLeft,
    // What you can spend per day (today included) for the rest of the month
    // to finish exactly on plan.
    pace: daysLeft > 0 ? round2((availableBudget - spentBeforeToday) / daysLeft) : 0,
    closingCarry: rows.length ? rows[rows.length - 1].carryOut : openingCarry,
    underfunded: income - target < 0,
  };
}

// ---------- Report buckets ----------

const bucket = (key, label, list) => {
  const { income, expense } = summarize(list);
  return { key, label, income, expense, net: round2(income - expense) };
};

export function bucketsByDay(transactions, from, to) {
  const byDate = {};
  inRange(transactions, from, to).forEach((t) => {
    (byDate[t.date] ||= []).push(t);
  });
  return eachDay(from, to).map((date) => bucket(date, String(Number(date.slice(8))), byDate[date] || []));
}

// Week 1 = days 1-7, Week 2 = 8-14, ... of the chosen month.
export function bucketsByWeek(transactions, month) {
  const days = daysInMonth(month);
  const weeks = [];
  for (let start = 1, i = 1; start <= days; start += 7, i += 1) {
    const end = Math.min(start + 6, days);
    const from = `${month}-${String(start).padStart(2, "0")}`;
    const to = `${month}-${String(end).padStart(2, "0")}`;
    weeks.push({ ...bucket(from, `Week ${i}`, inRange(transactions, from, to)), range: `${start}–${end}` });
  }
  return weeks;
}

export function bucketsByMonth(transactions, year) {
  return Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    return bucket(month, formatMonthShort(month), inMonth(transactions, month));
  });
}

// `count` months ending at `endMonth`, oldest first.
export function bucketsByMonthRange(transactions, endMonth, count) {
  return Array.from({ length: count }, (_, i) => {
    const month = addMonths(endMonth, i - (count - 1));
    return bucket(month, formatMonthShort(month), inMonth(transactions, month));
  });
}

export function bucketsByYear(transactions) {
  const years = [...new Set(transactions.map((t) => t.date.slice(0, 4)))].sort();
  if (!years.length) years.push(String(new Date().getFullYear()));
  return years.map((y) => bucket(y, y, transactions.filter((t) => t.date.startsWith(y))));
}

export { monthStart, monthEnd };
