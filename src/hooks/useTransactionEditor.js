import { useState } from "react";

// State for the add / edit modal and the delete confirmation. Pages call
// openAdd / openEdit / askDelete and render <TransactionModals editor={...}/>.
export function useTransactionEditor() {
  const [editing, setEditing] = useState(null); // null | { transaction?: txn, preset?: {...} }
  const [deleting, setDeleting] = useState(null);

  return {
    editing,
    deleting,
    openAdd: (preset) => setEditing({ preset }),
    openEdit: (transaction) => setEditing({ transaction }),
    closeEditor: () => setEditing(null),
    askDelete: (transaction) => setDeleting(transaction),
    closeDelete: () => setDeleting(null),
  };
}
