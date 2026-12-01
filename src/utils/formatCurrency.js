import { CURRENCIES, DEFAULT_CURRENCY } from "./constants";

const formatters = new Map();

const getFormatter = (currency) => {
  if (!formatters.has(currency)) {
    const info = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];
    formatters.set(
      currency,
      new Intl.NumberFormat(info.locale, {
        style: "currency",
        currency: info.code,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })
    );
  }
  return formatters.get(currency);
};

// 15000 -> "₹15,000", 150.5 -> "₹150.50"
export function formatCurrency(amount, currency = DEFAULT_CURRENCY) {
  const n = Number(amount);
  const value = Number.isFinite(n) ? n : 0;
  // Avoid showing "-₹0" for tiny negative rounding noise.
  const safe = Math.abs(value) < 0.005 ? 0 : value;
  const formatter = getFormatter(currency);
  // Always show two decimals when the amount has a fractional part.
  return Number.isInteger(safe)
    ? formatter.format(safe)
    : new Intl.NumberFormat(formatter.resolvedOptions().locale, {
        style: "currency",
        currency: formatter.resolvedOptions().currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(safe);
}

// 125000 -> "1.3L" style short numbers for chart axes.
export function compactNumber(n) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}
