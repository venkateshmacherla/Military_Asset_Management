import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", roles: ["ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"] },
  { to: "/purchases", label: "Purchases", roles: ["ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"] },
  { to: "/transfers", label: "Transfers", roles: ["ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"] },
  { to: "/assignments", label: "Assignments", roles: ["ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"] },
  { to: "/audit-logs", label: "Audit Trail", roles: ["ADMIN"] },
];

const Header = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  return (
    <header className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div>
          <h1 className="text-xl font-bold">Military Asset Management</h1>
          <p className="text-sm text-slate-300">Asset Management System</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-semibold">{user?.username || "User"}</p>
            <p className="text-xs text-slate-300">{user?.role || "User"}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200"
          >
            Logout
          </button>
        </div>
      </div>

      <nav className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl gap-1 px-6">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-4 py-3 text-sm font-medium transition border-b-2 ${
                  isActive
                    ? "border-white text-white"
                    : "border-transparent text-slate-400 hover:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
};

export default Header;
