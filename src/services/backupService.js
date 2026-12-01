import { STORAGE_KEYS, deleteByUser, getByUser } from "./storageService";

// Export, clear and download helpers for one user's data.

export function exportUserData(userId) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      transactions: getByUser(STORAGE_KEYS.transactions, userId),
      budgets: getByUser(STORAGE_KEYS.budgets, userId),
      savingsGoals: getByUser(STORAGE_KEYS.savingsGoals, userId),
      settings: getByUser(STORAGE_KEYS.settings, userId),
    },
    null,
    2
  );
}

// Removes transactions, budgets and goals (keeps the account and settings).
export function clearUserFinancialData(userId) {
  deleteByUser(STORAGE_KEYS.transactions, userId);
  deleteByUser(STORAGE_KEYS.budgets, userId);
  deleteByUser(STORAGE_KEYS.savingsGoals, userId);
}

// Removes everything the user owns, including settings (used on account deletion).
export function deleteAllUserData(userId) {
  clearUserFinancialData(userId);
  deleteByUser(STORAGE_KEYS.settings, userId);
}

// Turns rows into CSV text. Cells starting with = + - @ are prefixed so a
// spreadsheet never runs them as formulas (CSV injection).
export function toCSV(rows) {
  const cell = (value) => {
    let text = value === null || value === undefined ? "" : String(value);
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

export function downloadFile(filename, content, mime = "text/plain") {
  // The BOM makes Excel read ₹ and other symbols correctly in CSV files.
  const prefix = mime.includes("csv") ? "﻿" : "";
  const blob = new Blob([prefix + content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
