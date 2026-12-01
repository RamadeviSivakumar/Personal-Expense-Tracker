import { NavLink, useNavigate } from "react-router-dom";
import {
  Banknote,
  Calculator,
  ChartNoAxesCombined,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Receipt,
  Settings as SettingsIcon,
  ArrowLeftRight,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const MAIN_MENU = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { name: "Income", path: "/income", icon: Banknote },
  { name: "Expenses", path: "/expenses", icon: Receipt },
  { name: "Savings", path: "/savings", icon: PiggyBank },
  { name: "Daily Budget", path: "/daily-budget", icon: Calculator },
  { name: "Reports", path: "/reports", icon: ChartNoAxesCombined },
];

const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <h2 className="brand">
        <Wallet size={22} />
        <span>Expense Tracker</span>
      </h2>

      <nav aria-label="Main navigation">
        <div className="nav-section">Main menu</div>
        {MAIN_MENU.map(({ name, path, icon: Icon }) => (
          <NavLink key={path} to={path} className={linkClass} title={name}>
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}

        <div className="nav-section">Preferences</div>
        <NavLink to="/settings" className={linkClass} title="Settings">
          <SettingsIcon size={19} />
          <span>Settings</span>
        </NavLink>
        <button type="button" className="nav-link nav-button" onClick={handleLogout} title="Logout">
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}
