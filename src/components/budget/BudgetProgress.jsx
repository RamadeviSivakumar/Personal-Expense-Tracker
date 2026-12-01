import ProgressBar from "../common/ProgressBar";
import { useFinance } from "../../context/FinanceContext";
import { formatMonth } from "../../utils/dateUtils";

// Month-level view: how much of the spending budget (income - savings target) is used.
export default function BudgetProgress({ result }) {
  const { formatMoney } = useFinance();
  const pct = result.availableBudget > 0 ? Math.min(100, (result.monthSpent / result.availableBudget) * 100) : result.monthSpent > 0 ? 100 : 0;
  const over = result.monthRemaining < 0;

  return (
    <div className="card section-card">
      <h3>{formatMonth(result.month)} spending budget</h3>
      <ProgressBar value={pct} tone={over ? "danger" : pct > 85 ? "warning" : "primary"} label="Month spending progress" />
      <div className="progress-meta">
        <span>
          Spent {formatMoney(result.monthSpent)} of {formatMoney(result.availableBudget)}
        </span>
        <span>{Math.round(pct)}%</span>
      </div>
      <dl className="summary-list">
        <div>
          <dt>{over ? "Over the month's budget by" : "Left this month"}</dt>
          <dd className={over ? "text-danger" : ""}>{formatMoney(Math.abs(result.monthRemaining))}</dd>
        </div>
        {result.daysLeft > 0 && (
          <>
            <div>
              <dt>Days left (including today)</dt>
              <dd>{result.daysLeft}</dd>
            </div>
            <div>
              <dt>Daily pace to finish on plan</dt>
              <dd>{formatMoney(Math.max(0, result.pace))}</dd>
            </div>
          </>
        )}
      </dl>
    </div>
  );
}
