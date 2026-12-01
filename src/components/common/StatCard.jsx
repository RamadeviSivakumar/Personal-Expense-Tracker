// Summary card used on Dashboard and module pages.
// tone: primary | success | danger | warning
export default function StatCard({ title, value, sub, icon: Icon, tone = "primary" }) {
  return (
    <div className="card stat-card">
      <div className="stat-top">
        <span className="stat-title">{title}</span>
        {Icon && (
          <span className={`stat-icon tone-bg-${tone}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
