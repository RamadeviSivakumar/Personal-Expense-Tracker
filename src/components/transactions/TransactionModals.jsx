import Modal from "../common/Modal";
import ConfirmDialog from "../common/ConfirmDialog";
import TransactionForm from "./TransactionForm";
import { useTransactions } from "../../hooks/useTransactions";
import { useToast } from "../../context/ToastContext";

// Renders the add/edit modal and delete confirmation for a page.
export default function TransactionModals({ editor, fixedType }) {
  const { add, update, remove } = useTransactions();
  const toast = useToast();
  const { editing, deleting } = editor;

  const handleSubmit = (data) => {
    try {
      if (editing.transaction) {
        update(editing.transaction.id, data);
        toast.success("Transaction updated.");
      } else {
        add(data);
        toast.success(`${data.type === "income" ? "Income" : "Expense"} added.`);
      }
      editor.closeEditor();
    } catch {
      toast.error("Could not save. Browser storage may be full or blocked.");
    }
  };

  const handleDelete = () => {
    remove(deleting.id);
    toast.success("Transaction deleted.");
    editor.closeDelete();
  };

  const type = editing?.transaction?.type || editing?.preset?.type || fixedType;
  const heading = editing?.transaction
    ? "Edit transaction"
    : type === "income"
    ? "Add income"
    : type === "expense"
    ? "Add expense"
    : "Add transaction";

  return (
    <>
      {editing && (
        <Modal title={heading} onClose={editor.closeEditor}>
          <TransactionForm
            initial={editing.transaction}
            defaultType={editing.preset?.type}
            fixedType={fixedType}
            onSubmit={handleSubmit}
            onCancel={editor.closeEditor}
          />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          message={`Delete "${deleting.title}"? This will update your dashboard, budget and reports.`}
          onConfirm={handleDelete}
          onCancel={editor.closeDelete}
        />
      )}
    </>
  );
}
