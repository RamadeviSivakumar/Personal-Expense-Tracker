import { useFinance } from "../../context/FinanceContext";
import { formatMonth } from "../../utils/dateUtils";

// Written summary of the month: key figures and the biggest spending category.
export default function MonthlySummary({ month, summary, topCategory, count }) {
  const { formatMoney } = useFinance();
  const rows = [
    ["Income", formatMoney(summary.income)],
    ["Expenses", formatMoney(summary.expense)],
    ["Net balance", formatMoney(summary.balance)],
    ["Savings rate", `${summary.savingsRate}%`],
    ["Top category", topCategory ? `${topCategory.category} (${formatMoney(topCategory.total)})` : "—"],
    ["Transactions", count],
  ];
  return (
    <div className="card section-card">
      <h3>{formatMonth(month)} summary</h3>
      <dl className="summary-list">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
