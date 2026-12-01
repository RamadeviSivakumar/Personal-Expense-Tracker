// value 0-100. tone: primary | success | warning | danger (auto from value when omitted)
export default function ProgressBar({ value, tone, label }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={`progress-fill ${tone ? `tone-${tone}` : ""}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
