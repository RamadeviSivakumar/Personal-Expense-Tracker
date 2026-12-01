import { useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";
import { validateGoal } from "../../utils/validators";

// Create / edit a savings goal.
export default function GoalForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    targetAmount: initial?.targetAmount ?? "",
    deadline: initial?.deadline ?? "",
  });
  const [errors, setErrors] = useState({});

  const change = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateGoal(form);
    if (Object.keys(found).length) return setErrors(found);
    onSubmit(form);
  };

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <Input className="span-2" label="Goal name" value={form.name} onChange={(e) => change("name", e.target.value)}
        placeholder="e.g. Emergency fund" error={errors.name} maxLength={60} />
      <Input label="Target amount" type="number" min="0" step="0.01" inputMode="decimal" value={form.targetAmount}
        onChange={(e) => change("targetAmount", e.target.value)} error={errors.targetAmount} />
      <Input label="Target date (optional)" type="date" value={form.deadline}
        onChange={(e) => change("deadline", e.target.value)} error={errors.deadline} />
      <div className="form-actions span-2">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? "Save changes" : "Create goal"}</Button>
      </div>
    </form>
  );
}
