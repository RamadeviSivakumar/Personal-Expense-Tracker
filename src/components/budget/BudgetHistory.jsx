import { History } from "lucide-react";
import EmptyState from "../common/EmptyState";
import { useFinance } from "../../context/FinanceContext";
import { formatDay } from "../../utils/dateUtils";

// Day-by-day budget history, newest first. Rows are derived from transactions,
// so each date appears exactly once and edits are reflected immediately.
export default function BudgetHistory({ rows }) {
  const { formatMoney } = useFinance();
  const newestFirst = [...rows].reverse();

  return (
    <div className="card section-card">
      <h3>Daily budget history</h3>
      {rows.length === 0 ? (
        <EmptyState icon={History} title="No days to show yet" message="History appears once the month has started." />
      ) : (
        <div className="table-wrap scroll-y">
          <table className="data-table compact">
            <thead>
              <tr>
                <th>Date</th>
                <th className="num">Base</th>
                <th className="num">Carried in</th>
                <th className="num">Available</th>
                <th className="num">Spent</th>
                <th className="num">Carried out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {newestFirst.map((r) => (
                <tr key={r.date}>
                  <td>{formatDay(r.date)}</td>
                  <td className="num">{formatMoney(r.base)}</td>
                  <td className={`num ${r.carryIn < 0 ? "text-danger" : ""}`}>{formatMoney(r.carryIn)}</td>
                  <td className="num">{formatMoney(r.available)}</td>
                  <td className="num">{formatMoney(r.spent)}</td>
                  <td className={`num ${r.carryOut < 0 ? "text-danger" : "text-success"}`}>
                    <strong>{formatMoney(r.carryOut)}</strong>
                  </td>
                  <td>
                    <span className={`badge ${r.remaining < 0 ? "badge-expense" : "badge-income"}`}>{r.remaining < 0 ? "Over" : "Within"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
