import { Link } from "react-router-dom";
import ProgressBar from "../common/ProgressBar";
import { useFinance } from "../../context/FinanceContext";

// Today's budget at a glance (current month) or the daily allowance (other months).
export default function DailyBudgetOverview({ result }) {
  const { formatMoney } = useFinance();
  const t = result.today;
  const over = t && t.remaining < 0;

  return (
    <div className="card section-card">
      <div className="section-title">
        <h3>Daily budget</h3>
        <Link className="link-button" to="/daily-budget">
          Details
        </Link>
      </div>

      {t ? (
        <>
          <div className="daily-hero">
            <small>Left to spend today</small>
            <strong className={over ? "text-danger" : ""}>{formatMoney(t.remaining)}</strong>
          </div>
          <ProgressBar value={result.todayProgress} tone={over ? "danger" : result.todayProgress > 85 ? "warning" : "success"} label="Today's spending" />
          <div className="progress-meta">
            <span>
              Spent {formatMoney(t.spent)} of {formatMoney(t.available)}
            </span>
            <span>{Math.round(result.todayProgress)}%</span>
          </div>
          <dl className="summary-list">
            <div>
              <dt>Base daily budget</dt>
              <dd>{formatMoney(t.base)}</dd>
            </div>
            <div>
              <dt>Carried forward</dt>
              <dd className={t.carryIn < 0 ? "text-danger" : ""}>{formatMoney(t.carryIn)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <>
          <div className="daily-hero">
            <small>Daily allowance for this month</small>
            <strong>{formatMoney(result.base)}</strong>
          </div>
          <p className="muted small">Pick the current month to see today&apos;s live budget.</p>
        </>
      )}
    </div>
  );
}
