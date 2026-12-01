import Modal from "./Modal";
import Button from "./Button";

// "Are you sure?" dialog for destructive actions.
export default function ConfirmDialog({
  title = "Confirm deletion",
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}) {
  return (
    <Modal title={title} size="sm" onClose={onCancel}>
      <p className="confirm-message">{message}</p>
      <div className="form-actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
