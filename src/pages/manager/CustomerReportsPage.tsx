import { Users, UserPlus, Trophy, Receipt } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import SimpleBarChart from "./components/SimpleBarChart";
import { customerReportsData, formatCurrency, formatNumber } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

const newCustomersTrend = [
  { label: "Mar", value: 22 },
  { label: "Apr", value: 27 },
  { label: "May", value: 31 },
  { label: "Jun", value: 29 },
  { label: "Jul", value: 35 },
  { label: "Aug", value: 38 }
];

export default function CustomerReportsPage() {
  const summaryCards = [
    { label: "Total Customers", value: formatNumber(customerReportsData.totalCustomers), icon: Users, accent: "#2563eb", bg: "#eff6ff" },
    { label: "New Customers (Month)", value: String(customerReportsData.newCustomersThisMonth), icon: UserPlus, accent: "#10b981", bg: "#ecfdf5" },
    { label: "Customers with Balances", value: String(customerReportsData.customersWithBalance), icon: Receipt, accent: "#f59e0b", bg: "#fffbeb" },
    { label: "Outstanding Total", value: formatCurrency(customerReportsData.outstandingTotal), icon: Receipt, accent: "#ef4444", bg: "#fef2f2" }
  ];

  return (
    <>
      <ManagerPageHeader
        title="Customer Reports"
        subtitle="Understand customer behaviour, value and outstanding balances."
      />

      <div className="m-grid m-grid--4">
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
              <h3>New Customers</h3>
              <p>New customer registrations by month</p>
            </div>
          </div>
          <SimpleBarChart data={newCustomersTrend} height={230} color="#10b981" />
        </article>

        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Top Customers</h3>
              <p>Customers with the highest lifetime value</p>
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
                  <th>Customer</th>
                  <th>Purchases</th>
                  <th>Total Spent</th>
                </tr>
              </thead>
              <tbody>
                {customerReportsData.topCustomers.map((customer, index) => (
                  <tr key={customer.name}>
                    <td>#{index + 1}</td>
                    <td className="m-cell-strong">{customer.name}</td>
                    <td>{customer.purchases}</td>
                    <td className="m-cell-money">{formatCurrency(customer.totalSpent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>

      <article className="m-card report-card">
        <div className="m-card-header">
          <div>
            <h3>Customers with Outstanding Balances</h3>
            <p>Accounts with unpaid balances that need collection attention</p>
          </div>
        </div>
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Outstanding Balance</th>
              </tr>
            </thead>
            <tbody>
              {customerReportsData.customersWithOutstanding.map((customer) => (
                <tr key={customer.name}>
                  <td className="m-cell-strong">{customer.name}</td>
                  <td className="m-cell-money">{formatCurrency(customer.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}
