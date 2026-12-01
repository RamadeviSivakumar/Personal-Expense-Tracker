import { Amount, RowActions, TitleCell } from "./TransactionItem";
import { formatDate } from "../../utils/dateUtils";

// Mobile view of one transaction.
export default function TransactionCard({ t, onEdit, onDelete }) {
  return (
    <div className="txn-card">
      <div className="txn-card-main">
        <TitleCell t={t} />
        <Amount t={t} />
      </div>
      <div className="txn-card-meta">
        <span className={`badge badge-${t.type}`}>{t.category}</span>
        <span>{formatDate(t.date)}</span>
        <span>{t.paymentMethod}</span>
        <span style={{ marginLeft: "auto" }}>
          <RowActions t={t} onEdit={onEdit} onDelete={onDelete} />
        </span>
      </div>
    </div>
  );
}
