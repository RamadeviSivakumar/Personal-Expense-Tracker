import { STORAGE_KEYS, createId, deleteRecord, getByUser, saveRecord } from "./storageService";
import { round2 } from "../utils/calculations";

// Transaction CRUD. Every record carries the owner's userId, and edits/deletes
// are only allowed on records owned by that user.

const KEY = STORAGE_KEYS.transactions;

const normalize = (data) => ({
  title: String(data.title).trim(),
  amount: round2(Number(data.amount)),
  type: data.type,
  category: data.category,
  paymentMethod: data.paymentMethod,
  date: data.date,
  notes: String(data.notes || "").trim(),
  // Only income can repeat every month.
  recurring: data.type === "income" ? Boolean(data.recurring) : false,
});

export const listTransactions = (userId) => getByUser(KEY, userId);

export function createTransaction(userId, data) {
  const record = {
    id: createId("txn"),
    userId,
    ...normalize(data),
    createdAt: new Date().toISOString(),
  };
  return saveRecord(KEY, record);
}

export function editTransaction(userId, id, data) {
  const existing = getByUser(KEY, userId).find((t) => t.id === id);
  if (!existing) throw new Error("Transaction not found.");
  return saveRecord(KEY, { ...existing, ...normalize({ ...existing, ...data }), id, userId });
}

export const removeTransaction = (userId, id) => deleteRecord(KEY, id, userId);
