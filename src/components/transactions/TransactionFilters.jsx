import { RotateCcw, Search } from "lucide-react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../utils/constants";

// Search + type + category + date + sort controls. `fixedType` hides the type
// filter and narrows the category list; `showDates={false}` hides the dates.
export default function TransactionFilters({ filters, setFilter, onReset, isDirty, fixedType, showDates = true }) {
  const type = fixedType || filters.type;
  const categories =
    type === "income" ? INCOME_CATEGORIES : type === "expense" ? EXPENSE_CATEGORIES : [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  return (
    <div className="card filter-bar">
      <div className="search-box">
        <Search size={16} />
        <input
          type="search"
          placeholder="Search by title…"
          aria-label="Search by title"
          value={filters.search}
          onChange={(e) => setFilter("search", e.target.value)}
        />
      </div>

      {!fixedType && (
        <select
          aria-label="Filter by type"
          value={filters.type}
          onChange={(e) => {
            setFilter("type", e.target.value);
            setFilter("category", "all");
          }}
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      )}

      <select aria-label="Filter by category" value={filters.category} onChange={(e) => setFilter("category", e.target.value)}>
        <option value="all">All categories</option>
        {[...new Set(categories)].map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      {showDates && (
        <>
          <label className="inline-date">
            From
            <input type="date" value={filters.dateFrom} max={filters.dateTo || undefined} onChange={(e) => setFilter("dateFrom", e.target.value)} />
          </label>
          <label className="inline-date">
            To
            <input type="date" value={filters.dateTo} min={filters.dateFrom || undefined} onChange={(e) => setFilter("dateTo", e.target.value)} />
          </label>
        </>
      )}

      <select aria-label="Sort order" value={filters.sort} onChange={(e) => setFilter("sort", e.target.value)}>
        <option value="latest">Latest first</option>
        <option value="oldest">Oldest first</option>
      </select>

      {isDirty && (
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          <RotateCcw size={15} /> Reset
        </button>
      )}
    </div>
  );
}
