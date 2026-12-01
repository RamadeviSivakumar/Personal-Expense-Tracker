import { ArrowRight } from "lucide-react";
import ProgressBar from "../common/ProgressBar";
import { useFinance } from "../../context/FinanceContext";
import { formatDay } from "../../utils/dateUtils";

// Today's budget: how much is available, spent and left, and what carries to tomorrow.
export default function DailyBudgetCard({ result }) {
  const { formatMoney } = useFinance();
  const t = result.today;

  if (!t) {
    return (
      <div className="card section-card">
        <h3>Daily allowance</h3>
        <div className="daily-hero">
          <small>{result.isManual ? "Manual daily budget" : "Automatic daily budget"}</small>
          <strong>{formatMoney(result.base)}</strong>
        </div>
        <p className="muted small">
          Today&apos;s live budget is only shown for the current month. The day-by-day history for this month is listed below.
        </p>
      </div>
    );
  }

  const over = t.remaining < 0;
  const tone = over ? "danger" : result.todayProgress > 85 ? "warning" : "success";

  return (
    <div className="card section-card">
      <div className="section-title">
        <h3>Today · {formatDay(t.date)}</h3>
        <span className={`badge ${over ? "badge-expense" : "badge-income"}`}>{over ? "Over budget" : "On track"}</span>
      </div>

      <div className="daily-hero">
        <small>{over ? "Overspent today by" : "Left to spend today"}</small>
        <strong className={over ? "text-danger" : ""}>{formatMoney(Math.abs(t.remaining))}</strong>
      </div>

      <ProgressBar value={result.todayProgress} tone={tone} label="Today's spending progress" />
      <div className="progress-meta">
        <span>
          Spent {formatMoney(t.spent)} of {formatMoney(t.available)}
        </span>
        <span>{Math.round(result.todayProgress)}%</span>
      </div>

      <dl className="summary-list">
        <div>
          <dt>Base daily budget ({result.isManual ? "manual" : "automatic"})</dt>
          <dd>{formatMoney(t.base)}</dd>
        </div>
        <div>
          <dt>Carried forward from yesterday</dt>
          <dd className={t.carryIn < 0 ? "text-danger" : ""}>{formatMoney(t.carryIn)}</dd>
        </div>
        <div>
          <dt>Available today</dt>
          <dd>{formatMoney(t.available)}</dd>
        </div>
        <div>
          <dt>Spent today</dt>
          <dd>{formatMoney(t.spent)}</dd>
        </div>
        <div>
          <dt>
            <ArrowRight size={13} style={{ verticalAlign: "-2px" }} /> Carries to tomorrow
          </dt>
          <dd className={t.carryOut < 0 ? "text-danger" : "text-success"}>{formatMoney(t.carryOut)}</dd>
        </div>
      </dl>
    </div>
  );
}
