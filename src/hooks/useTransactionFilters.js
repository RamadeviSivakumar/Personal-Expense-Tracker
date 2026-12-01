import { useMemo, useState } from "react";
import { filterTransactions } from "../utils/calculations";

export const EMPTY_FILTERS = {
  search: "",
  type: "all",
  category: "all",
  dateFrom: "",
  dateTo: "",
  sort: "latest",
};

// Holds filter state and returns the filtered/sorted list.
export function useTransactionFilters(transactions, initial = {}) {
  const base = { ...EMPTY_FILTERS, ...initial };
  const [filters, setFilters] = useState(base);

  const filtered = useMemo(
    () => filterTransactions([...transactions], filters),
    [transactions, filters]
  );

  const setFilter = (name, value) => setFilters((f) => ({ ...f, [name]: value }));
  const reset = () => setFilters(base);
  const isDirty = JSON.stringify(filters) !== JSON.stringify(base);

  return { filters, setFilter, setFilters, reset, filtered, isDirty };
}
