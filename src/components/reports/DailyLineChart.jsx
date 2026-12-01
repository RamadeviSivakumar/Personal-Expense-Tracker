import { useState } from "react";
import { useElementWidth } from "../../hooks/useElementWidth";
import { useFinance } from "../../context/FinanceContext";
import { compactNumber } from "../../utils/formatCurrency";
import { labelEvery, niceScale } from "./chartUtils";

const MARGIN = { top: 12, right: 14, bottom: 28, left: 50 };

// Line + area chart of one value per bucket. data: [{ label, value }]
// `reference` draws a dashed horizontal line (for example the daily budget).
export default function DailyLineChart({ data, height = 260, color = "var(--danger)", name = "Expenses", reference, referenceLabel }) {
  const { formatMoney } = useFinance();
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);

  const innerW = width - MARGIN.left - MARGIN.right;
  const innerH = height - MARGIN.top - MARGIN.bottom;
  const peak = Math.max(...data.map((d) => d.value), reference || 0, 0);
  const { max, ticks } = niceScale(peak);
  const y = (v) => MARGIN.top + innerH - (v / max) * innerH;
  const x = (i) => MARGIN.left + (data.length === 1 ? innerW / 2 : (innerW / (data.length - 1)) * i);
  const every = labelEvery(data.length, width, 34);

  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const area = data.length > 1 ? `${line} L${x(data.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z` : "";

  const handleMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const index = Math.round(((px - MARGIN.left) / (innerW || 1)) * (data.length - 1));
    setActive(Math.max(0, Math.min(data.length - 1, data.length === 1 ? 0 : index)));
  };

  const row = active === null ? null : data[active];

  return (
    <div className="chart" ref={ref}>
      <div className="chart-legend">
        <span>
          <i style={{ background: color }} />
          {name}
        </span>
        {reference > 0 && (
          <span>
            <i style={{ background: "var(--text-muted)" }} />
            {referenceLabel || "Reference"}
          </span>
        )}
      </div>
      <svg width={width} height={height} role="img" aria-label={`${name} line chart`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="chart-grid" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(t)} y2={y(t)} />
            <text className="chart-text" x={MARGIN.left - 8} y={y(t) + 4} textAnchor="end">
              {compactNumber(t)}
            </text>
          </g>
        ))}
        {reference > 0 && (
          <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(reference)} y2={y(reference)} stroke="var(--text-muted)" strokeDasharray="6 4" />
        )}
        {area && <path d={area} fill={color} opacity="0.12" />}
        <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        {data.length <= 40 &&
          data.map((d, i) => <circle key={d.key || d.label} cx={x(i)} cy={y(d.value)} r={active === i ? 5 : 2.8} fill={color} />)}
        {data.map(
          (d, i) =>
            i % every === 0 && (
              <text key={`l-${d.key || d.label}`} className="chart-text" x={x(i)} y={height - 8} textAnchor="middle">
                {d.label}
              </text>
            )
        )}
        {active !== null && <line className="chart-cursor" x1={x(active)} x2={x(active)} y1={MARGIN.top} y2={MARGIN.top + innerH} />}
        <rect
          x={MARGIN.left}
          y={MARGIN.top}
          width={innerW}
          height={innerH}
          fill="transparent"
          onMouseMove={handleMove}
          onMouseLeave={() => setActive(null)}
        />
      </svg>
      {row && (
        <div className="chart-tooltip" style={{ left: Math.max(60, Math.min(width - 60, x(active))) }}>
          <strong>{row.title || row.label}</strong>
          <span>
            <i style={{ background: color }} />
            {formatMoney(row.value)}
          </span>
        </div>
      )}
    </div>
  );
}
