import { DollarSign, CircleDollarSign, PiggyBank, Landmark, Receipt } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import { monthlyRevenue, monthlyExpenses, financialReportData, formatCurrency } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

const revenueChartData = monthlyRevenue.map((item) => ({ label: item.label, value: item.value }));
const expensesChartData = monthlyExpenses.map((item) => ({ label: item.label, value: item.value }));

export default function FinancialReportsPage() {
  const summaryCards = [
    { label: "Revenue", value: formatCurrency(financialReportData.revenue), icon: DollarSign, accent: "#2563eb", bg: "#eff6ff" },
    { label: "Expenses", value: formatCurrency(financialReportData.expenses), icon: CircleDollarSign, accent: "#ef4444", bg: "#fef2f2" },
    { label: "Gross Profit", value: formatCurrency(financialReportData.grossProfit), icon: PiggyBank, accent: "#10b981", bg: "#ecfdf5" },
    { label: "Net Profit", value: formatCurrency(financialReportData.netProfit), icon: Landmark, accent: "#8b5cf6", bg: "#f5f3ff" },
    { label: "Outstanding Receivables", value: formatCurrency(financialReportData.outstandingReceivables), icon: Receipt, accent: "#f59e0b", bg: "#fffbeb" }
  ];

  return (
    <>
      <ManagerPageHeader
        title="Financial Reports"
        subtitle="Track revenue, expenses, profitability and receivables."
      />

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
              const maxRevenue = Math.max(...revenueChartData.map((entry) => entry.value));
              const maxExpense = Math.max(...expensesChartData.map((entry) => entry.value));
              const expense = expensesChartData[index];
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
                {financialReportData.expenseBreakdown.map((expense) => (
                  <tr key={expense.category}>
                    <td><ManagerStatusBadge status={expense.category} /></td>
                    <td className="m-cell-money">{formatCurrency(expense.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="report-profit" style={{ marginTop: "1rem" }}>
            <span>Net Profit (Revenue - Expenses)</span>
            <strong>{formatCurrency(financialReportData.revenue - financialReportData.expenses)}</strong>
          </div>
        </article>
      </div>
    </>
  );
}
