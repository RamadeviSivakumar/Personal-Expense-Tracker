import ProgressBar from "../common/ProgressBar";
import { useFinance } from "../../context/FinanceContext";

// Category-wise totals as horizontal bars. rows come from categoryTotals().
export default function ExpenseCategory({ rows, title = "Spending by category" }) {
  const { formatMoney } = useFinance();
  return (
    <div className="card section-card">
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="muted small">No spending in this period.</p>
      ) : (
        <ul className="category-bars">
          {rows.map((r) => (
            <li key={r.category}>
              <div className="category-bars-top">
                <span>
                  {r.category} <small>· {r.count}</small>
                </span>
                <strong>{formatMoney(r.total)}</strong>
              </div>
              <ProgressBar value={r.percent} label={`${r.category} share of spending`} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
