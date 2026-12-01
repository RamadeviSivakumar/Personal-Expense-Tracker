import { useState } from "react";
import { useElementWidth } from "../../hooks/useElementWidth";
import { useFinance } from "../../context/FinanceContext";
import { compactNumber } from "../../utils/formatCurrency";
import { labelEvery, niceDomain } from "./chartUtils";

const MARGIN = { top: 12, right: 12, bottom: 28, left: 50 };

// Actual saved (income - expenses) per month as bars, with the savings target
// drawn as a marker. data: [{ label, actual, target }]
export default function SavingsChart({ data, height = 260 }) {
  const { formatMoney } = useFinance();
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);

  const innerW = width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;
  const values = data.flatMap((d) => [d.actual, d.target]);
  const { min, max, ticks } = niceDomain(Math.min(...values, 0), Math.max(...values, 0));
  const y = (v) => MARGIN.top + innerH - ((v - min) / (max - min)) * innerH;
  const slot = innerW / data.length;
  const barW = Math.max(6, Math.min(34, slot * 0.5));
  const every = labelEvery(data.length, width, 40);
  const row = active === null ? null : data[active];

  return (
    <div className="chart" ref={ref}>
      <div className="chart-legend">
        <span>
          <i style={{ background: "var(--success)" }} />
          Actual saved
        </span>
        <span>
          <i style={{ background: "var(--warning)", height: 3, borderRadius: 0, verticalAlign: "middle" }} />
          Target
        </span>
      </div>
      <svg width={width} height={height} role="img" aria-label="Savings target versus actual chart" onMouseLeave={() => setActive(null)}>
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
          const top = Math.min(y(d.actual), y(0));
          return (
            <g
              key={d.key || d.label}
              tabIndex={0}
              aria-label={`${d.label}: saved ${formatMoney(d.actual)}, target ${formatMoney(d.target)}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <rect className={active === i ? "chart-hover" : ""} fill="transparent" x={cx - slot / 2} y={MARGIN.top} width={slot} height={innerH} />
              <rect fill={d.actual >= 0 ? "var(--success)" : "var(--danger)"} rx="3" x={cx - barW / 2} y={top} width={barW} height={Math.abs(y(d.actual) - y(0))} />
              {d.target > 0 && (
                <line x1={cx - barW / 2 - 4} x2={cx + barW / 2 + 4} y1={y(d.target)} y2={y(d.target)} stroke="var(--warning)" strokeWidth="3" strokeLinecap="round" />
              )}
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
      {row && (
        <div className="chart-tooltip" style={{ left: Math.max(70, Math.min(width - 70, MARGIN.left + slot * active + slot / 2)) }}>
          <strong>{row.label}</strong>
          <span>
            <i style={{ background: row.actual >= 0 ? "var(--success)" : "var(--danger)" }} />
            Saved {formatMoney(row.actual)}
          </span>
          <span>
            <i style={{ background: "var(--warning)" }} />
            Target {row.target > 0 ? formatMoney(row.target) : "—"}
          </span>
        </div>
      )}
    </div>
  );
}
