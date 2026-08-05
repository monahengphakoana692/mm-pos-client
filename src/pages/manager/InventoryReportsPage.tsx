import { useEffect, useMemo, useState } from "react";
import { Boxes, TriangleAlert, CircleX, Wallet, Zap, Turtle, Download, Printer } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import SimpleBarChart from "./components/SimpleBarChart";
import { formatCurrency, formatDate, type InventoryItem, type ChartDatum, type StockStatus } from "./mockData";
import { getInventoryReport, type StockMovementEntry } from "../../services/managerApi";
import { downloadCsv, downloadExcel, printHtml, stamp } from "../../services/exportUtils";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

type ReportData = {
  summary: { totalProducts: number; totalStock: number; lowStockItems: number; outOfStockItems: number; totalValue: number };
  inventory: InventoryItem[];
  inventoryValuation: ChartDatum[];
  fastMovingProducts: ChartDatum[];
  slowMoving: Array<{ product: string; stock: number; daysInStock: number }>;
  stockMovements: StockMovementEntry[];
};

const byStatus = (items: InventoryItem[], status: StockStatus): InventoryItem[] =>
  items.filter((item) => item.stockStatus === status);

export default function InventoryReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getInventoryReport()
      .then(setData)
      .catch(() => setError("Unable to load inventory report."));
  }, []);

  const inventory = data?.inventory ?? [];
  const lowStock = useMemo(() => byStatus(inventory, "Low Stock"), [inventory]);
  const outOfStock = useMemo(() => byStatus(inventory, "Out of Stock"), [inventory]);

  const summaryCards = data
    ? [
        { label: "Total Products", value: String(data.summary.totalProducts), icon: Boxes, accent: "#2563eb", bg: "#eff6ff" },
        { label: "Low Stock Items", value: String(data.summary.lowStockItems), icon: TriangleAlert, accent: "#f59e0b", bg: "#fffbeb" },
        { label: "Out of Stock", value: String(data.summary.outOfStockItems), icon: CircleX, accent: "#ef4444", bg: "#fef2f2" },
        { label: "Stock Valuation", value: formatCurrency(data.summary.totalValue), icon: Wallet, accent: "#10b981", bg: "#ecfdf5" }
      ]
    : [];

  const buildRows = (): Array<Array<string | number>> => [
    ["Metric", "Value"],
    ["Total Products", data ? data.summary.totalProducts : ""],
    ["Total Stock", data ? data.summary.totalStock : ""],
    ["Low Stock Items", data ? data.summary.lowStockItems : ""],
    ["Out of Stock Items", data ? data.summary.outOfStockItems : ""],
    ["Stock Valuation", data ? formatCurrency(data.summary.totalValue) : ""],
    [],
    ["Low Stock Report"],
    ["Product", "Current", "Minimum", "Status"],
    ...lowStock.map((item) => [item.name, item.stock, item.minStock, item.stockStatus] as Array<string | number>),
    [],
    ["Out of Stock Report"],
    ["Product", "SKU", "Status"],
    ...outOfStock.map((item) => [item.name, item.sku, item.stockStatus] as Array<string | number>),
    [],
    ["Stock Movements"],
    ["Product", "Type", "Quantity", "Date"],
    ...(data?.stockMovements ?? []).map((movement) => [movement.product, movement.type, movement.quantity, formatDate(movement.date)] as Array<string | number>)
  ];

  const handleExport = () => {
    downloadCsv(`inventory-report-${stamp()}.csv`, buildRows());
  };

  const handleExportExcel = () => {
    downloadExcel(`inventory-report-${stamp()}.xls`, buildRows());
  };

  const handlePrint = () => {
    const lowRows = lowStock.map((item) => `<tr><td>${item.name}</td><td>${item.stock}</td><td>${item.minStock}</td><td>${item.stockStatus}</td></tr>`).join("");
    const outRows = outOfStock.map((item) => `<tr><td>${item.name}</td><td>${item.sku}</td><td>${item.stockStatus}</td></tr>`).join("");
    const moveRows = (data?.stockMovements ?? []).map((movement) => `<tr><td>${movement.product}</td><td>${movement.type}</td><td>${movement.quantity}</td><td>${formatDate(movement.date)}</td></tr>`).join("");
    printHtml(
      "Inventory Report",
      `<h1>Inventory Report</h1>
<p>Generated: ${stamp()}</p>
<table><thead><tr><th>Metric</th><th>Value</th></tr></thead>
<tbody><tr><td>Total Products</td><td>${data ? data.summary.totalProducts : "—"}</td></tr>
<tr><td>Total Stock</td><td>${data ? data.summary.totalStock : "—"}</td></tr>
<tr><td>Low Stock Items</td><td>${data ? data.summary.lowStockItems : "—"}</td></tr>
<tr><td>Out of Stock Items</td><td>${data ? data.summary.outOfStockItems : "—"}</td></tr>
<tr><td>Stock Valuation</td><td>${data ? formatCurrency(data.summary.totalValue) : "—"}</td></tr></tbody></table>
<h2>Low Stock Report</h2>
<table><thead><tr><th>Product</th><th>Current</th><th>Minimum</th><th>Status</th></tr></thead><tbody>${lowRows}</tbody></table>
<h2>Out of Stock Report</h2>
<table><thead><tr><th>Product</th><th>SKU</th><th>Status</th></tr></thead><tbody>${outRows}</tbody></table>
<h2>Stock Movement Report</h2>
<table><thead><tr><th>Product</th><th>Type</th><th>Quantity</th><th>Date</th></tr></thead><tbody>${moveRows}</tbody></table>`
    );
  };

  return (
    <>
      <ManagerPageHeader
        title="Inventory Reports"
        subtitle="Review stock valuation, movement and product turnover."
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
      {!data && !error && <div className="m-state">Loading inventory report...</div>}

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
              <h3>Stock Valuation by Category</h3>
              <p>Inventory value distribution by category</p>
            </div>
          </div>
          <SimpleBarChart data={data?.inventoryValuation ?? []} height={230} color="#8b5cf6" formatValue={formatCurrency} />
        </article>

        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Fast Moving Products</h3>
              <p>Units sold in the current period</p>
            </div>
            <span className="m-stat-icon" style={{ backgroundColor: "#ecfdf5", color: "#10b981" }}>
              <Zap size={20} />
            </span>
          </div>
          <SimpleBarChart data={data?.fastMovingProducts ?? []} height={230} color="#10b981" />
        </article>
      </div>

      <div className="report-grid report-grid--1fr">
        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Low Stock Report</h3>
              <p>Products at or below their minimum stock level</p>
            </div>
          </div>
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Current</th>
                  <th>Minimum</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((item) => (
                  <tr key={item.id}>
                    <td className="m-cell-strong">{item.name}</td>
                    <td>{item.stock}</td>
                    <td>{item.minStock}</td>
                    <td><ManagerStatusBadge status={item.stockStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {lowStock.length === 0 && <div className="m-empty-state"><p>No low stock items.</p></div>}
        </article>

        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Out of Stock Report</h3>
              <p>Products currently unavailable for sale</p>
            </div>
          </div>
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {outOfStock.map((item) => (
                  <tr key={item.id}>
                    <td className="m-cell-strong">{item.name}</td>
                    <td>{item.sku}</td>
                    <td><ManagerStatusBadge status={item.stockStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {outOfStock.length === 0 && <div className="m-empty-state"><p>No out of stock items.</p></div>}
        </article>
      </div>

      <div className="report-grid report-grid--1fr">
        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Stock Movement Report</h3>
              <p>Recent stock movements and adjustments</p>
            </div>
          </div>
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {(data?.stockMovements ?? []).slice(0, 6).map((movement) => (
                  <tr key={movement.id}>
                    <td className="m-cell-strong">{movement.product}</td>
                    <td>{movement.type}</td>
                    <td className={movement.quantity < 0 ? "movement-qty movement-qty--out" : "movement-qty"}>{movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}</td>
                    <td className="m-cell-muted">{formatDate(movement.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="m-card report-card">
          <div className="m-card-header">
            <div>
              <h3>Slow Moving Products</h3>
              <p>Products with low turnover and long shelf life</p>
            </div>
            <span className="m-stat-icon" style={{ backgroundColor: "#fef2f2", color: "#ef4444" }}>
              <Turtle size={20} />
            </span>
          </div>
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                  <th>Days in Stock</th>
                </tr>
              </thead>
              <tbody>
                {(data?.slowMoving ?? []).map((item) => (
                  <tr key={item.product}>
                    <td className="m-cell-strong">{item.product}</td>
                    <td>{item.stock}</td>
                    <td>{item.daysInStock} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </>
  );
}
