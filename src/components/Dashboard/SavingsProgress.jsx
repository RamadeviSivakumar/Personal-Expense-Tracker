import { Link } from "react-router-dom";
import ProgressBar from "../common/ProgressBar";
import { useFinance } from "../../context/FinanceContext";
import { goalProgress, goalSaved } from "../../utils/calculations";

// Target vs actual savings for the month, plus the first few savings goals.
export default function SavingsProgress({ savings, goals }) {
  const { formatMoney } = useFinance();
  const tone = savings.met ? "success" : savings.actual < 0 ? "danger" : "primary";

  return (
    <div className="card section-card">
      <div className="section-title">
        <h3>Savings progress</h3>
        <Link className="link-button" to="/savings">
          Manage
        </Link>
      </div>

      <div className="mini-stats">
        <div>
          <small>Target</small>
          <strong>{formatMoney(savings.target)}</strong>
        </div>
        <div>
          <small>Actual saved</small>
          <strong className={savings.actual < 0 ? "text-danger" : ""}>{formatMoney(savings.actual)}</strong>
        </div>
        <div>
          <small>To spend</small>
          <strong>{formatMoney(Math.max(0, savings.spendingBudget))}</strong>
        </div>
      </div>

      <ProgressBar value={savings.progress} tone={tone} label="Savings progress" />
      <div className="progress-meta">
        <span>
          {savings.target > 0
            ? savings.met
              ? "Target reached"
              : savings.actual < 0
              ? "Spending is above income"
              : `${formatMoney(savings.target - savings.actual)} to go`
            : "Set a monthly target on the Savings page"}
        </span>
        <span>{Math.round(savings.progress)}%</span>
      </div>

      {goals.length > 0 && (
        <ul className="goal-mini">
          {goals.slice(0, 3).map((g) => (
            <li key={g.id}>
              <div className="progress-meta" style={{ marginTop: 0, marginBottom: 4 }}>
                <span>{g.name}</span>
                <span>
                  {formatMoney(goalSaved(g))} / {formatMoney(g.targetAmount)}
                </span>
              </div>
              <ProgressBar value={goalProgress(g)} tone={goalSaved(g) >= g.targetAmount ? "success" : "primary"} label={`${g.name} progress`} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
