import { useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";
import { validateAmount } from "../../utils/validators";
import { goalSaved } from "../../utils/calculations";
import { todayISO } from "../../utils/dateUtils";
import { useFinance } from "../../context/FinanceContext";

// Add money to a goal, or withdraw from it.
export default function FundsForm({ goal, onSubmit, onCancel }) {
  const { formatMoney } = useFinance();
  const [mode, setMode] = useState("add");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState("");
  const saved = goalSaved(goal);

  const submit = (e) => {
    e.preventDefault();
    const problem = validateAmount(amount);
    if (problem) return setError(problem);
    if (mode === "withdraw" && Number(amount) > saved) {
      return setError(`You can withdraw at most ${formatMoney(saved)}.`);
    }
    onSubmit(mode === "add" ? Number(amount) : -Number(amount), date);
  };

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <div className="field span-2">
        <label>Action</label>
        <div className="segmented">
          <button type="button" className={mode === "add" ? "active seg-income" : ""} onClick={() => { setMode("add"); setError(""); }}>Add funds</button>
          <button type="button" className={mode === "withdraw" ? "active seg-expense" : ""} onClick={() => { setMode("withdraw"); setError(""); }}>Withdraw</button>
        </div>
      </div>
      <Input label="Amount" type="number" min="0" step="0.01" inputMode="decimal" value={amount}
        onChange={(e) => { setAmount(e.target.value); setError(""); }} error={error} hint={`Currently saved: ${formatMoney(saved)}`} />
      <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="form-actions span-2">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{mode === "add" ? "Add funds" : "Withdraw"}</Button>
      </div>
    </form>
  );
}
