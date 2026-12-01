import { Loader2 } from "lucide-react";

export default function Loader({ label = "Loading…" }) {
  return (
    <div className="loader" role="status">
      <Loader2 size={26} className="spin" />
      <span>{label}</span>
    </div>
  );
}
