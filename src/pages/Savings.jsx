import { useState } from "react";
import { Banknote, Target, ShoppingBag, PiggyBank, Plus, Flag, Save } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import MonthPicker from "../components/common/MonthPicker";
import StatCard from "../components/common/StatCard";
import ProgressBar from "../components/common/ProgressBar";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import EmptyState from "../components/common/EmptyState";
import GoalCard from "../components/savings/GoalCard";
import GoalForm from "../components/savings/GoalForm";
import FundsForm from "../components/savings/FundsForm";
import SavingsHistory from "../components/savings/SavingsHistory";
import { useFinance } from "../context/FinanceContext";
import { useToast } from "../context/ToastContext";
import { monthSavings } from "../utils/calculations";
import { currentMonth, formatMonth } from "../utils/dateUtils";

export default function Savings() {
  const { transactions, goals, getBudget, updateBudget, addGoal, updateGoal, addContribution, deleteGoal, formatMoney } =
    useFinance();
  const toast = useToast();
  const [month, setMonth] = useState(currentMonth);
  const [goalModal, setGoalModal] = useState(null); // { goal? }
  const [fundsFor, setFundsFor] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const budget = getBudget(month);
  const s = monthSavings(transactions, month, budget);

  // Editable target. Resets whenever the month or saved value changes (key on the form).
  const [targetInput, setTargetInput] = useState({ key: "", value: "" });
  const formKey = `${month}:${budget.savingsTarget}`;
  const targetValue = targetInput.key === formKey ? targetInput.value : String(budget.savingsTarget || "");
  const [targetError, setTargetError] = useState("");

  const saveTarget = (e) => {
    e.preventDefault();
    const n = Number(targetValue === "" ? 0 : targetValue);
    if (!Number.isFinite(n) || n < 0) return setTargetError("Enter 0 or a positive amount.");
    if (n > 1_000_000_000) return setTargetError("Amount is too large.");
    setTargetError("");
    updateBudget(month, { savingsTarget: Math.round(n * 100) / 100 });
    toast.success(`Savings target for ${formatMonth(month)} updated.`);
  };

  const submitGoal = (data) => {
    if (goalModal.goal) {
      updateGoal(goalModal.goal.id, { name: data.name.trim(), targetAmount: Number(data.targetAmount), deadline: data.deadline || "" });
      toast.success("Goal updated.");
    } else {
      addGoal(data);
      toast.success("Savings goal created.");
    }
    setGoalModal(null);
  };

  return (
    <div className="page">
      <PageHeader title="Savings" subtitle="Plan how much to save and track what you actually keep.">
        <MonthPicker value={month} onChange={setMonth} />
      </PageHeader>

      <div className="grid grid-4">
        <StatCard title="Monthly income" value={formatMoney(s.income)} icon={Banknote} tone="success" sub={formatMonth(month)} />
        <StatCard title="Savings target" value={formatMoney(s.target)} icon={Target} tone="primary" sub="Allocated (planned)" />
        <StatCard title="Available to spend" value={formatMoney(s.spendingBudget)} icon={ShoppingBag} tone="warning" sub="Income − target" />
        <StatCard title="Actual saved" value={formatMoney(s.actual)} icon={PiggyBank} tone={s.actual >= 0 ? "primary" : "danger"} sub="Income − expenses" />
      </div>

      <div className="card section-card">
        <h3>Target vs actual</h3>
        <ProgressBar value={s.progress} tone={s.met ? "success" : s.actual < 0 ? "danger" : "primary"} label="Savings progress" />
        <div className="progress-meta">
          <span>
            {s.target > 0
              ? s.met
                ? "Target reached 🎉"
                : s.actual < 0
                ? `Spending exceeds income by ${formatMoney(-s.actual)}`
                : `${formatMoney(s.target - s.actual)} left to reach your target`
              : "Set a monthly target below to track progress"}
          </span>
          <span>{Math.round(s.progress)}%</span>
        </div>

        <form className="inline-form" onSubmit={saveTarget} noValidate>
          <Input
            label={`Monthly savings target for ${formatMonth(month)}`}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={targetValue}
            onChange={(e) => { setTargetInput({ key: formKey, value: e.target.value }); setTargetError(""); }}
            error={targetError}
            hint={s.target > s.income && s.income > 0 ? "This target is higher than this month's income." : undefined}
          />
          <Button type="submit" icon={Save}>Save target</Button>
        </form>
        <p className="muted small note">
          The <strong>target</strong> is the amount you plan to set aside; it reduces your spending budget. <strong>Actual saved</strong> is
          the money genuinely left after expenses. They are shown separately, so nothing is counted twice.
        </p>
      </div>

      <div className="section-title">
        <h3>Savings goals</h3>
        <Button icon={Plus} onClick={() => setGoalModal({})}>New goal</Button>
      </div>
      {goals.length === 0 ? (
        <div className="card">
          <EmptyState icon={Flag} title="No savings goals yet" message="Create goals like an emergency fund or a trip and add money as you save."
            action={<Button icon={Plus} onClick={() => setGoalModal({})}>Create a goal</Button>} />
        </div>
      ) : (
        <div className="grid grid-3">
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} onFunds={setFundsFor} onEdit={(goal) => setGoalModal({ goal })} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <SavingsHistory endMonth={month} onSelect={setMonth} />

      {goalModal && (
        <Modal title={goalModal.goal ? "Edit goal" : "New savings goal"} onClose={() => setGoalModal(null)}>
          <GoalForm initial={goalModal.goal} onSubmit={submitGoal} onCancel={() => setGoalModal(null)} />
        </Modal>
      )}
      {fundsFor && (
        <Modal title={`Funds · ${fundsFor.name}`} onClose={() => setFundsFor(null)} size="sm">
          <FundsForm
            goal={fundsFor}
            onCancel={() => setFundsFor(null)}
            onSubmit={(amount, date) => {
              addContribution(fundsFor.id, amount, date);
              toast.success(amount > 0 ? "Funds added to goal." : "Funds withdrawn from goal.");
              setFundsFor(null);
            }}
          />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Delete the goal "${deleting.name}" and its saved history?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { deleteGoal(deleting.id); toast.success("Goal deleted."); setDeleting(null); }}
        />
      )}
    </div>
  );
}
