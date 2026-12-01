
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
  X,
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

const linkClass = ({ isActive }) =>
  isActive ? "nav-link active" : "nav-link";

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate("/login", { replace: true });
  };

  const handleNavigation = () => {
    onClose?.();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand-row">
          <h2 className="brand">
            <Wallet size={22} />
            <span>Expense Tracker</span>
          </h2>

          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <nav aria-label="Main navigation">
          <div className="nav-section">Main menu</div>

          {MAIN_MENU.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={linkClass}
              title={name}
              onClick={handleNavigation}
            >
              <Icon size={19} />
              <span>{name}</span>
            </NavLink>
          ))}

          <div className="nav-section">Preferences</div>

          <NavLink
            to="/settings"
            className={linkClass}
            title="Settings"
            onClick={handleNavigation}
          >
            <SettingsIcon size={19} />
            <span>Settings</span>
          </NavLink>

          <button
            type="button"
            className="nav-link nav-button"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </nav>
      </aside>
    </>
  );
}
