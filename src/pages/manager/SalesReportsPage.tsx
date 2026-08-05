import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CalendarRange, CalendarCheck, Trophy, Download, Printer } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import SimpleBarChart from "./components/SimpleBarChart";
import { formatCurrency, type ChartDatum } from "./mockData";
import { getSalesReport } from "../../services/managerApi";
import { downloadCsv, downloadExcel, printHtml, stamp } from "../../services/exportUtils";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

const rangeStart = (range: string): Date | null => {
  const now = new Date();
  if (range === "today") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === "week") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    start.setDate(start.getDate() - 6);
    return start;
  }
  if (range === "year") return new Date(now.getFullYear(), 0, 1);
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

export default function SalesReportsPage() {
  const [dateRange, setDateRange] = useState("month");
  const [cashierFilter, setCashierFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [data, setData] = useState<{
    summary: { salesToday: number; salesThisWeek: number; salesThisMonth: number };
    salesByCashier: ChartDatum[];
    salesByPaymentMethod: ChartDatum[];
    topSellingProducts: ChartDatum[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const start = rangeStart(dateRange);
    getSalesReport(start ? { startDate: start.toISOString() } : undefined)
      .then(setData)
      .catch(() => setError("Unable to load sales report."));
  }, [dateRange]);

  const cashiers = useMemo(() => data?.salesByCashier.map((point) => point.label) ?? [], [data]);
  const methods = useMemo(() => data?.salesByPaymentMethod.map((point) => point.label) ?? [], [data]);

  const filteredCashiers = useMemo(
    () => (data?.salesByCashier ?? []).filter((point) => cashierFilter === "all" || point.label === cashierFilter),
    [data, cashierFilter]
  );
  const filteredMethods = useMemo(
    () => (data?.salesByPaymentMethod ?? []).filter((point) => methodFilter === "all" || point.label === methodFilter),
    [data, methodFilter]
  );

  const summaryCards = data
    ? [
        { label: "Daily Sales", value: formatCurrency(data.summary.salesToday), icon: CalendarDays, accent: "#2563eb", bg: "#eff6ff" },
        { label: "Weekly Sales", value: formatCurrency(data.summary.salesThisWeek), icon: CalendarRange, accent: "#10b981", bg: "#ecfdf5" },
        { label: "Monthly Sales", value: formatCurrency(data.summary.salesThisMonth), icon: CalendarCheck, accent: "#f59e0b", bg: "#fffbeb" }
      ]
    : [];

  const buildRows = (): Array<Array<string | number>> => {
    const byCashier = (filteredCashiers ?? []).map((point) => [point.label, point.value] as Array<string | number>);
    const byMethod = (filteredMethods ?? []).map((point) => [point.label, point.value] as Array<string | number>);
    const topProducts = (data?.topSellingProducts ?? []).map((point, index) => [index + 1, point.label, point.value] as Array<string | number>);
    return [
      ["Metric", "Value"],
      ["Daily Sales", data ? formatCurrency(data.summary.salesToday) : ""],
      ["Weekly Sales", data ? formatCurrency(data.summary.salesThisWeek) : ""],
      ["Monthly Sales", data ? formatCurrency(data.summary.salesThisMonth) : ""],
      [],
      ["Sales by Cashier", "Value"],
      ...byCashier,
      [],
      ["Sales by Payment Method", "Value"],
      ...byMethod,
      [],
      ["Rank", "Product", "Units"],
      ...topProducts
    ];
  };

  const handleExport = () => {
    downloadCsv(`sales-report-${stamp()}.csv`, buildRows());
  };

  const handleExportExcel = () => {
    downloadExcel(`sales-report-${stamp()}.xls`, buildRows());
  };

  const handlePrint = () => {
    const byCashierRows = (filteredCashiers ?? [])
      .map((point) => `<tr><td>${point.label}</td><td>${formatCurrency(point.value)}</td></tr>`)
      .join("");
    const byMethodRows = (filteredMethods ?? [])
      .map((point) => `<tr><td>${point.label}</td><td>${formatCurrency(point.value)}</td></tr>`)
      .join("");
    const topRows = (data?.topSellingProducts ?? [])
      .map((point, index) => `<tr><td>#${index + 1}</td><td>${point.label}</td><td>${point.value}</td></tr>`)
      .join("");
    printHtml(
      "Sales Report",
      `<h1>Sales Report</h1>
<p>Period: ${dateRange}</p>
<p>Generated: ${stamp()}</p>
<table><thead><tr><th>Metric</th><th>Value</th></tr></thead>
<tbody><tr><td>Daily Sales</td><td>${data ? formatCurrency(data.summary.salesToday) : "—"}</td></tr>
<tr><td>Weekly Sales</td><td>${data ? formatCurrency(data.summary.salesThisWeek) : "—"}</td></tr>
<tr><td>Monthly Sales</td><td>${data ? formatCurrency(data.summary.salesThisMonth) : "—"}</td></tr></tbody></table>
<h2>Sales by Cashier</h2>
<table><thead><tr><th>Cashier</th><th>Value</th></tr></thead><tbody>${byCashierRows}</tbody></table>
<h2>Sales by Payment Method</h2>
<table><thead><tr><th>Method</th><th>Value</th></tr></thead><tbody>${byMethodRows}</tbody></table>
<h2>Top Selling Products</h2>
<table><thead><tr><th>Rank</th><th>Product</th><th>Units</th></tr></thead><tbody>${topRows}</tbody></table>`
    );
  };

  return (
    <>
      <ManagerPageHeader
        title="Sales Reports"
        subtitle="Analyse sales performance across daily, weekly and monthly periods."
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

      <ManagerFilterBar search="" onSearchChange={() => undefined} searchPlaceholder="Sales reports do not use search">
        <select className="m-select" value={dateRange} onChange={(event) => setDateRange(event.target.value)}>
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="month">This month</option>
          <option value="year">This year</option>
        </select>
        <select className="m-select" value={cashierFilter} onChange={(event) => setCashierFilter(event.target.value)}>
          <option value="all">All cashiers</option>
          {cashiers.map((cashier) => (
            <option key={cashier} value={cashier}>{cashier}</option>
          ))}
        </select>
        <select className="m-select" value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)}>
          <option value="all">All payment methods</option>
          {methods.map((method) => (
            <option key={method} value={method}>{method}</option>
          ))}
        </select>
      </ManagerFilterBar>

      {error && <div className="m-empty">{error}</div>}
      {!data && !error && <div className="m-state">Loading sales report...</div>}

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
          <SimpleBarChart data={filteredCashiers} height={230} color="#2563eb" formatValue={formatCurrency} />
        </article>

        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Sales by Payment Method</h3>
              <p>Distribution of sales value by method</p>
            </div>
          </div>
          <SimpleBarChart data={filteredMethods} height={230} color="#10b981" formatValue={formatCurrency} />
        </article>
      </div>

      <article className="m-card report-card">
        <div className="m-card-header">
          <div>
            <h3>Top Selling Products</h3>
            <p>Highest selling products this period</p>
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
                <th>Units Sold</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {(data?.topSellingProducts ?? []).map((product, index) => {
                const total = data?.topSellingProducts.reduce((sum, item) => sum + item.value, 0) || 1;
                return (
                  <tr key={product.label}>
                    <td>#{index + 1}</td>
                    <td className="m-cell-strong">{product.label}</td>
                    <td className="m-cell-money">{product.value}</td>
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
