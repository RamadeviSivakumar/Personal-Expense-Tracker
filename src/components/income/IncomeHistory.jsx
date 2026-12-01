import { History } from "lucide-react";
import EmptyState from "../common/EmptyState";
import { useFinance } from "../../context/FinanceContext";
import { formatMonth } from "../../utils/dateUtils";
import { inMonth, ofType, sumAmounts } from "../../utils/calculations";

// Income per month (all months that have income), newest first.
export default function IncomeHistory({ transactions, selectedMonth, onSelect }) {
  const { formatMoney } = useFinance();
  const income = ofType(transactions, "income");
  const months = [...new Set(income.map((t) => t.date.slice(0, 7)))].sort().reverse();

  const rows = months.map((month) => {
    const list = inMonth(income, month);
    const salary = sumAmounts(list.filter((t) => t.category === "Salary"));
    const total = sumAmounts(list);
    return { month, salary, other: Math.round((total - salary) * 100) / 100, total, count: list.length };
  });
  const allTime = sumAmounts(income);

  return (
    <div className="card section-card">
      <div className="section-title">
        <h3>Monthly income history</h3>
        <span className="muted">All-time total: <strong>{formatMoney(allTime)}</strong></span>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={History} title="No income history" message="Your monthly income will be listed here." />
      ) : (
        <div className="table-wrap">
          <table className="data-table compact">
            <thead>
              <tr>
                <th>Month</th>
                <th className="num">Salary</th>
                <th className="num">Other income</th>
                <th className="num">Total</th>
                <th className="num">Records</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month} className={r.month === selectedMonth ? "row-selected" : ""}>
                  <td>
                    <button type="button" className="link-button" onClick={() => onSelect(r.month)}>
                      {formatMonth(r.month)}
                    </button>
                  </td>
                  <td className="num">{formatMoney(r.salary)}</td>
                  <td className="num">{formatMoney(r.other)}</td>
                  <td className="num"><strong>{formatMoney(r.total)}</strong></td>
                  <td className="num">{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
