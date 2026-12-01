import { categoriesFor, MAX_AMOUNT, PAYMENT_METHODS } from "./constants";
import { isValidISO } from "./dateUtils";

// Each validator returns an error message (string) or "" when the value is fine.
// Form-level validators return an object of { field: message } (empty = valid).

export function validateAmount(value) {
  if (value === "" || value === null || value === undefined) return "Enter an amount.";
  const n = Number(value);
  if (!Number.isFinite(n)) return "Enter a valid number.";
  if (n <= 0) return "Amount must be greater than 0.";
  if (n > MAX_AMOUNT) return "Amount is too large.";
  if (Math.round(n * 100) / 100 !== n) return "Use at most 2 decimal places.";
  return "";
}

export const validateEmail = (email) => {
  const value = String(email || "").trim();
  if (!value) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
  return "";
};

export function validateTransaction(form) {
  const errors = {};
  const title = String(form.title || "").trim();
  if (!title) errors.title = "Enter a title.";
  else if (title.length > 80) errors.title = "Title must be 80 characters or fewer.";

  const amountError = validateAmount(form.amount);
  if (amountError) errors.amount = amountError;

  if (form.type !== "income" && form.type !== "expense") errors.type = "Choose income or expense.";
  else if (!categoriesFor(form.type).includes(form.category)) errors.category = "Choose a category.";

  if (!isValidISO(form.date)) errors.date = "Choose a valid date.";
  if (!PAYMENT_METHODS.includes(form.paymentMethod)) errors.paymentMethod = "Choose a payment method.";
  if (String(form.notes || "").length > 300) errors.notes = "Notes must be 300 characters or fewer.";
  return errors;
}

export function validateGoal(form) {
  const errors = {};
  const name = String(form.name || "").trim();
  if (!name) errors.name = "Enter a goal name.";
  else if (name.length > 60) errors.name = "Name must be 60 characters or fewer.";
  const amountError = validateAmount(form.targetAmount);
  if (amountError) errors.targetAmount = amountError;
  if (form.deadline && !isValidISO(form.deadline)) errors.deadline = "Choose a valid date.";
  return errors;
}

export function validateProfile(form) {
  const errors = {};
  const name = String(form.name || "").trim();
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 60) errors.name = "Name must be 60 characters or fewer.";
  const emailError = validateEmail(form.email);
  if (emailError) errors.email = emailError;
  return errors;
}

export function validatePasswordChange({ current, next, confirm }) {
  const errors = {};
  if (!current) errors.current = "Enter your current password.";
  if (!next) errors.next = "Enter a new password.";
  else if (next.length < 8) errors.next = "Password must contain at least 8 characters.";
  else if (next === current) errors.next = "New password must be different.";
  if (next && confirm !== next) errors.confirm = "Passwords do not match.";
  return errors;
}

// A non-negative amount (0 allowed). Used for savings targets and budgets.
export function validateNonNegative(value, label = "Amount") {
  if (value === "" || value === null || value === undefined) return `Enter ${label.toLowerCase()}.`;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return `${label} must be 0 or more.`;
  if (n > MAX_AMOUNT) return `${label} is too large.`;
  return "";
}
