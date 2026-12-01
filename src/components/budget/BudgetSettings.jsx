import { useState } from "react";
import { Link } from "react-router-dom";
import { Save } from "lucide-react";
import Input from "../common/Input";
import Button from "../common/Button";
import { useFinance } from "../../context/FinanceContext";
import { validateNonNegative } from "../../utils/validators";
import { MAX_AMOUNT } from "../../utils/constants";
import { formatMonth } from "../../utils/dateUtils";

// Choose automatic or manual daily budget and set an opening carry-forward.
// The parent gives this component a `key` built from the saved values, so the
// form starts fresh whenever the month or the saved budget changes.
export default function BudgetSettings({ month, budget, result, previousClosing, onSave }) {
  const { formatMoney } = useFinance();
  const [mode, setMode] = useState(budget.dailyBudgetMode === "manual" ? "manual" : "automatic");
  const [manual, setManual] = useState(budget.manualDailyBudget ?? "");
  const [carry, setCarry] = useState(String(budget.carryForward || 0));
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const found = {};
    if (mode === "manual") {
      const problem = validateNonNegative(manual, "Daily budget");
      if (problem) found.manual = problem;
    }
    const c = Number(carry === "" ? 0 : carry);
    if (!Number.isFinite(c) || Math.abs(c) > MAX_AMOUNT) found.carry = "Enter a valid amount.";
    setErrors(found);
    if (Object.keys(found).length) return;
    onSave({
      dailyBudgetMode: mode,
      manualDailyBudget: manual === "" ? null : Math.round(Number(manual) * 100) / 100,
      carryForward: Math.round(c * 100) / 100,
    });
  };

  return (
    <form className="card section-card" onSubmit={submit} noValidate>
      <h3>Budget settings · {formatMonth(month)}</h3>

      <dl className="summary-list">
        <div>
          <dt>Total monthly income</dt>
          <dd>{formatMoney(result.income)}</dd>
        </div>
        <div>
          <dt>Monthly savings target</dt>
          <dd>− {formatMoney(result.target)}</dd>
        </div>
        <div>
          <dt>Available spending budget</dt>
          <dd>{formatMoney(result.availableBudget)}</dd>
        </div>
        <div>
          <dt>÷ Days in month</dt>
          <dd>{result.days}</dd>
        </div>
        <div>
          <dt>Automatic daily budget</dt>
          <dd>
            <strong>{formatMoney(result.autoBase)}</strong>
          </dd>
        </div>
      </dl>
      {result.underfunded && result.income > 0 && (
        <div className="alert alert-warning">Your savings target is higher than this month&apos;s income, so the automatic budget is 0.</div>
      )}
      {result.income === 0 && (
        <div className="alert alert-warning">
          No income recorded for this month. <Link to="/income">Add income</Link> for an automatic budget, or use a manual budget.
        </div>
      )}
      <small className="field-hint">
        Change the savings target on the <Link to="/savings">Savings</Link> page.
      </small>

      <div className="field">
        <label id="budget-mode-label">Budget method</label>
        <div className="segmented" role="group" aria-labelledby="budget-mode-label">
          <button type="button" className={mode === "automatic" ? "active seg-primary" : ""} aria-pressed={mode === "automatic"} onClick={() => setMode("automatic")}>
            Automatic
          </button>
          <button
            type="button"
            className={mode === "manual" ? "active seg-primary" : ""}
            aria-pressed={mode === "manual"}
            onClick={() => {
              setMode("manual");
              if (manual === "") setManual(String(result.autoBase));
            }}
          >
            Manual
          </button>
        </div>
      </div>

      {mode === "manual" && (
        <Input
          label="Manual daily budget"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={manual}
          error={errors.manual}
          hint={`Automatic would be ${formatMoney(result.autoBase)} per day`}
          onChange={(e) => {
            setManual(e.target.value);
            setErrors((x) => ({ ...x, manual: undefined }));
          }}
        />
      )}

      <Input
        label="Opening carry-forward (optional)"
        type="number"
        step="0.01"
        inputMode="decimal"
        value={carry}
        error={errors.carry}
        hint="Starting balance added to day 1. Negative amounts reduce it."
        onChange={(e) => {
          setCarry(e.target.value);
          setErrors((x) => ({ ...x, carry: undefined }));
        }}
      />
      <button type="button" className="link-button align-left" onClick={() => setCarry(String(previousClosing))}>
        Use last month&apos;s closing balance ({formatMoney(previousClosing)})
      </button>

      <Button type="submit" icon={Save}>
        Save budget settings
      </Button>
    </form>
  );
}
