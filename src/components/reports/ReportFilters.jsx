import MonthPicker from "../common/MonthPicker";
import { REPORT_VIEWS } from "../../utils/constants";

// Report period tabs plus the controls each period needs
// (month picker, year select, or a from/to date range).
export default function ReportFilters({ view, onView, month, onMonth, year, onYear, years, from, to, onFrom, onTo }) {
  return (
    <div className="card report-filters">
      <div className="segmented" role="group" aria-label="Report period">
        {REPORT_VIEWS.map((v) => (
          <button key={v.id} type="button" className={view === v.id ? "active seg-primary" : ""} aria-pressed={view === v.id} onClick={() => onView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>

      <div className="report-date-controls">
        {(view === "daily" || view === "weekly") && <MonthPicker value={month} onChange={onMonth} />}
        {view === "monthly" && (
          <label className="inline-date">
            Year
            <select value={year} onChange={(e) => onYear(Number(e.target.value))}>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        )}
        {view === "yearly" && <span className="muted small">All years with activity</span>}
        {view === "custom" && (
          <>
            <label className="inline-date">
              From
              <input type="date" value={from} max={to || undefined} onChange={(e) => onFrom(e.target.value)} />
            </label>
            <label className="inline-date">
              To
              <input type="date" value={to} min={from || undefined} onChange={(e) => onTo(e.target.value)} />
            </label>
          </>
        )}
      </div>
    </div>
  );
}
