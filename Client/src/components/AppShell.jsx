import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const adminLinks = [
  { to: "/admin", label: "Admin Home" },
  { to: "/transactions", label: "Transactions" },
  { to: "/reports", label: "Reports" },
  { to: "/maintenance", label: "Maintenance" },
];

const userLinks = [
  { to: "/user", label: "User Home" },
  { to: "/transactions", label: "Transactions" },
  { to: "/reports", label: "Reports" },
];

export default function AppShell({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === "admin" ? adminLinks : userLinks;

  const handleLogout = async () => {
    await logout();
    navigate("/login/user");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand-block">
            <p className="eyebrow">Library Management</p>
            <h1>{user?.role === "admin" ? "Admin Console" : "User Portal"}</h1>
            <p className="muted">{user?.name}</p>
          </div>
          <div className="sidebar-user-card">
            <span className="badge">{user?.role}</span>
            <p>{user?.email}</p>
          </div>
        </div>
        <nav className="nav-list">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
            >
              {link.label}
            </NavLink>
          ))}
          <button className="nav-item logout-btn" onClick={handleLogout}>
            Log Out
          </button>
        </nav>
      </aside>
      <main className="content">
        <header className="page-header">
          <p className="eyebrow">{title}</p>
          <h2>{subtitle}</h2>
        </header>
        {children}
      </main>
    </div>
  );
}
