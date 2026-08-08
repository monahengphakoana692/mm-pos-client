import { useState } from "react";
import { useLocation, NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  ShoppingCart,
  Package,
  Wallet,
  Users,
  UserPlus,
  Boxes,
  Folder,
  PlusCircle,
  PackagePlus,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
  type LucideIcon
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ToastProvider } from "../manager/components/ToastContext";
import "../manager/css/ManagerLayout.css";
import "../manager/css/ManagerShared.css";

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
    items: [{ to: "/cashier/", label: "Dashboard", icon: LayoutDashboard }]
  },
  {
    title: "Sales",
    items: [
      { to: "/cashier/capture-sales", label: "Capture Sales", icon: Receipt },
      { to: "/cashier/orders", label: "New Order", icon: ShoppingCart },
      { to: "/cashier/view-orders", label: "View Orders", icon: Package },
      { to: "/cashier/payments", label: "Payments", icon: Wallet }
    ]
  },
  {
    title: "Customers",
    items: [
      { to: "/cashier/customers", label: "View Customers", icon: Users },
      { to: "/cashier/register-customer", label: "Register Customer", icon: UserPlus }
    ]
  },
  {
    title: "Laybys",
    items: [
      { to: "/cashier/layby", label: "New Layby", icon: PackagePlus },
      { to: "/cashier/view-laybys", label: "View Laybys", icon: Package }
    ]
  },
  {
    title: "Inventory",
    items: [
      { to: "/cashier/view-products", label: "View Products", icon: Boxes },
      { to: "/cashier/view-categories", label: "View Categories", icon: Folder },
      { to: "/cashier/add-category", label: "Add Category", icon: PlusCircle },
      { to: "/cashier/add-product", label: "Add Product", icon: PackagePlus }
    ]
  }
];

const headerByPath: Record<string, { title: string; subtitle: string }> = {
  "/cashier/": { title: "Dashboard", subtitle: "Real-time overview of today's register activity." },
  "/cashier/capture-sales": { title: "Capture Sales", subtitle: "Process a new sale at the register." },
  "/cashier/orders": { title: "New Order", subtitle: "Create a customer order." },
  "/cashier/view-orders": { title: "View Orders", subtitle: "Review all customer orders." },
  "/cashier/payments": { title: "Payments", subtitle: "Record and review payments." },
  "/cashier/customers": { title: "Customers", subtitle: "Browse the customer directory." },
  "/cashier/register-customer": { title: "Register Customer", subtitle: "Add a new customer record." },
  "/cashier/layby": { title: "New Layby", subtitle: "Create a layby agreement." },
  "/cashier/view-laybys": { title: "View Laybys", subtitle: "Monitor all layby agreements." },
  "/cashier/view-categories": { title: "Categories", subtitle: "Browse product categories." },
  "/cashier/view-products": { title: "Products", subtitle: "Browse the full product catalogue." },
  "/cashier/add-category": { title: "Add Category", subtitle: "Create a new product category." },
  "/cashier/add-product": { title: "Add Product", subtitle: "Add a new product to the catalogue." }
};

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function CashierLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const header = headerByPath[location.pathname] ?? {
    title: "Cashier Console",
    subtitle: "Register operations for the MM POS business."
  };

  const displayName = user?.username || "Cashier";
  const displayRole = user?.roleName || "Cashier";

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
            <span>Cashier Console</span>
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
                  end={item.to === "/cashier/"}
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
