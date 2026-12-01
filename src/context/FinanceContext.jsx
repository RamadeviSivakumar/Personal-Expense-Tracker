import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  createTransaction,
  editTransaction,
  listTransactions,
  removeTransaction,
} from "../services/transactionService";
import {
  createGoal,
  listBudgets,
  listGoals,
  removeGoal,
  resolveBudget,
  saveBudget,
  saveGoal,
} from "../services/budgetService";
import { STORAGE_KEYS, getByUser, saveRecord } from "../services/storageService";
import { clearUserFinancialData } from "../services/backupService";
import { formatCurrency } from "../utils/formatCurrency";
import { DEFAULT_CURRENCY } from "../utils/constants";
import { createId } from "../services/storageService";

// Holds the signed-in user's transactions, budgets, savings goals and
// settings. Every write goes through the services (LocalStorage) and then
// refreshes React state, so the UI is always in sync with storage.
// The provider is re-mounted per user (see App.jsx), so users never see
// each other's data.

const FinanceContext = createContext(null);

const loadSettings = (userId) =>
  getByUser(STORAGE_KEYS.settings, userId)[0] || {
    id: userId,
    userId,
    currency: DEFAULT_CURRENCY,
  };

export function FinanceProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;

  const [transactions, setTransactions] = useState(() => (userId ? listTransactions(userId) : []));
  const [budgets, setBudgets] = useState(() => (userId ? listBudgets(userId) : []));
  const [goals, setGoals] = useState(() => (userId ? listGoals(userId) : []));
  const [settings, setSettings] = useState(() => (userId ? loadSettings(userId) : null));

  const refreshTransactions = () => setTransactions(listTransactions(userId));
  const refreshBudgets = () => setBudgets(listBudgets(userId));
  const refreshGoals = () => setGoals(listGoals(userId));

  // ----- Transactions -----
  const addTransaction = (data) => {
    const record = createTransaction(userId, data);
    refreshTransactions();
    return record;
  };
  const updateTransaction = (id, data) => {
    const record = editTransaction(userId, id, data);
    refreshTransactions();
    return record;
  };
  const deleteTransaction = (id) => {
    removeTransaction(userId, id);
    refreshTransactions();
  };

  // ----- Budgets -----
  const getBudget = useCallback(
    (month) => resolveBudget(budgets, userId, month),
    [budgets, userId]
  );
  const updateBudget = (month, patch) => {
    const record = saveBudget(userId, month, budgets, patch);
    refreshBudgets();
    return record;
  };

  // ----- Savings goals -----
  const addGoal = (data) => {
    const goal = createGoal(userId, data);
    refreshGoals();
    return goal;
  };
  const updateGoal = (id, patch) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return null;
    const updated = saveGoal({ ...goal, ...patch, id, userId });
    refreshGoals();
    return updated;
  };
  // amount > 0 adds money to the goal, amount < 0 withdraws it.
  const addContribution = (id, amount, date) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return null;
    return updateGoal(id, {
      contributions: [
        ...(goal.contributions || []),
        { id: createId("ctr"), amount: Number(amount), date },
      ],
    });
  };
  const deleteGoal = (id) => {
    removeGoal(userId, id);
    refreshGoals();
  };

  // ----- Settings -----
  const updateSettings = (patch) => {
    const next = saveRecord(STORAGE_KEYS.settings, { ...settings, ...patch, id: userId, userId });
    setSettings(next);
  };

  const clearAllData = () => {
    clearUserFinancialData(userId);
    refreshTransactions();
    refreshBudgets();
    refreshGoals();
  };

  const currency = settings?.currency || DEFAULT_CURRENCY;
  const formatMoney = useCallback((n) => formatCurrency(n, currency), [currency]);

  const value = useMemo(
    () => ({
      transactions,
      budgets,
      goals,
      currency,
      formatMoney,
      getBudget,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateBudget,
      addGoal,
      updateGoal,
      addContribution,
      deleteGoal,
      updateSettings,
      clearAllData,
    }),
    // The action functions are recreated on each render but only close over
    // state that is already in this dependency list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [transactions, budgets, goals, settings, formatMoney, getBudget]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside FinanceProvider");
  return ctx;
}
