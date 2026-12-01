import { useFinance } from "../../context/FinanceContext";
import { categoryColor } from "./chartUtils";

const SIZE = 180;
const R = 78;
const INNER = 50;
const C = SIZE / 2;

const point = (angle, radius) => [C + radius * Math.sin(angle), C - radius * Math.cos(angle)];

// One donut slice as an SVG path.
const slice = (from, to) => {
  const [x1, y1] = point(from, R);
  const [x2, y2] = point(to, R);
  const [x3, y3] = point(to, INNER);
  const [x4, y4] = point(from, INNER);
  const large = to - from > Math.PI ? 1 : 0;
  return `M${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2} L${x3},${y3} A${INNER},${INNER} 0 ${large} 0 ${x4},${y4} Z`;
};

// Donut chart + legend. rows come from categoryTotals().
export default function CategoryPieChart({ rows, centerLabel = "Total" }) {
  const { formatMoney } = useFinance();
  const total = rows.reduce((s, r) => s + r.total, 0);
  let angle = 0;

  return (
    <div className="pie-layout">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Category breakdown donut chart">
        {rows.length === 1 ? (
          <circle cx={C} cy={C} r={(R + INNER) / 2} fill="none" stroke={categoryColor(rows[0].category)} strokeWidth={R - INNER} />
        ) : (
          rows.map((r) => {
            const start = angle;
            angle += (r.total / total) * Math.PI * 2;
            return (
              <path key={r.category} d={slice(start, angle)} fill={categoryColor(r.category)} stroke="var(--bg-card)" strokeWidth="2">
                <title>{`${r.category}: ${formatMoney(r.total)} (${Math.round(r.percent)}%)`}</title>
              </path>
            );
          })
        )}
        <text className="donut-label" x={C} y={C - 4} textAnchor="middle">
          {centerLabel}
        </text>
        <text className="donut-value" x={C} y={C + 14} textAnchor="middle">
          {formatMoney(total)}
        </text>
      </svg>
      <ul className="pie-legend">
        {rows.map((r) => (
          <li key={r.category}>
            <i style={{ background: categoryColor(r.category) }} />
            <span className="pie-name">{r.category}</span>
            <span className="pie-amount">{formatMoney(r.total)}</span>
            <span className="pie-pct">{Math.round(r.percent)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
