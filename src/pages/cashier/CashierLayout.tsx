import { Outlet, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../layouts/Dashboard.css";
import "./cashier.css";

export default function CashierLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">M&amp;M</div>
          <div>
            <h2>M&amp;M HOME</h2>
            <span>Collection Management</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/cashier"
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/cashier/customers"
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            View Customers
          </NavLink>
        </nav>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="header-overline">Cashier Console</p>
            <h1>Operational summary</h1>
            <p className="header-text">Monitor transactions, payments, and daily metrics.</p>
          </div>
          <div className="header-status header-profile">
            <div className="profile-badge">
              <div className="profile-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.418 0-8 1.79-8 4v2h16v-2c0-2.21-3.582-4-8-4Z" />
                </svg>
              </div>
              <div>
                <div className="profile-name">{user?.username || "Cashier"}</div>
                <div className="profile-role">{user?.roleName || "Cashier"}</div>
              </div>
            </div>
            <button className="profile-logout" onClick={() => logout()}>Logout</button>
          </div>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
