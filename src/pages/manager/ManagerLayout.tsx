import { useState } from "react";
import { useLocation, NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  ShoppingCart,
  Package,
  Wallet,
  Users,
  Boxes,
  Folder,
  Warehouse,
  Truck,
  ShoppingBag,
  CircleDollarSign,
  UserCheck,
  ChartPie,
  ChartBar,
  ChartLine,
  TrendingUp,
  Settings,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  type LucideIcon
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ToastProvider } from "./components/ToastContext";
import "./css/ManagerLayout.css";

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    title: "Main",
    items: [{ to: "/manager/dashboard", label: "Dashboard", icon: LayoutDashboard }]
  },
  {
    title: "Sales",
    items: [
      { to: "/manager/sales", label: "Sales", icon: Receipt },
      { to: "/manager/orders", label: "Orders", icon: ShoppingCart },
      { to: "/manager/laybys", label: "Laybys", icon: Package },
      { to: "/manager/payments", label: "Payments", icon: Wallet }
    ]
  },
  {
    title: "Customers",
    items: [{ to: "/manager/customers", label: "Customers", icon: Users }]
  },
  {
    title: "Inventory",
    items: [
      { to: "/manager/products", label: "Products", icon: Boxes },
      { to: "/manager/categories", label: "Categories", icon: Folder },
      { to: "/manager/inventory", label: "Stock / Inventory", icon: Warehouse }
    ]
  },
  {
    title: "Procurement",
    items: [
      { to: "/manager/suppliers", label: "Suppliers", icon: Truck },
      { to: "/manager/purchases", label: "Purchases", icon: ShoppingBag }
    ]
  },
  {
    title: "Finance",
    items: [{ to: "/manager/expenses", label: "Expenses", icon: CircleDollarSign }]
  },
  {
    title: "Staff",
    items: [{ to: "/manager/staff", label: "Staff / Users", icon: UserCheck }]
  },
  {
    title: "Reports",
    items: [
      { to: "/manager/reports/sales", label: "Sales Reports", icon: ChartPie },
      { to: "/manager/reports/inventory", label: "Inventory Reports", icon: ChartBar },
      { to: "/manager/reports/financial", label: "Financial Reports", icon: ChartLine },
      { to: "/manager/reports/customers", label: "Customer Reports", icon: TrendingUp }
    ]
  },
  {
    title: "System",
    items: [{ to: "/manager/settings", label: "Settings", icon: Settings }]
  }
];

const headerByPath: Record<string, { title: string; subtitle: string }> = {
  "/manager/dashboard": {
    title: "Dashboard",
    subtitle: "Real-time overview of business performance."
  },
  "/manager/sales": { title: "Sales Management", subtitle: "Review and monitor all sales transactions." },
  "/manager/orders": { title: "Orders", subtitle: "Track customer orders from creation to delivery." },
  "/manager/laybys": { title: "Laybys", subtitle: "Monitor all layby agreements and payments." },
  "/manager/payments": { title: "Payments", subtitle: "Review all payments received across channels." },
  "/manager/customers": { title: "Customers", subtitle: "Manage customer records and balances." },
  "/manager/products": { title: "Products", subtitle: "Manage your product catalogue and pricing." },
  "/manager/categories": { title: "Categories", subtitle: "Organise products into categories." },
  "/manager/inventory": { title: "Stock / Inventory", subtitle: "Monitor stock levels and inventory value." },
  "/manager/suppliers": { title: "Suppliers", subtitle: "Manage supplier accounts and balances." },
  "/manager/purchases": { title: "Purchases", subtitle: "Record stock purchases from suppliers." },
  "/manager/expenses": { title: "Expenses", subtitle: "Track and categorise business expenses." },
  "/manager/staff": { title: "Staff / Users", subtitle: "Manage staff accounts and access roles." },
  "/manager/reports/sales": { title: "Sales Reports", subtitle: "Analyse sales performance over time." },
  "/manager/reports/inventory": { title: "Inventory Reports", subtitle: "Review stock valuation and movements." },
  "/manager/reports/financial": { title: "Financial Reports", subtitle: "Track revenue, expenses and profitability." },
  "/manager/reports/customers": { title: "Customer Reports", subtitle: "Understand customer behaviour and value." },
  "/manager/settings": { title: "Settings", subtitle: "Configure business and system preferences." }
};

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ManagerLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const header = headerByPath[location.pathname] ?? {
    title: "Manager Console",
    subtitle: "Operational control for the MM POS business."
  };

  const displayName = user?.username || "Manager";
  const displayRole = user?.roleName || "Manager";

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
  };

  return (
    <div className={`manager-shell${collapsed ? " is-collapsed" : ""}`}>
      <aside className={`manager-sidebar${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-open" : ""}`}>
        <div className="manager-brand">
          <div className="manager-brand-logo">M&amp;M</div>
          <div className="manager-brand-text">
            <h2>MM POS</h2>
            <span>Manager Console</span>
          </div>
        </div>

        <nav className="manager-nav">
          {navSections.map((section) => (
            <div className="manager-nav-section" key={section.title}>
              <span className="manager-nav-title">{section.title}</span>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/manager/dashboard"}
                  className={({ isActive }) => `manager-nav-link${isActive ? " active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon size={18} />
                  <span className="manager-nav-label">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="manager-sidebar-bottom">
          <div className="manager-profile">
            <div className="manager-profile-avatar">{initials(displayName)}</div>
            <div className="manager-user-info">
              <div className="manager-user-name">{displayName}</div>
              <div className="manager-user-role">{displayRole}</div>
            </div>
          </div>
          <button type="button" className="manager-logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span className="manager-logout-label">Logout</span>
          </button>
        </div>

        <button
          type="button"
          className="manager-sidebar-toggle"
          onClick={() => setCollapsed((current) => !current)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </aside>

      {mobileOpen && <button type="button" className="manager-overlay" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <div className="manager-main">
        <header className="manager-header">
          <div className="manager-header-left">
            <button
              type="button"
              className="manager-mobile-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="manager-header-title">{header.title}</div>
              <div className="manager-header-subtitle">{header.subtitle}</div>
            </div>
          </div>

          <div className="manager-header-right">
            <div className="manager-header-search">
              <Search size={15} />
              <input type="text" placeholder="Quick search..." />
            </div>
            <button type="button" className="m-icon-btn manager-header-bell" aria-label="Notifications">
              <Bell size={18} />
              <span className="manager-bell-dot" />
            </button>
            <div className="manager-header-profile">
              <div className="manager-profile-avatar">{initials(displayName)}</div>
              <div>
                <div className="manager-header-profile-name">{displayName}</div>
                <div className="manager-header-profile-role">{displayRole}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="manager-content">
          <ToastProvider>
            <Outlet />
          </ToastProvider>
        </main>
      </div>
    </div>
  );
}
