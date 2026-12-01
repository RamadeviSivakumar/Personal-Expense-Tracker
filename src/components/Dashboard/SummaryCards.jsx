import { CalendarDays, PiggyBank, TrendingDown, TrendingUp } from "lucide-react";
import StatCard from "../common/StatCard";
import { useFinance } from "../../context/FinanceContext";
import { formatDay } from "../../utils/dateUtils";

// The four headline numbers. Savings shows the ACTUAL amount saved; the
// planned target is only mentioned underneath, never added to it.
export default function SummaryCards({ summary, savings, todayTotal, today }) {
  const { formatMoney } = useFinance();
  return (
    <div className="grid grid-4">
      <StatCard title="Total income" value={formatMoney(summary.income)} icon={TrendingUp} tone="success" sub="This month" />
      <StatCard title="Total expenses" value={formatMoney(summary.expense)} icon={TrendingDown} tone="danger" sub="This month" />
      <StatCard
        title="Total savings"
        value={formatMoney(savings.actual)}
        icon={PiggyBank}
        tone={savings.actual >= 0 ? "primary" : "warning"}
        sub={savings.target > 0 ? `Actual · target ${formatMoney(savings.target)}` : "Actual · no target set"}
      />
      <StatCard title="Today's expenses" value={formatMoney(todayTotal)} icon={CalendarDays} tone="warning" sub={formatDay(today)} />
    </div>
  );
}
