import { useState } from "react";
import { SearchX } from "lucide-react";
import TransactionTable from "./TransactionTable";
import TransactionCard from "./TransactionCard";
import EmptyState from "../common/EmptyState";

const PAGE_SIZE = 25;

// Table on desktop, cards on mobile, with an empty state and "show more".
export default function TransactionList({
  transactions,
  onEdit,
  onDelete,
  emptyTitle = "No transactions found",
  emptyMessage = "Try changing your filters.",
}) {
  const [limit, setLimit] = useState(PAGE_SIZE);

  if (transactions.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={SearchX} title={emptyTitle} message={emptyMessage} />
      </div>
    );
  }

  const visible = transactions.slice(0, limit);
  const remaining = transactions.length - visible.length;

  return (
    <div className="card list-card">
      <TransactionTable transactions={visible} onEdit={onEdit} onDelete={onDelete} />
      <div className="txn-card-list only-mobile">
        {visible.map((t) => (
          <TransactionCard key={t.id} t={t} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
      {remaining > 0 && (
        <div className="list-footer">
          <button type="button" className="btn btn-secondary" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
            Show more ({remaining} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
