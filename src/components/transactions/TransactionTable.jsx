import TransactionItem from "./TransactionItem";

// Desktop / tablet view of the transaction list.
export default function TransactionTable({ transactions, onEdit, onDelete }) {
  return (
    <div className="table-wrap only-desktop">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Payment</th>
            <th className="num">Amount</th>
            <th className="actions-col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <TransactionItem key={t.id} t={t} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
