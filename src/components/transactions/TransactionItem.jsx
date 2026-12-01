import { Pencil, Trash2, Repeat } from "lucide-react";
import { formatDate } from "../../utils/dateUtils";
import { useFinance } from "../../context/FinanceContext";

// Shared pieces used by both the table row and the mobile card.
export function Amount({ t }) {
  const { formatMoney } = useFinance();
  return (
    <span className={`amount amount-${t.type}`}>
      {t.type === "income" ? "+" : "−"}
      {formatMoney(t.amount)}
    </span>
  );
}

export function RowActions({ t, onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <button type="button" className="icon-button" aria-label={`Edit ${t.title}`} onClick={() => onEdit(t)}>
        <Pencil size={16} />
      </button>
      <button
        type="button"
        className="icon-button danger"
        aria-label={`Delete ${t.title}`}
        onClick={() => onDelete(t)}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export function TitleCell({ t }) {
  return (
    <div className="title-cell">
      <strong>{t.title}</strong>
      {t.recurring && (
        <span className="badge badge-info" title="Recurring monthly">
          <Repeat size={11} /> Recurring
        </span>
      )}
      {t.notes && <small>{t.notes}</small>}
    </div>
  );
}

// One table row.
export default function TransactionItem({ t, onEdit, onDelete }) {
  return (
    <tr>
      <td>{formatDate(t.date)}</td>
      <td>
        <TitleCell t={t} />
      </td>
      <td>
        <span className={`badge badge-${t.type}`}>{t.category}</span>
      </td>
      <td>{t.paymentMethod}</td>
      <td className="num">
        <Amount t={t} />
      </td>
      <td className="actions-col">
        <RowActions t={t} onEdit={onEdit} onDelete={onDelete} />
      </td>
    </tr>
  );
}
