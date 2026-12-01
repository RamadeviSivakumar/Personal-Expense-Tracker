import { useId } from "react";

// Labelled input with an inline error / hint. Extra props go to the <input>
// (or <textarea> when `multiline` is set); className goes to the wrapper.
export default function Input({ label, error, hint, className = "", multiline = false, ...rest }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const Tag = multiline ? "textarea" : "input";
  return (
    <div className={`field ${error ? "has-error" : ""} ${className}`.trim()}>
      {label && <label htmlFor={id}>{label}</label>}
      <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
      {error ? (
        <span className="field-error" id={`${id}-error`} role="alert">
          {error}
        </span>
      ) : (
        hint && (
          <span className="field-hint" id={`${id}-hint`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}
