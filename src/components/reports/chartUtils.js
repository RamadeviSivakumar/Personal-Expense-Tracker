// Small helpers shared by the SVG charts.

// Round the max value up to a "nice" number and build evenly spaced ticks.
export function niceScale(max, tickCount = 4) {
  if (!max || max <= 0) return { max: 1, ticks: [0, 1] };
  const rough = max / tickCount;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough);
  const niceMax = step * Math.ceil(max / step);
  const ticks = [];
  for (let v = 0; v <= niceMax + step / 2; v += step) ticks.push(Number(v.toFixed(6)));
  return { max: niceMax, ticks };
}

// Show roughly every nth label so they never overlap.
export const labelEvery = (count, width, minGap = 38) =>
  Math.max(1, Math.ceil((count * minGap) / Math.max(width - 60, 1)));

// A fixed colour per category so the same category looks the same in every chart.
const ORDER = [
  "Food", "Travel", "Shopping", "Rent", "Electricity", "Medical", "Education",
  "Entertainment", "Groceries", "Transportation", "Other Expenses",
];
export const categoryColor = (category) => {
  const i = ORDER.indexOf(category);
  return `var(--chart-${i === -1 ? 11 : i + 1})`;
};

// Axis range that includes negative values. Returns evenly spaced ticks
// from `min` to `max` using one shared step.
export function niceDomain(minValue, maxValue, tickCount = 4) {
  const hi = Math.max(0, maxValue);
  const lo = Math.min(0, minValue);
  if (hi === 0 && lo === 0) return { min: 0, max: 1, ticks: [0, 1] };
  const { ticks } = niceScale(Math.max(hi, -lo), tickCount);
  const step = ticks[1] - ticks[0];
  const max = Math.ceil(hi / step) * step;
  const min = Math.floor(lo / step) * step;
  const result = [];
  for (let v = min; v <= max + step / 2; v += step) result.push(Number(v.toFixed(6)));
  return { min, max, ticks: result };
}
