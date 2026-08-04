import {
  DollarSign,
  ShoppingCart,
  Package,
  CircleDollarSign,
  TriangleAlert,
  Users,
  TrendingUp,
  Activity,
  PackageSearch
} from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import SimpleBarChart from "./components/SimpleBarChart";
import { buildInventoryItems, products, sales, activities, dashboardStats, salesTrend, formatCurrency, formatNumber, formatDate } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerDashboard.css";

const recentSales = sales.slice(0, 6);
const lowStockItems = buildInventoryItems(products)
  .filter((item) => item.stockStatus !== "In Stock")
  .slice(0, 6);

const statCards = [
  { key: "todaySales", label: "Today's Sales", value: formatCurrency(dashboardStats.todaySales), icon: DollarSign, accent: "#2563eb", bg: "#eff6ff", note: "Gross sales recorded today" },
  { key: "todayOrders", label: "Today's Orders", value: formatNumber(dashboardStats.todayOrders), icon: ShoppingCart, accent: "#f59e0b", bg: "#fffbeb", note: "Orders placed today" },
  { key: "activeLaybys", label: "Active Laybys", value: formatNumber(dashboardStats.activeLaybys), icon: Package, accent: "#10b981", bg: "#ecfdf5", note: "Laybys in progress" },
  { key: "receivables", label: "Outstanding Receivables", value: formatCurrency(dashboardStats.outstandingReceivables), icon: CircleDollarSign, accent: "#8b5cf6", bg: "#f5f3ff", note: "Customer balance due" },
  { key: "lowStock", label: "Low Stock Products", value: formatNumber(dashboardStats.lowStockProducts), icon: TriangleAlert, accent: "#ef4444", bg: "#fef2f2", note: "Need to reorder soon" },
  { key: "customers", label: "Total Customers", value: formatNumber(dashboardStats.totalCustomers), icon: Users, accent: "#14b8a6", bg: "#f0fdfa", note: "Registered customers" }
];

const overview = [
  { label: "Sales Today", value: formatCurrency(dashboardStats.salesToday), trend: "+12.4% vs yesterday", trendUp: true },
  { label: "Sales This Week", value: formatCurrency(dashboardStats.salesThisWeek), trend: "+8.1% vs last week", trendUp: true },
  { label: "Sales This Month", value: formatCurrency(dashboardStats.salesThisMonth), trend: "+5.1% vs last month", trendUp: true }
];

const activityIcon: Record<string, { icon: typeof Activity; color: string; bg: string }> = {
  sale: { icon: ShoppingCart, color: "#2563eb", bg: "#eff6ff" },
  stock: { icon: PackageSearch, color: "#f59e0b", bg: "#fffbeb" },
  price: { icon: DollarSign, color: "#8b5cf6", bg: "#f5f3ff" },
  customer: { icon: Users, color: "#10b981", bg: "#ecfdf5" },
  layby: { icon: Package, color: "#14b8a6", bg: "#f0fdfa" },
  staff: { icon: Activity, color: "#ef4444", bg: "#fef2f2" }
};

export default function ManagerDashboardPage() {
  return (
    <>
      <ManagerPageHeader
        title="Business Dashboard"
        subtitle="A live summary of sales, inventory, receivables and customer activity."
      />

      <div className="m-grid m-grid--stats">
        {statCards.map((card) => (
          <article className={`m-stat-card m-stat-card--accent m-stat-card--${card.key === "todaySales" ? "blue" : card.key === "todayOrders" ? "amber" : card.key === "activeLaybys" ? "emerald" : card.key === "receivables" ? "violet" : card.key === "lowStock" ? "red" : "teal"}`} key={card.key}>
            <div className="m-stat-top">
              <span className="m-stat-label">{card.label}</span>
              <span className="m-stat-icon" style={{ backgroundColor: card.bg, color: card.accent }}>
                <card.icon size={20} />
              </span>
            </div>
            <div className="m-stat-value">{card.value}</div>
            <span className="m-stat-note">{card.note}</span>
          </article>
        ))}
      </div>

      <div className="m-grid m-grid--3">
        {overview.map((item) => (
          <article className="m-stat-card" key={item.label}>
            <div className="m-stat-top">
              <span className="m-stat-label">{item.label}</span>
              <span className={`m-trend m-trend--${item.trendUp ? "up" : "down"}`}>
                <TrendingUp size={14} />
                {item.trend}
              </span>
            </div>
            <div className="m-stat-value">{item.value}</div>
          </article>
        ))}
      </div>

      <div className="dashboard-grid m-grid--2">
        <article className="m-card dashboard-sales-chart">
          <div className="m-card-header">
            <div>
              <h3>Sales Trend</h3>
              <p>Daily sales for the last 14 days</p>
            </div>
          </div>
          <SimpleBarChart data={salesTrend} height={240} formatValue={formatCurrency} />
        </article>

        <article className="m-card dashboard-activity">
          <div className="m-card-header">
            <div>
              <h3>Recent Activity</h3>
              <p>Latest events across the business</p>
            </div>
          </div>
          <div className="m-activity-list">
            {activities.map((item) => {
              const meta = activityIcon[item.type] ?? activityIcon.sale;
              return (
                <div className="m-activity-item" key={item.id}>
                  <span className="m-activity-dot" style={{ backgroundColor: meta.bg, color: meta.color }}>
                    <meta.icon size={16} />
                  </span>
                  <div>
                    <div className="m-activity-text">{item.text}</div>
                    <div className="m-activity-time">{item.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      <div className="m-table-wrap">
        <div className="dashboard-table-header">
          <h3>Recent Sales</h3>
          <span className="m-cell-muted">Latest transactions</span>
        </div>
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Cashier</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map((sale) => (
                <tr key={sale.id}>
                  <td className="m-cell-strong">{sale.id}</td>
                  <td>{sale.customer}</td>
                  <td>{sale.cashier}</td>
                  <td className="m-cell-money">{formatCurrency(sale.total)}</td>
                  <td>{sale.paymentMethod}</td>
                  <td><ManagerStatusBadge status={sale.status} /></td>
                  <td className="m-cell-muted">{formatDate(sale.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="m-table-wrap">
        <div className="dashboard-table-header">
          <h3>Low Stock Alerts</h3>
          <span className="m-cell-muted">Products approaching minimum levels</span>
        </div>
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Current Stock</th>
                <th>Minimum Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map((item) => (
                <tr key={item.id}>
                  <td className="m-cell-strong">{item.name}</td>
                  <td>{item.sku}</td>
                  <td>{item.stock}</td>
                  <td>{item.minStock}</td>
                  <td><ManagerStatusBadge status={item.stockStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
