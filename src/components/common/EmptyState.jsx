// Friendly placeholder when a list has nothing to show.
export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state">
      {Icon && (
        <div className="empty-icon">
          <Icon size={24} />
        </div>
      )}
      <h4>{title}</h4>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}
