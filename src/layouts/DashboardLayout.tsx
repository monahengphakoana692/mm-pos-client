import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

type DashboardLayoutProps = {
  roleName: string;
  active: "admin" | "manager" | "cashier";
  sidebarSection?: ReactNode;
  children: ReactNode;
};

const navItems = [
  { id: "dashboard", label: "Dashboard", path: "/cashier" }
];

export default function DashboardLayout({ roleName, active, sidebarSection, children }: DashboardLayoutProps) {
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
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={`sidebar-link ${active === "cashier" ? "active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        {sidebarSection && <div className="sidebar-extra">{sidebarSection}</div>}
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="header-overline">Business Intelligence Console</p>
            <h1>{roleName}</h1>
            <p className="header-text">Welcome back — your workspace is ready for today&apos;s operations.</p>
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
            <button className="profile-logout" onClick={() => logout()}>
              Logout
            </button>
          </div>
        </header>

        <section className="dashboard-top-cards">
          <article className="dashboard-card">
            <p className="card-label">Cash Flow Today</p>
            <h2>M850.00</h2>
            <p className="card-note">Payments collected across till channels.</p>
          </article>

          <article className="dashboard-card">
            <p className="card-label">Expenses Today</p>
            <h2>M650.00</h2>
            <p className="card-note">Wages, fuel, and operational spend.</p>
          </article>

          <article className="dashboard-card">
            <p className="card-label">Outstanding Receivables</p>
            <h2>M15,100.00</h2>
            <p className="card-note">Active arrears pending collection.</p>
          </article>
        </section>

        <section className="dashboard-grid">
          {children}
        </section>
      </div>
    </div>
  );
}
