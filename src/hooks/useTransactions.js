import { useFinance } from "../context/FinanceContext";

// Friendly wrapper around the transaction part of FinanceContext.
// add / update / remove persist to LocalStorage and refresh the lists, so the
// dashboard, budgets and reports recalculate automatically.
export function useTransactions() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useFinance();
  return {
    transactions,
    add: addTransaction,
    update: updateTransaction,
    remove: deleteTransaction,
  };
}
