import { Link } from "react-router-dom";
import { Calculator, ChartNoAxesCombined, Plus } from "lucide-react";
import Button from "../common/Button";

// Shortcut buttons shown under the dashboard title.
export default function QuickActions({ onAddIncome, onAddExpense }) {
  return (
    <div className="quick-actions">
      <Button icon={Plus} onClick={onAddIncome}>
        Add income
      </Button>
      <Button variant="secondary" icon={Plus} onClick={onAddExpense}>
        Add expense
      </Button>
      <Link className="btn btn-ghost" to="/daily-budget">
        <Calculator size={16} /> Daily budget
      </Link>
      <Link className="btn btn-ghost" to="/reports">
        <ChartNoAxesCombined size={16} /> Reports
      </Link>
    </div>
  );
}
