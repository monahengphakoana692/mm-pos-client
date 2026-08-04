import { useState } from "react";
import { CalendarDays, CalendarRange, CalendarCheck, Trophy } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import SimpleBarChart from "./components/SimpleBarChart";
import { salesByCashier, salesByPaymentMethod, topSellingProducts, dashboardStats, formatCurrency } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

export default function SalesReportsPage() {
  const [dateRange, setDateRange] = useState("month");
  const [cashierFilter, setCashierFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const summaryCards = [
    { label: "Daily Sales", value: formatCurrency(dashboardStats.salesToday), icon: CalendarDays, accent: "#2563eb", bg: "#eff6ff" },
    { label: "Weekly Sales", value: formatCurrency(dashboardStats.salesThisWeek), icon: CalendarRange, accent: "#10b981", bg: "#ecfdf5" },
    { label: "Monthly Sales", value: formatCurrency(dashboardStats.salesThisMonth), icon: CalendarCheck, accent: "#f59e0b", bg: "#fffbeb" }
  ];

  return (
    <>
      <ManagerPageHeader
        title="Sales Reports"
        subtitle="Analyse sales performance across daily, weekly and monthly periods."
      />

      <ManagerFilterBar search="" onSearchChange={() => undefined} searchPlaceholder="Sales reports do not use search">
        <select className="m-select" value={dateRange} onChange={(event) => setDateRange(event.target.value)}>
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="month">This month</option>
          <option value="year">This year</option>
        </select>
        <select className="m-select" value={cashierFilter} onChange={(event) => setCashierFilter(event.target.value)}>
          <option value="all">All cashiers</option>
          <option value="John Motaung">John Motaung</option>
          <option value="Palesa Khumalo">Palesa Khumalo</option>
          <option value="Teboho Radebe">Teboho Radebe</option>
        </select>
        <select className="m-select" value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)}>
          <option value="all">All payment methods</option>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
          <option value="Mobile Money">Mobile Money</option>
          <option value="Bank Transfer">Bank Transfer</option>
        </select>
      </ManagerFilterBar>

      <div className="m-grid m-grid--3">
        {summaryCards.map((card) => (
          <article className="m-stat-card" key={card.label}>
            <div className="m-stat-top">
              <span className="m-stat-label">{card.label}</span>
              <span className="m-stat-icon" style={{ backgroundColor: card.bg, color: card.accent }}>
                <card.icon size={20} />
              </span>
            </div>
            <div className="m-stat-value">{card.value}</div>
          </article>
        ))}
      </div>

      <div className="report-grid">
        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Sales by Cashier</h3>
              <p>Distribution of sales value by cashier</p>
            </div>
          </div>
          <SimpleBarChart data={salesByCashier} height={230} color="#2563eb" formatValue={formatCurrency} />
        </article>

        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Sales by Payment Method</h3>
              <p>Distribution of sales value by method</p>
            </div>
          </div>
          <SimpleBarChart data={salesByPaymentMethod} height={230} color="#10b981" formatValue={formatCurrency} />
        </article>
      </div>

      <article className="m-card report-card">
        <div className="m-card-header">
          <div>
            <h3>Top Selling Products</h3>
            <p>Highest revenue generating products this period</p>
          </div>
          <span className="m-stat-icon" style={{ backgroundColor: "#fffbeb", color: "#f59e0b" }}>
            <Trophy size={20} />
          </span>
        </div>
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Sales Value</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {topSellingProducts.map((product, index) => {
                const total = topSellingProducts.reduce((sum, item) => sum + item.value, 0);
                return (
                  <tr key={product.label}>
                    <td>#{index + 1}</td>
                    <td className="m-cell-strong">{product.label}</td>
                    <td className="m-cell-money">{formatCurrency(product.value)}</td>
                    <td>
                      <div className="report-share">
                        <div className="report-share-track">
                          <div className="report-share-fill" style={{ width: `${(product.value / total) * 100}%` }} />
                        </div>
                        <span>{Math.round((product.value / total) * 100)}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}
