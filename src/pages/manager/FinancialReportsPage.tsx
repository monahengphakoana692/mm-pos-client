import { useEffect, useState } from "react";
import { DollarSign, CircleDollarSign, PiggyBank, Landmark, Receipt, Download, Printer } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import { formatCurrency, type ChartDatum } from "./mockData";
import { getFinancialReport } from "../../services/managerApi";
import { downloadCsv, downloadExcel, printHtml, stamp } from "../../services/exportUtils";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

type ReportData = {
  revenue: number;
  expenses: number;
  grossProfit: number;
  netProfit: number;
  outstandingReceivables: number;
  expenseBreakdown: Array<{ category: string; amount: number }>;
  monthlyRevenue: ChartDatum[];
  monthlyExpenses: ChartDatum[];
};

export default function FinancialReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getFinancialReport()
      .then(setData)
      .catch(() => setError("Unable to load financial report."));
  }, []);

  const revenueChartData = data?.monthlyRevenue ?? [];
  const expensesChartData = data?.monthlyExpenses ?? [];

  const summaryCards = data
    ? [
        { label: "Revenue", value: formatCurrency(data.revenue), icon: DollarSign, accent: "#2563eb", bg: "#eff6ff" },
        { label: "Expenses", value: formatCurrency(data.expenses), icon: CircleDollarSign, accent: "#ef4444", bg: "#fef2f2" },
        { label: "Gross Profit", value: formatCurrency(data.grossProfit), icon: PiggyBank, accent: "#10b981", bg: "#ecfdf5" },
        { label: "Net Profit", value: formatCurrency(data.netProfit), icon: Landmark, accent: "#8b5cf6", bg: "#f5f3ff" },
        { label: "Outstanding Receivables", value: formatCurrency(data.outstandingReceivables), icon: Receipt, accent: "#f59e0b", bg: "#fffbeb" }
      ]
    : [];

  const buildRows = (): Array<Array<string | number>> => {
    const monthlyRows = revenueChartData.map((item, index) => {
      const expense = expensesChartData[index] ?? { label: item.label, value: 0 };
      return [item.label, item.value, expense.value] as Array<string | number>;
    });
    return [
      ["Metric", "Value"],
      ["Revenue", data ? formatCurrency(data.revenue) : ""],
      ["Expenses", data ? formatCurrency(data.expenses) : ""],
      ["Gross Profit", data ? formatCurrency(data.grossProfit) : ""],
      ["Net Profit", data ? formatCurrency(data.netProfit) : ""],
      ["Outstanding Receivables", data ? formatCurrency(data.outstandingReceivables) : ""],
      [],
      ["Expense Breakdown"],
      ["Category", "Amount"],
      ...(data?.expenseBreakdown ?? []).map((expense) => [expense.category, expense.amount] as Array<string | number>),
      [],
      ["Monthly Revenue vs Expenses"],
      ["Month", "Revenue", "Expenses"],
      ...monthlyRows
    ];
  };

  const handleExport = () => {
    downloadCsv(`financial-report-${stamp()}.csv`, buildRows());
  };

  const handleExportExcel = () => {
    downloadExcel(`financial-report-${stamp()}.xls`, buildRows());
  };

  const handlePrint = () => {
    const expenseRows = (data?.expenseBreakdown ?? [])
      .map((expense) => `<tr><td>${expense.category}</td><td>${formatCurrency(expense.amount)}</td></tr>`)
      .join("");
    const monthlyRows = revenueChartData.map((item, index) => {
      const expense = expensesChartData[index] ?? { label: item.label, value: 0 };
      return `<tr><td>${item.label}</td><td>${formatCurrency(item.value)}</td><td>${formatCurrency(expense.value)}</td></tr>`;
    }).join("");
    printHtml(
      "Financial Report",
      `<h1>Financial Report</h1>
<p>Generated: ${stamp()}</p>
<table><thead><tr><th>Metric</th><th>Value</th></tr></thead>
<tbody><tr><td>Revenue</td><td>${data ? formatCurrency(data.revenue) : "—"}</td></tr>
<tr><td>Expenses</td><td>${data ? formatCurrency(data.expenses) : "—"}</td></tr>
<tr><td>Gross Profit</td><td>${data ? formatCurrency(data.grossProfit) : "—"}</td></tr>
<tr><td>Net Profit</td><td>${data ? formatCurrency(data.netProfit) : "—"}</td></tr>
<tr><td>Outstanding Receivables</td><td>${data ? formatCurrency(data.outstandingReceivables) : "—"}</td></tr></tbody></table>
<h2>Expense Breakdown</h2>
<table><thead><tr><th>Category</th><th>Amount</th></tr></thead><tbody>${expenseRows}</tbody></table>
<h2>Monthly Revenue vs Expenses</h2>
<table><thead><tr><th>Month</th><th>Revenue</th><th>Expenses</th></tr></thead><tbody>${monthlyRows}</tbody></table>`
    );
  };

  return (
    <>
      <ManagerPageHeader
        title="Financial Reports"
        subtitle="Track revenue, expenses, profitability and receivables."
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
      {!data && !error && <div className="m-state">Loading financial report...</div>}

      <div className="m-grid m-grid--5">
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
              <h3>Revenue vs Expenses</h3>
              <p>Monthly revenue and expense comparison</p>
            </div>
          </div>
          <div className="report-legend">
            <span className="report-legend-item"><span className="report-legend-dot" style={{ background: "#2563eb" }} />Revenue</span>
            <span className="report-legend-item"><span className="report-legend-dot" style={{ background: "#ef4444" }} />Expenses</span>
          </div>
          <div className="report-dual-chart">
            {revenueChartData.map((item, index) => {
              const maxRevenue = Math.max(...revenueChartData.map((entry) => entry.value), 1);
              const maxExpense = Math.max(...expensesChartData.map((entry) => entry.value), 1);
              const expense = expensesChartData[index] ?? { label: item.label, value: 0 };
              return (
                <div className="m-chart-col" key={item.label}>
                  <div className="report-dual-bars">
                    <div className="report-dual-bar" title={`Revenue: ${formatCurrency(item.value)}`} style={{ height: `${(item.value / maxRevenue) * 100}%`, background: "#2563eb" }} />
                    <div className="report-dual-bar" title={`Expenses: ${formatCurrency(expense.value)}`} style={{ height: `${(expense.value / maxExpense) * 100}%`, background: "#ef4444" }} />
                  </div>
                  <span className="m-chart-label">{item.label}</span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Expense Breakdown</h3>
              <p>This month's expenses by category</p>
            </div>
          </div>
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {(data?.expenseBreakdown ?? []).map((expense) => (
                  <tr key={expense.category}>
                    <td><ManagerStatusBadge status={expense.category} /></td>
                    <td className="m-cell-money">{formatCurrency(expense.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data && (
            <div className="report-profit" style={{ marginTop: "1rem" }}>
              <span>Net Profit (Revenue - Expenses)</span>
              <strong>{formatCurrency(data.revenue - data.expenses)}</strong>
            </div>
          )}
        </article>
      </div>
    </>
  );
}
