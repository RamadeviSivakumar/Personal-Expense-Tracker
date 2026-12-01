import { Loader2 } from "lucide-react";

// variant: primary | secondary | danger | ghost
export default function Button({
  variant = "primary",
  icon: Icon,
  loading = false,
  type = "button",
  className = "",
  disabled,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="spin" /> : Icon && <Icon size={16} />}
      {children}
    </button>
  );
}
