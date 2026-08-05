import { useEffect, useState } from "react";
import { Users, UserPlus, Trophy, Receipt, Download, Printer } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import { formatCurrency, formatNumber } from "./mockData";
import { getCustomerReport } from "../../services/managerApi";
import { downloadCsv, downloadExcel, printHtml, stamp } from "../../services/exportUtils";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

type ReportData = {
  totalCustomers: number;
  newCustomersThisMonth: number;
  customersWithBalance: number;
  outstandingTotal: number;
  topCustomers: Array<{ name: string; purchases: number; totalSpent: number }>;
  customersWithOutstanding: Array<{ name: string; balance: number }>;
};

export default function CustomerReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCustomerReport()
      .then(setData)
      .catch(() => setError("Unable to load customer report."));
  }, []);

  const summaryCards = data
    ? [
        { label: "Total Customers", value: formatNumber(data.totalCustomers), icon: Users, accent: "#2563eb", bg: "#eff6ff" },
        { label: "New Customers (Month)", value: String(data.newCustomersThisMonth), icon: UserPlus, accent: "#10b981", bg: "#ecfdf5" },
        { label: "Customers with Balances", value: String(data.customersWithBalance), icon: Receipt, accent: "#f59e0b", bg: "#fffbeb" },
        { label: "Outstanding Total", value: formatCurrency(data.outstandingTotal), icon: Receipt, accent: "#ef4444", bg: "#fef2f2" }
      ]
    : [];

  const buildRows = (): Array<Array<string | number>> => [
    ["Metric", "Value"],
    ["Total Customers", data ? data.totalCustomers : ""],
    ["New Customers This Month", data ? data.newCustomersThisMonth : ""],
    ["Customers with Balances", data ? data.customersWithBalance : ""],
    ["Outstanding Total", data ? formatCurrency(data.outstandingTotal) : ""],
    [],
    ["Top Customers"],
    ["Rank", "Customer", "Purchases", "Total Spent"],
    ...(data?.topCustomers ?? []).map((customer, index) => [index + 1, customer.name, customer.purchases, customer.totalSpent] as Array<string | number>),
    [],
    ["Customers with Outstanding Balances"],
    ["Customer", "Outstanding Balance"],
    ...(data?.customersWithOutstanding ?? []).map((customer) => [customer.name, customer.balance] as Array<string | number>)
  ];

  const handleExport = () => {
    downloadCsv(`customer-report-${stamp()}.csv`, buildRows());
  };

  const handleExportExcel = () => {
    downloadExcel(`customer-report-${stamp()}.xls`, buildRows());
  };

  const handlePrint = () => {
    const topRows = (data?.topCustomers ?? [])
      .map((customer, index) => `<tr><td>#${index + 1}</td><td>${customer.name}</td><td>${customer.purchases}</td><td>${formatCurrency(customer.totalSpent)}</td></tr>`)
      .join("");
    const balanceRows = (data?.customersWithOutstanding ?? [])
      .map((customer) => `<tr><td>${customer.name}</td><td>${formatCurrency(customer.balance)}</td></tr>`)
      .join("");
    printHtml(
      "Customer Report",
      `<h1>Customer Report</h1>
<p>Generated: ${stamp()}</p>
<table><thead><tr><th>Metric</th><th>Value</th></tr></thead>
<tbody><tr><td>Total Customers</td><td>${data ? formatNumber(data.totalCustomers) : "—"}</td></tr>
<tr><td>New Customers This Month</td><td>${data ? data.newCustomersThisMonth : "—"}</td></tr>
<tr><td>Customers with Balances</td><td>${data ? data.customersWithBalance : "—"}</td></tr>
<tr><td>Outstanding Total</td><td>${data ? formatCurrency(data.outstandingTotal) : "—"}</td></tr></tbody></table>
<h2>Top Customers</h2>
<table><thead><tr><th>Rank</th><th>Customer</th><th>Purchases</th><th>Total Spent</th></tr></thead><tbody>${topRows}</tbody></table>
<h2>Customers with Outstanding Balances</h2>
<table><thead><tr><th>Customer</th><th>Outstanding Balance</th></tr></thead><tbody>${balanceRows}</tbody></table>`
    );
  };

  return (
    <>
      <ManagerPageHeader
        title="Customer Reports"
        subtitle="Understand customer behaviour, value and outstanding balances."
        actions={
          <>
            <button type="button" className="m-btn m-btn--outline" onClick={handleExport}>
              <Download size={16} />
              Export CSV
            </button>
            <button type="button" className="m-btn m-btn--outline" onClick={handleExportExcel}>
              <Download size={16} />
              Export Excel
            </button>
            <button type="button" className="m-btn m-btn--outline" onClick={handlePrint}>
              <Printer size={16} />
              Print
            </button>
          </>
        }
      />

      {error && <div className="m-empty">{error}</div>}
      {!data && !error && <div className="m-state">Loading customer report...</div>}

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
              <h3>Customer Snapshot</h3>
              <p>Registered customers and recent signups</p>
            </div>
          </div>
          <div className="m-detail-rows">
            <div className="m-detail-row"><span>Total Registered</span><span>{data ? formatNumber(data.totalCustomers) : "—"}</span></div>
            <div className="m-detail-row"><span>New This Month</span><span>{data ? data.newCustomersThisMonth : "—"}</span></div>
            <div className="m-detail-row"><span>Accounts with Balance</span><span>{data ? data.customersWithBalance : "—"}</span></div>
            <div className="m-detail-row"><span>Outstanding Total</span><span>{data ? formatCurrency(data.outstandingTotal) : "—"}</span></div>
          </div>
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
                {(data?.topCustomers ?? []).map((customer, index) => (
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
              {(data?.customersWithOutstanding ?? []).map((customer) => (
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
