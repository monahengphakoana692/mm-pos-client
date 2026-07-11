import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import "./Dashboard.css";

type DashboardLayoutProps = {
  roleName: string;
  active: "admin" | "manager" | "cashier";
  sidebarSection?: ReactNode;
  children: ReactNode;
};

const navItems = [
  { id: "admin", label: "Executive Dashboard", path: "/admin" },
  { id: "manager", label: "Operations Console", path: "/manager" },
  { id: "cashier", label: "Cashier Terminal", path: "/cashier" }
];

export default function DashboardLayout({ roleName, active, sidebarSection, children }: DashboardLayoutProps) {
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
              className={`sidebar-link ${item.id === active ? "active" : ""}`}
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
          <div className="header-status">
            <span className="status-pill status-pill--online">SYSTEM ONLINE</span>
            <span>2026-06-17 13:03:09</span>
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
