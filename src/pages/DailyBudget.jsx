import { useState } from "react";
import { Banknote, CalendarCheck, CornerDownRight, Wallet } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import MonthPicker from "../components/common/MonthPicker";
import StatCard from "../components/common/StatCard";
import DailyBudgetCard from "../components/budget/DailyBudgetCard";
import BudgetProgress from "../components/budget/BudgetProgress";
import BudgetSettings from "../components/budget/BudgetSettings";
import BudgetHistory from "../components/budget/BudgetHistory";
import DailyLineChart from "../components/reports/DailyLineChart";
import { useFinance } from "../context/FinanceContext";
import { useToast } from "../context/ToastContext";
import { computeDailyBudget } from "../utils/calculations";
import { addMonths, currentMonth, formatDay, formatMonth } from "../utils/dateUtils";

export default function DailyBudget() {
  const { transactions, getBudget, updateBudget, formatMoney } = useFinance();
  const toast = useToast();
  const [month, setMonth] = useState(currentMonth);

  const budget = getBudget(month);
  const result = computeDailyBudget(transactions, month, budget);
  const previous = addMonths(month, -1);
  const previousClosing = computeDailyBudget(transactions, previous, getBudget(previous)).closingCarry;
  const t = result.today;

  const save = (patch) => {
    try {
      updateBudget(month, patch);
      toast.success(`Budget settings for ${formatMonth(month)} saved.`);
    } catch {
      toast.error("Could not save. Browser storage may be full or blocked.");
    }
  };

  const chartData = result.rows.map((r) => ({ key: r.date, label: String(Number(r.date.slice(8))), title: formatDay(r.date), value: r.spent }));

  return (
    <div className="page">
      <PageHeader title="Daily Budget" subtitle="See how much you can spend each day. Unused money carries to the next day.">
        <MonthPicker value={month} onChange={setMonth} />
      </PageHeader>

      <div className="grid grid-4">
        {t ? (
          <>
            <StatCard title="Available today" value={formatMoney(t.available)} icon={Wallet} tone="primary" sub={`${formatMoney(t.base)} base + ${formatMoney(t.carryIn)} carried`} />
            <StatCard title="Spent today" value={formatMoney(t.spent)} icon={Banknote} tone="warning" sub={`${Math.round(result.todayProgress)}% of today's budget`} />
            <StatCard title="Remaining today" value={formatMoney(t.remaining)} icon={CalendarCheck} tone={t.remaining < 0 ? "danger" : "success"} sub={t.remaining < 0 ? "Reduces tomorrow's budget" : "Added to tomorrow"} />
            <StatCard title="Carried forward" value={formatMoney(t.carryIn)} icon={CornerDownRight} tone={t.carryIn < 0 ? "danger" : "primary"} sub="From yesterday" />
          </>
        ) : (
          <>
            <StatCard title="Daily budget" value={formatMoney(result.base)} icon={Wallet} tone="primary" sub={result.isManual ? "Manual" : "Automatic"} />
            <StatCard title="Month budget" value={formatMoney(result.availableBudget)} icon={Banknote} tone="success" sub="Income − savings target" />
            <StatCard title="Month spent" value={formatMoney(result.monthSpent)} icon={Banknote} tone="warning" />
            <StatCard title="Closing carry" value={formatMoney(result.closingCarry)} icon={CornerDownRight} tone={result.closingCarry < 0 ? "danger" : "primary"} sub="End of month" />
          </>
        )}
      </div>

      <div className="split">
        <DailyBudgetCard result={result} />
        <BudgetSettings
          key={`${month}:${budget.dailyBudgetMode}:${budget.manualDailyBudget}:${budget.carryForward}:${result.autoBase}`}
          month={month}
          budget={budget}
          result={result}
          previousClosing={previousClosing}
          onSave={save}
        />
      </div>

      <div className="grid grid-2">
        <BudgetProgress result={result} />
        <div className="card section-card">
          <h3>Daily spending vs budget</h3>
          {chartData.length === 0 ? (
            <p className="muted small">No days to chart yet.</p>
          ) : (
            <DailyLineChart data={chartData} height={220} reference={result.base} referenceLabel="Base daily budget" />
          )}
        </div>
      </div>

      <BudgetHistory rows={result.rows} />
    </div>
  );
}
