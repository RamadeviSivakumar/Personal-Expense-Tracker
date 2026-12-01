import { useId } from "react";

// options: [{ value, label }] or plain strings.
export default function Select({ label, options, error, hint, className = "", ...rest }) {
  const id = useId();
  return (
    <div className={`field ${error ? "has-error" : ""} ${className}`.trim()}>
      {label && <label htmlFor={id}>{label}</label>}
      <select id={id} aria-invalid={error ? true : undefined} {...rest}>
        {options.map((o) => {
          const option = typeof o === "string" ? { value: o, label: o } : o;
          return (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          );
        })}
      </select>
      {error ? (
        <span className="field-error" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </div>
  );
}
