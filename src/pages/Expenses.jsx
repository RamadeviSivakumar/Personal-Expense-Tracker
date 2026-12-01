import { Plus, Receipt, Hash, CalendarDays, Wallet } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import TransactionFilters from "../components/transactions/TransactionFilters";
import TransactionList from "../components/transactions/TransactionList";
import TransactionModals from "../components/transactions/TransactionModals";
import ExpenseCategory from "../components/expenses/ExpenseCategory";
import { useTransactions } from "../hooks/useTransactions";
import { useTransactionFilters } from "../hooks/useTransactionFilters";
import { useTransactionEditor } from "../hooks/useTransactionEditor";
import { useFinance } from "../context/FinanceContext";
import { categoryTotals, ofType, round2, sumAmounts } from "../utils/calculations";
import { currentMonth, monthEnd, monthStart, todayISO } from "../utils/dateUtils";

export default function Expenses() {
  const { transactions } = useTransactions();
  const { formatMoney } = useFinance();
  const editor = useTransactionEditor();

  const expenses = ofType(transactions, "expense");
  // Starts on the current month; clear the dates (Reset) to see all history.
  const { filters, setFilter, reset, filtered, isDirty } = useTransactionFilters(expenses, {
    type: "expense",
    dateFrom: monthStart(currentMonth()),
    dateTo: monthEnd(currentMonth()),
  });

  const total = sumAmounts(filtered);
  const todayTotal = sumAmounts(filtered.filter((t) => t.date === todayISO()));
  const average = filtered.length ? round2(total / filtered.length) : 0;
  const clearDates = () => {
    setFilter("dateFrom", "");
    setFilter("dateTo", "");
  };

  return (
    <div className="page">
      <PageHeader title="Expenses" subtitle="Record daily spending and see where your money goes.">
        <Button icon={Plus} onClick={() => editor.openAdd()}>
          Add expense
        </Button>
      </PageHeader>

      <div className="grid grid-4">
        <StatCard title="Total expenses" value={formatMoney(total)} icon={Wallet} tone="danger"
          sub={filters.dateFrom || filters.dateTo ? "For the selected dates" : "All time"} />
        <StatCard title="Today" value={formatMoney(todayTotal)} icon={CalendarDays} tone="warning" />
        <StatCard title="Entries" value={filtered.length} icon={Hash} tone="primary" />
        <StatCard title="Average per entry" value={formatMoney(average)} icon={Receipt} tone="primary" />
      </div>

      {expenses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Receipt}
            title="No expenses recorded"
            message="Add your first expense to start tracking your daily spending."
            action={<Button icon={Plus} onClick={() => editor.openAdd()}>Add expense</Button>}
          />
        </div>
      ) : (
        <>
          <TransactionFilters filters={filters} setFilter={setFilter} onReset={reset} isDirty={isDirty} fixedType="expense" />
          {(filters.dateFrom || filters.dateTo) && (
            <button type="button" className="link-button align-left" onClick={clearDates}>
              Show all dates
            </button>
          )}
          <div className="split">
            <TransactionList
              transactions={filtered}
              onEdit={editor.openEdit}
              onDelete={editor.askDelete}
              emptyTitle="No expenses found"
              emptyMessage="No expenses match these filters."
            />
            <ExpenseCategory rows={categoryTotals(filtered, "expense")} />
          </div>
        </>
      )}

      <TransactionModals editor={editor} fixedType="expense" />
    </div>
  );
}
