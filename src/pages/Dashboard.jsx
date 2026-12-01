import { useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import MonthPicker from "../components/common/MonthPicker";
import SummaryCards from "../components/Dashboard/SummaryCards";
import ExpenseChart from "../components/Dashboard/ExpenseChart";
import RecentTransactions from "../components/Dashboard/RecentTransactions";
import SavingsProgress from "../components/Dashboard/SavingsProgress";
import DailyBudgetOverview from "../components/Dashboard/DailyBudgetOverview";
import MonthlySummary from "../components/Dashboard/MonthlySummary";
import QuickActions from "../components/Dashboard/QuickActions";
import MonthlyBarChart from "../components/reports/MonthlyBarChart";
import TransactionModals from "../components/transactions/TransactionModals";
import { useFinance } from "../context/FinanceContext";
import { useTransactionEditor } from "../hooks/useTransactionEditor";
import {
  bucketsByMonthRange,
  categoryTotals,
  computeDailyBudget,
  inMonth,
  monthSavings,
  ofType,
  sumAmounts,
  summarize,
} from "../utils/calculations";
import { currentMonth, todayISO } from "../utils/dateUtils";

// Every figure here is calculated from the transaction and budget records.
export default function Dashboard() {
  const { transactions, goals, getBudget } = useFinance();
  const editor = useTransactionEditor();
  const [month, setMonth] = useState(currentMonth);
  const today = todayISO();

  const data = useMemo(() => {
    const list = inMonth(transactions, month);
    const budget = getBudget(month);
    const expenseRows = categoryTotals(list, "expense");
    return {
      count: list.length,
      summary: summarize(list),
      savings: monthSavings(transactions, month, budget),
      expenseRows,
      topCategory: expenseRows[0],
      trend: bucketsByMonthRange(transactions, month, 6),
      daily: computeDailyBudget(transactions, month, budget, today),
    };
  }, [transactions, month, getBudget, today]);

  // "Today" is always the real current date, whichever month is selected.
  const todayTotal = sumAmounts(ofType(transactions, "expense").filter((t) => t.date === today));

  return (
    <div className="page">
      <PageHeader title="Dashboard" subtitle="Your money at a glance.">
        <MonthPicker value={month} onChange={setMonth} />
      </PageHeader>

      <QuickActions onAddIncome={() => editor.openAdd({ type: "income" })} onAddExpense={() => editor.openAdd({ type: "expense" })} />

      <SummaryCards summary={data.summary} savings={data.savings} todayTotal={todayTotal} today={today} />

      <div className="split">
        <div className="card section-card">
          <h3>Income vs expenses · last 6 months</h3>
          <MonthlyBarChart data={data.trend} />
        </div>
        <ExpenseChart rows={data.expenseRows} />
      </div>

      <div className="grid grid-2">
        <SavingsProgress savings={data.savings} goals={goals} />
        <DailyBudgetOverview result={data.daily} />
      </div>

      <div className="grid grid-2">
        <RecentTransactions transactions={transactions} />
        <MonthlySummary month={month} summary={data.summary} topCategory={data.topCategory} count={data.count} />
      </div>

      <TransactionModals editor={editor} />
    </div>
  );
}
