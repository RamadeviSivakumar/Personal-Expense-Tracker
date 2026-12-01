import { useState } from "react";
import Input from "../common/Input";
import Select from "../common/Select";
import Button from "../common/Button";
import { PAYMENT_METHODS, categoriesFor } from "../../utils/constants";
import { validateTransaction } from "../../utils/validators";
import { todayISO } from "../../utils/dateUtils";

// Add / edit form. `fixedType` hides the income/expense switch (used on the
// Income and Expenses pages); `defaultType` presets it for new records.
export default function TransactionForm({ initial, defaultType, fixedType, onSubmit, onCancel }) {
  const startType = initial?.type || fixedType || defaultType || "expense";
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    amount: initial?.amount ?? "",
    type: startType,
    category: initial?.category ?? categoriesFor(startType)[0],
    date: initial?.date ?? todayISO(),
    paymentMethod: initial?.paymentMethod ?? PAYMENT_METHODS[0],
    notes: initial?.notes ?? "",
    recurring: initial?.recurring ?? false,
  });
  const [errors, setErrors] = useState({});

  const change = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const changeType = (type) => {
    setForm((f) => ({
      ...f,
      type,
      category: categoriesFor(type).includes(f.category) ? f.category : categoriesFor(type)[0],
      recurring: type === "income" ? f.recurring : false,
    }));
    setErrors((e) => ({ ...e, type: undefined, category: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateTransaction(form);
    if (Object.keys(found).length) return setErrors(found);
    onSubmit({ ...form, amount: Number(form.amount) });
  };

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      {!fixedType && (
        <div className="field span-2">
          <label id="txn-type-label">Type</label>
          <div className="segmented" role="group" aria-labelledby="txn-type-label">
            <button
              type="button"
              className={form.type === "income" ? "active seg-income" : ""}
              aria-pressed={form.type === "income"}
              onClick={() => changeType("income")}
            >
              Income
            </button>
            <button
              type="button"
              className={form.type === "expense" ? "active seg-expense" : ""}
              aria-pressed={form.type === "expense"}
              onClick={() => changeType("expense")}
            >
              Expense
            </button>
          </div>
        </div>
      )}

      <Input
        className="span-2"
        label="Title"
        value={form.title}
        maxLength={80}
        placeholder={form.type === "income" ? "e.g. November salary" : "e.g. Lunch"}
        onChange={(e) => change("title", e.target.value)}
        error={errors.title}
      />
      <Input
        label="Amount"
        type="number"
        min="0"
        step="0.01"
        inputMode="decimal"
        value={form.amount}
        onChange={(e) => change("amount", e.target.value)}
        error={errors.amount}
      />
      <Input label="Date" type="date" value={form.date} onChange={(e) => change("date", e.target.value)} error={errors.date} />
      <Select
        label="Category"
        value={form.category}
        options={categoriesFor(form.type)}
        onChange={(e) => change("category", e.target.value)}
        error={errors.category}
      />
      <Select
        label="Payment method"
        value={form.paymentMethod}
        options={PAYMENT_METHODS}
        onChange={(e) => change("paymentMethod", e.target.value)}
        error={errors.paymentMethod}
      />
      <Input
        className="span-2"
        label="Notes (optional)"
        multiline
        rows={2}
        maxLength={300}
        value={form.notes}
        onChange={(e) => change("notes", e.target.value)}
        error={errors.notes}
      />
      {form.type === "income" && (
        <label className="checkbox span-2">
          <input type="checkbox" checked={form.recurring} onChange={(e) => change("recurring", e.target.checked)} />
          Recurring income (repeats every month)
        </label>
      )}

      <div className="form-actions span-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? "Save changes" : "Add"}</Button>
      </div>
    </form>
  );
}
