import { useState } from "react";
import { useElementWidth } from "../../hooks/useElementWidth";
import { useFinance } from "../../context/FinanceContext";
import { compactNumber } from "../../utils/formatCurrency";
import { labelEvery, niceScale } from "./chartUtils";

const MARGIN = { top: 12, right: 12, bottom: 28, left: 50 };

// Grouped bars: income vs expense per bucket. data: [{ label, income, expense }]
export default function MonthlyBarChart({ data, height = 260 }) {
  const { formatMoney } = useFinance();
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);

  const innerW = width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;
  const { max, ticks } = niceScale(Math.max(...data.flatMap((d) => [d.income, d.expense]), 0));
  const y = (v) => MARGIN.top + innerH - (v / max) * innerH;
  const slot = innerW / data.length;
  const barW = Math.max(3, Math.min(26, slot * 0.34));
  const every = labelEvery(data.length, width, 44);
  const activeRow = active === null ? null : data[active];

  return (
    <div className="chart" ref={ref}>
      <div className="chart-legend">
        <span>
          <i style={{ background: "var(--success)" }} />
          Income
        </span>
        <span>
          <i style={{ background: "var(--danger)" }} />
          Expenses
        </span>
      </div>
      <svg width={width} height={height} role="img" aria-label="Income versus expenses bar chart" onMouseLeave={() => setActive(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="chart-grid" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(t)} y2={y(t)} />
            <text className="chart-text" x={MARGIN.left - 8} y={y(t) + 4} textAnchor="end">
              {compactNumber(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = MARGIN.left + slot * i + slot / 2;
          return (
            <g
              key={d.key || d.label}
              tabIndex={0}
              aria-label={`${d.label}: income ${formatMoney(d.income)}, expenses ${formatMoney(d.expense)}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <rect className={active === i ? "chart-hover" : ""} fill="transparent" x={cx - slot / 2} y={MARGIN.top} width={slot} height={innerH} />
              <rect fill="var(--success)" rx="3" x={cx - barW - 1} y={y(d.income)} width={barW} height={Math.max(0, MARGIN.top + innerH - y(d.income))} />
              <rect fill="var(--danger)" rx="3" x={cx + 1} y={y(d.expense)} width={barW} height={Math.max(0, MARGIN.top + innerH - y(d.expense))} />
              {i % every === 0 && (
                <text className="chart-text" x={cx} y={height - 8} textAnchor="middle">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
        <line className="chart-axis" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(0)} y2={y(0)} />
      </svg>
      {activeRow && (
        <div className="chart-tooltip" style={{ left: Math.max(70, Math.min(width - 70, MARGIN.left + slot * active + slot / 2)) }}>
          <strong>{activeRow.range ? `${activeRow.label} (${activeRow.range})` : activeRow.label}</strong>
          <span>
            <i style={{ background: "var(--success)" }} />
            {formatMoney(activeRow.income)}
          </span>
          <span>
            <i style={{ background: "var(--danger)" }} />
            {formatMoney(activeRow.expense)}
          </span>
        </div>
      )}
    </div>
  );
}
