import { useState } from "react";
import { Plus, Briefcase, Layers, Banknote, Repeat, CopyPlus, TrendingUp } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import MonthPicker from "../components/common/MonthPicker";
import StatCard from "../components/common/StatCard";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import TransactionFilters from "../components/transactions/TransactionFilters";
import TransactionList from "../components/transactions/TransactionList";
import TransactionModals from "../components/transactions/TransactionModals";
import IncomeHistory from "../components/income/IncomeHistory";
import { useTransactions } from "../hooks/useTransactions";
import { useTransactionFilters } from "../hooks/useTransactionFilters";
import { useTransactionEditor } from "../hooks/useTransactionEditor";
import { useFinance } from "../context/FinanceContext";
import { useToast } from "../context/ToastContext";
import { inMonth, ofType, pendingRecurringIncome, sumAmounts } from "../utils/calculations";
import { currentMonth, daysInMonth, formatMonth } from "../utils/dateUtils";

export default function Income() {
  const { transactions, add } = useTransactions();
  const { formatMoney } = useFinance();
  const toast = useToast();
  const editor = useTransactionEditor();
  const [month, setMonth] = useState(currentMonth);

  const monthIncome = inMonth(ofType(transactions, "income"), month);
  const { filters, setFilter, reset, filtered, isDirty } = useTransactionFilters(monthIncome, { type: "income" });

  const salary = sumAmounts(monthIncome.filter((t) => t.category === "Salary"));
  const total = sumAmounts(monthIncome);
  const recurringCount = monthIncome.filter((t) => t.recurring).length;
  const pending = pendingRecurringIncome(transactions, month);

  // Copy last month's recurring income into the selected month.
  const addRecurring = () => {
    const limit = daysInMonth(month);
    pending.forEach((t) => {
      const day = Math.min(Number(t.date.slice(8)), limit);
      add({ ...t, date: `${month}-${String(day).padStart(2, "0")}` });
    });
    toast.success(`Added ${pending.length} recurring income ${pending.length === 1 ? "record" : "records"}.`);
  };

  return (
    <div className="page">
      <PageHeader title="Income" subtitle="Track your salary and every other source of income.">
        <MonthPicker value={month} onChange={setMonth} />
        <Button icon={Plus} onClick={() => editor.openAdd()}>
          Add income
        </Button>
      </PageHeader>

      <div className="grid grid-4">
        <StatCard title="Monthly salary" value={formatMoney(salary)} icon={Briefcase} tone="primary" sub={formatMonth(month)} />
        <StatCard title="Additional income" value={formatMoney(total - salary)} icon={Layers} tone="warning" sub="Freelance, business, bonus…" />
        <StatCard title="Total monthly income" value={formatMoney(total)} icon={Banknote} tone="success" sub={`${monthIncome.length} records`} />
        <StatCard title="Recurring sources" value={recurringCount} icon={Repeat} tone="primary" sub="Repeat every month" />
      </div>

      {pending.length > 0 && (
        <div className="card notice">
          <Repeat size={20} />
          <div>
            <strong>{pending.length} recurring {pending.length === 1 ? "income is" : "incomes are"} missing for {formatMonth(month)}</strong>
            <p>{pending.map((t) => t.title).join(", ")}</p>
          </div>
          <Button variant="secondary" icon={CopyPlus} onClick={addRecurring}>Add them</Button>
        </div>
      )}

      {monthIncome.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={TrendingUp}
            title={`No income for ${formatMonth(month)}`}
            message="Add your salary or any other income for this month."
            action={<Button icon={Plus} onClick={() => editor.openAdd()}>Add income</Button>}
          />
        </div>
      ) : (
        <>
          <TransactionFilters filters={filters} setFilter={setFilter} onReset={reset} isDirty={isDirty} fixedType="income" showDates={false} />
          <TransactionList
            transactions={filtered}
            onEdit={editor.openEdit}
            onDelete={editor.askDelete}
            emptyTitle="No income found"
            emptyMessage="No income records match your search."
          />
        </>
      )}

      <IncomeHistory transactions={transactions} selectedMonth={month} onSelect={setMonth} />
      <TransactionModals editor={editor} fixedType="income" />
    </div>
  );
}
