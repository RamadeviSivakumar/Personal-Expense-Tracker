import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, currentMonth, formatMonth } from "../../utils/dateUtils";

// Previous / next month stepper with a native month input.
export default function MonthPicker({ value, onChange }) {
  return (
    <div className="month-picker">
      <button type="button" className="icon-button" aria-label="Previous month" onClick={() => onChange(addMonths(value, -1))}>
        <ChevronLeft size={18} />
      </button>
      <label className="month-picker-label">
        <span>{formatMonth(value)}</span>
        <input
          type="month"
          value={value}
          aria-label="Select month"
          onChange={(e) => e.target.value && onChange(e.target.value)}
        />
      </label>
      <button type="button" className="icon-button" aria-label="Next month" onClick={() => onChange(addMonths(value, 1))}>
        <ChevronRight size={18} />
      </button>
      {value !== currentMonth() && (
        <button type="button" className="link-button" onClick={() => onChange(currentMonth())}>
          This month
        </button>
      )}
    </div>
  );
}
