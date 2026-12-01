// The ONLY place that touches localStorage for application data. Components
// and contexts go through these helpers so invalid JSON, missing keys and
// per-user filtering are handled in one spot.
//
// When the backend is added, replace the bodies of these helpers (and the
// service files that use them) with REST calls; the UI does not need to change.

export const STORAGE_KEYS = {
  users: "expense_tracker_users",
  session: "expense_tracker_session",
  transactions: "expense_tracker_transactions",
  budgets: "expense_tracker_budgets",
  savingsGoals: "expense_tracker_savings_goals",
  settings: "expense_tracker_settings",
  theme: "expense_tracker_theme",
};

export function createId(prefix = "id") {
  const random = globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

// Reads and parses a key. Missing or corrupted data returns `fallback`.
export function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

// Throws if the browser blocks or has filled its storage; callers show a toast.
export function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

export function removeKey(key) {
  localStorage.removeItem(key);
}

// All records stored under a collection key (always an array).
export function getAll(key) {
  const data = readJSON(key, []);
  return Array.isArray(data) ? data.filter((r) => r && typeof r === "object") : [];
}

// Only the records that belong to `userId`.
export function getByUser(key, userId) {
  if (!userId) return [];
  return getAll(key).filter((r) => r.userId === userId);
}

// Insert or replace (matched by id). Returns the stored record.
export function saveRecord(key, record) {
  const all = getAll(key);
  const index = all.findIndex((r) => r.id === record.id);
  if (index === -1) all.push(record);
  else all[index] = record;
  writeJSON(key, all);
  return record;
}

export function deleteRecord(key, id, userId) {
  const all = getAll(key);
  const next = all.filter((r) => !(r.id === id && (!userId || r.userId === userId)));
  writeJSON(key, next);
  return next.length !== all.length;
}

export function deleteByUser(key, userId) {
  writeJSON(
    key,
    getAll(key).filter((r) => r.userId !== userId)
  );
}
