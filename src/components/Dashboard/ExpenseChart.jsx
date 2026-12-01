import { PieChart } from "lucide-react";
import CategoryPieChart from "../reports/CategoryPieChart";
import EmptyState from "../common/EmptyState";

// Expense category breakdown card (donut + legend).
export default function ExpenseChart({ rows }) {
  return (
    <div className="card section-card">
      <h3>Expense breakdown</h3>
      {rows.length === 0 ? (
        <EmptyState icon={PieChart} title="No expenses this month" message="Your category breakdown will appear here." />
      ) : (
        <CategoryPieChart rows={rows} centerLabel="Spent" />
      )}
    </div>
  );
}
