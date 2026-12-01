// Shared lists and limits used by forms, filters and calculations.

export const DEFAULT_CURRENCY = "INR";

// `locale` controls digit grouping (e.g. 1,00,000 for INR).
export const CURRENCIES = [
  { code: "INR", label: "Indian Rupee (₹)", locale: "en-IN" },
  { code: "USD", label: "US Dollar ($)", locale: "en-US" },
  { code: "EUR", label: "Euro (€)", locale: "de-DE" },
  { code: "GBP", label: "British Pound (£)", locale: "en-GB" },
  { code: "AED", label: "UAE Dirham (AED)", locale: "en-AE" },
  { code: "AUD", label: "Australian Dollar (A$)", locale: "en-AU" },
  { code: "CAD", label: "Canadian Dollar (C$)", locale: "en-CA" },
  { code: "SGD", label: "Singapore Dollar (S$)", locale: "en-SG" },
  { code: "JPY", label: "Japanese Yen (¥)", locale: "ja-JP" },
];

export const INCOME_CATEGORIES = ["Salary", "Freelance", "Business", "Interest", "Bonus", "Other Income"];

export const EXPENSE_CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Rent",
  "Electricity",
  "Medical",
  "Education",
  "Entertainment",
  "Groceries",
  "Transportation",
  "Other Expenses",
];

export const PAYMENT_METHODS = ["Cash", "UPI", "Debit Card", "Credit Card", "Bank Transfer", "Other"];

export const categoriesFor = (type) => (type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES);

// Largest amount accepted by any form.
export const MAX_AMOUNT = 1_000_000_000;

export const REPORT_VIEWS = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
  { id: "custom", label: "Custom range" },
];
