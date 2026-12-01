import { History } from "lucide-react";
import EmptyState from "../common/EmptyState";
import ProgressBar from "../common/ProgressBar";
import { useFinance } from "../../context/FinanceContext";
import { addMonths, formatMonth } from "../../utils/dateUtils";
import { monthSavings } from "../../utils/calculations";

// Savings for the 12 months ending at `endMonth`. Months with no activity
// and no target are skipped.
export default function SavingsHistory({ endMonth, onSelect }) {
  const { transactions, getBudget, formatMoney } = useFinance();

  const rows = Array.from({ length: 12 }, (_, i) => addMonths(endMonth, -i))
    .map((month) => monthSavings(transactions, month, getBudget(month)))
    .filter((r) => r.income || r.expense || r.target);

  return (
    <div className="card section-card">
      <h3>Savings history</h3>
      {rows.length === 0 ? (
        <EmptyState icon={History} title="No history yet" message="Previous months will appear once you record transactions." />
      ) : (
        <div className="table-wrap">
          <table className="data-table compact">
            <thead>
              <tr>
                <th>Month</th>
                <th className="num">Income</th>
                <th className="num">Expenses</th>
                <th className="num">Target</th>
                <th className="num">Actual saved</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month}>
                  <td><button type="button" className="link-button" onClick={() => onSelect(r.month)}>{formatMonth(r.month)}</button></td>
                  <td className="num">{formatMoney(r.income)}</td>
                  <td className="num">{formatMoney(r.expense)}</td>
                  <td className="num">{r.target ? formatMoney(r.target) : "—"}</td>
                  <td className={`num ${r.actual < 0 ? "text-danger" : ""}`}><strong>{formatMoney(r.actual)}</strong></td>
                  <td className="progress-cell">
                    {r.target > 0 ? (
                      <>
                        <ProgressBar value={r.progress} tone={r.met ? "success" : "primary"} label={`${formatMonth(r.month)} progress`} />
                        <small>{r.met ? "Target met" : `${Math.round(r.progress)}%`}</small>
                      </>
                    ) : (
                      <small className="muted">No target</small>
                    )}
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
