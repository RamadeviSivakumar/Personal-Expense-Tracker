import { Link } from "react-router-dom";
import { Receipt } from "lucide-react";
import EmptyState from "../common/EmptyState";
import { Amount } from "../transactions/TransactionItem";
import { formatDate } from "../../utils/dateUtils";

// The latest few transactions with a link to the full list.
export default function RecentTransactions({ transactions, limit = 6 }) {
  const latest = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, limit);

  return (
    <div className="card section-card">
      <div className="section-title">
        <h3>Recent transactions</h3>
        <Link className="link-button" to="/transactions">
          View all
        </Link>
      </div>
      {latest.length === 0 ? (
        <EmptyState icon={Receipt} title="No transactions yet" message="Add income or an expense to see it here." />
      ) : (
        <ul className="recent-list">
          {latest.map((t) => (
            <li key={t.id}>
              <span className={`recent-dot dot-${t.type}`} />
              <div className="recent-info">
                <strong>{t.title}</strong>
                <small>
                  {t.category} · {formatDate(t.date)}
                </small>
              </div>
              <Amount t={t} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
