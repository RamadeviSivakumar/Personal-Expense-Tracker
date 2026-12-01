// Date helpers. Dates are stored as "YYYY-MM-DD" strings and months as
// "YYYY-MM". Everything uses LOCAL time so "today" matches the user's clock
// (toISOString() would shift the date for users east/west of UTC).

const pad = (n) => String(n).padStart(2, "0");

export const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayISO = () => toISO(new Date());

export const currentMonth = () => todayISO().slice(0, 7);

export const currentYear = () => new Date().getFullYear();

// "2026-11-23" -> local Date at midnight.
export const parseISO = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const isValidISO = (iso) => {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return toISO(parseISO(iso)) === iso;
};

export const addDays = (iso, n) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export const addMonths = (month, n) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

export const daysInMonth = (month) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m, 0).getDate();
};

export const monthStart = (month) => `${month}-01`;
export const monthEnd = (month) => `${month}-${pad(daysInMonth(month))}`;

export const formatMonth = (month) =>
  parseISO(`${month}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export const formatMonthShort = (month) =>
  parseISO(`${month}-01`).toLocaleDateString("en-GB", { month: "short" });

// "2026-11-23" -> "23 Nov 2026"
export const formatDate = (iso) =>
  iso ? parseISO(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

// "2026-11-23" -> "Mon, 23 Nov"
export const formatDay = (iso) =>
  parseISO(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

// Every date from `from` to `to` inclusive.
export const eachDay = (from, to) => {
  const days = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  return days;
};

// Number of days between two ISO dates, inclusive.
export const daySpan = (from, to) => Math.round((parseISO(to) - parseISO(from)) / 86400000) + 1;
