import { Pencil, Trash2, PlusCircle, CheckCircle2, Target } from "lucide-react";
import ProgressBar from "../common/ProgressBar";
import Button from "../common/Button";
import { useFinance } from "../../context/FinanceContext";
import { formatDate, todayISO } from "../../utils/dateUtils";
import { goalProgress, goalSaved } from "../../utils/calculations";

export default function GoalCard({ goal, onFunds, onEdit, onDelete }) {
  const { formatMoney } = useFinance();
  const saved = goalSaved(goal);
  const progress = goalProgress(goal);
  const done = saved >= goal.targetAmount;
  const overdue = !done && goal.deadline && goal.deadline < todayISO();

  return (
    <div className="card goal-card">
      <div className="goal-top">
        <div className="goal-title">
          {done ? <CheckCircle2 size={18} className="text-success" /> : <Target size={18} className="text-primary" />}
          <h4>{goal.name}</h4>
        </div>
        <div className="row-actions">
          <button type="button" className="icon-button" aria-label={`Edit ${goal.name}`} onClick={() => onEdit(goal)}><Pencil size={16} /></button>
          <button type="button" className="icon-button danger" aria-label={`Delete ${goal.name}`} onClick={() => onDelete(goal)}><Trash2 size={16} /></button>
        </div>
      </div>

      <div className="goal-amounts">
        <strong>{formatMoney(saved)}</strong>
        <span>of {formatMoney(goal.targetAmount)}</span>
      </div>
      <ProgressBar value={progress} tone={done ? "success" : "primary"} label={`${goal.name} progress`} />
      <div className="progress-meta">
        <span>{Math.round(progress)}% {done ? "· Goal reached!" : `· ${formatMoney(goal.targetAmount - saved)} to go`}</span>
        {goal.deadline && (
          <span className={overdue ? "text-danger" : ""}>{overdue ? "Overdue · " : "By "}{formatDate(goal.deadline)}</span>
        )}
      </div>

      <Button variant="secondary" icon={PlusCircle} onClick={() => onFunds(goal)}>Add / withdraw funds</Button>
    </div>
  );
}
