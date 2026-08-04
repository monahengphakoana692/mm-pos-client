import { Boxes, TriangleAlert, CircleX, Wallet, Zap, Turtle } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import SimpleBarChart from "./components/SimpleBarChart";
import { products, inventoryValuation, fastMovingProducts, slowMovingProducts, stockMovements, formatCurrency, formatDate, buildInventoryItems } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerReports.css";

export default function InventoryReportsPage() {
  const inventory = buildInventoryItems(products);
  const lowStock = inventory.filter((item) => item.stockStatus === "Low Stock");
  const outOfStock = inventory.filter((item) => item.stockStatus === "Out of Stock");
  const totalValue = inventory.reduce((sum, item) => sum + item.inventoryValue, 0);

  const summaryCards = [
    { label: "Total Products", value: String(inventory.length), icon: Boxes, accent: "#2563eb", bg: "#eff6ff" },
    { label: "Low Stock Items", value: String(lowStock.length), icon: TriangleAlert, accent: "#f59e0b", bg: "#fffbeb" },
    { label: "Out of Stock", value: String(outOfStock.length), icon: CircleX, accent: "#ef4444", bg: "#fef2f2" },
    { label: "Stock Valuation", value: formatCurrency(totalValue), icon: Wallet, accent: "#10b981", bg: "#ecfdf5" }
  ];

  return (
    <>
      <ManagerPageHeader
        title="Inventory Reports"
        subtitle="Review stock valuation, movement and product turnover."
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
              <h3>Stock Valuation by Category</h3>
              <p>Inventory value distribution by category</p>
            </div>
          </div>
          <SimpleBarChart data={inventoryValuation} height={230} color="#8b5cf6" formatValue={formatCurrency} />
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
          <SimpleBarChart data={fastMovingProducts} height={230} color="#10b981" />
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
                {stockMovements.slice(0, 6).map((movement) => (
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
                {slowMovingProducts.map((item) => (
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
