import { STORAGE_KEYS, createId, deleteRecord, getByUser, saveRecord } from "./storageService";

// Monthly budgets (savings target + daily budget settings) and savings goals.

const BUDGETS = STORAGE_KEYS.budgets;
const GOALS = STORAGE_KEYS.savingsGoals;

export const listBudgets = (userId) => getByUser(BUDGETS, userId);

// The budget for `month`. When the month has no saved record yet it inherits
// the savings target and daily-budget mode from the latest earlier month, so a
// new month "just works" without manual set-up. The opening carry-forward is
// never inherited: each month starts fresh unless the user sets one.
export function resolveBudget(budgets, userId, month) {
  const exact = budgets.find((b) => b.userId === userId && b.month === month);
  if (exact) return exact;
  const earlier = budgets
    .filter((b) => b.userId === userId && b.month < month)
    .sort((a, b) => b.month.localeCompare(a.month))[0];
  return {
    userId,
    month,
    savingsTarget: earlier?.savingsTarget ?? 0,
    dailyBudgetMode: earlier?.dailyBudgetMode ?? "automatic",
    manualDailyBudget: earlier?.manualDailyBudget ?? null,
    carryForward: 0,
    inherited: true,
  };
}

export function saveBudget(userId, month, budgets, patch) {
  const base = resolveBudget(budgets, userId, month);
  // eslint-disable-next-line no-unused-vars
  const { inherited, ...clean } = base;
  const record = { ...clean, ...patch, id: `bud_${userId}_${month}`, userId, month };
  return saveRecord(BUDGETS, record);
}

// ----- Savings goals -----

export const listGoals = (userId) => getByUser(GOALS, userId);

export function createGoal(userId, data) {
  return saveRecord(GOALS, {
    id: createId("goal"),
    userId,
    name: String(data.name).trim(),
    targetAmount: Number(data.targetAmount),
    deadline: data.deadline || "",
    contributions: [],
    createdAt: new Date().toISOString(),
  });
}

// Callers pass a full goal (id + userId included); ownership is re-checked.
export function saveGoal(goal) {
  const owned = getByUser(GOALS, goal.userId).some((g) => g.id === goal.id);
  if (!owned) throw new Error("Goal not found.");
  return saveRecord(GOALS, goal);
}

export const removeGoal = (userId, id) => deleteRecord(GOALS, id, userId);
