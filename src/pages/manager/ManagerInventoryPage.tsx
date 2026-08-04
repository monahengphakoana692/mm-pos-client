import { useMemo, useState } from "react";
import { Boxes, TriangleAlert, CircleX, Wallet, SlidersHorizontal, ArrowLeftRight, History } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { products, categories, stockMovements, formatCurrency, formatDate, buildInventoryItems, type InventoryItem } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerInventory.css";

export default function ManagerInventoryPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [adjusting, setAdjusting] = useState<InventoryItem | null>(null);
  const [transferring, setTransferring] = useState<InventoryItem | null>(null);
  const [viewingMovements, setViewingMovements] = useState(false);
  const [adjustValue, setAdjustValue] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferQty, setTransferQty] = useState("");

  const inventory = useMemo(() => buildInventoryItems(products), []);

  const summary = useMemo(() => {
    const low = inventory.filter((item) => item.stockStatus === "Low Stock").length;
    const out = inventory.filter((item) => item.stockStatus === "Out of Stock").length;
    const value = inventory.reduce((sum, item) => sum + item.inventoryValue, 0);
    return { total: inventory.length, low, out, value };
  }, [inventory]);

  const summaryCards = [
    { label: "Total Products", value: String(summary.total), icon: Boxes, accent: "#2563eb", bg: "#eff6ff" },
    { label: "Low Stock", value: String(summary.low), icon: TriangleAlert, accent: "#f59e0b", bg: "#fffbeb" },
    { label: "Out of Stock", value: String(summary.out), icon: CircleX, accent: "#ef4444", bg: "#fef2f2" },
    { label: "Total Inventory Value", value: formatCurrency(summary.value), icon: Wallet, accent: "#10b981", bg: "#ecfdf5" }
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inventory.filter((item) => {
      if (query && !`${item.name} ${item.sku}`.toLowerCase().includes(query)) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (stockFilter !== "all" && item.stockStatus !== stockFilter) return false;
      return true;
    });
  }, [inventory, search, categoryFilter, stockFilter]);

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStockFilter("all");
  };

  const openAdjust = (item: InventoryItem) => {
    setAdjusting(item);
    setAdjustValue(String(item.stock));
  };

  const openTransfer = (item: InventoryItem) => {
    setTransferring(item);
    setTransferQty("1");
  };

  const saveAdjustment = () => {
    const value = Number(adjustValue);
    if (!adjusting || Number.isNaN(value)) {
      toast.show("Enter a valid stock count.", "error");
      return;
    }
    toast.show(`Stock adjustment saved for ${adjusting.name}. New count: ${value}.`);
    setAdjusting(null);
  };

  const saveTransfer = () => {
    if (!transferring) return;
    if (!transferTo.trim()) {
      toast.show("Select a destination location.", "error");
      return;
    }
    toast.show(`Transferred ${transferQty} unit(s) of ${transferring.name} to ${transferTo}.`);
    setTransferring(null);
  };

  return (
    <>
      <ManagerPageHeader
        title="Stock / Inventory"
        subtitle="Monitor stock levels, inventory value and product availability."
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

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by product or SKU..."
        onReset={resetFilters}
      >
        <select className="m-select" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.name}>{category.name}</option>
          ))}
        </select>
        <select className="m-select" value={stockFilter} onChange={(event) => setStockFilter(event.target.value)}>
          <option value="all">All stock statuses</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
        <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={() => setViewingMovements(true)}>
          <History size={14} />
          View Movement History
        </button>
      </ManagerFilterBar>

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Minimum Stock</th>
                <th>Stock Status</th>
                <th>Cost Price</th>
                <th>Inventory Value</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="m-cell-strong">{item.name}</td>
                  <td>{item.sku}</td>
                  <td>{item.category}</td>
                  <td>{item.stock}</td>
                  <td>{item.minStock}</td>
                  <td><ManagerStatusBadge status={item.stockStatus} /></td>
                  <td className="m-cell-money">{formatCurrency(item.costPrice)}</td>
                  <td className="m-cell-money">{formatCurrency(item.inventoryValue)}</td>
                  <td className="m-cell-muted">{formatDate(item.lastUpdated)}</td>
                  <td className="m-table-actions">
                    <div className="inventory-actions">
                      <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={() => openAdjust(item)}>
                        <SlidersHorizontal size={14} />
                        Adjust
                      </button>
                      <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={() => openTransfer(item)}>
                        <ArrowLeftRight size={14} />
                        Transfer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No inventory items found matching your filters.</p>
          </div>
        )}
      </div>

      {adjusting && (
        <ManagerModal
          title={`Stock Adjustment — ${adjusting.name}`}
          onClose={() => setAdjusting(null)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setAdjusting(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveAdjustment}>Save Adjustment</button>
            </>
          }
        >
          <div className="m-detail-rows" style={{ marginBottom: "1rem" }}>
            <div className="m-detail-row"><span>Current Stock</span><span>{adjusting.stock}</span></div>
            <div className="m-detail-row"><span>Minimum Stock</span><span>{adjusting.minStock}</span></div>
          </div>
          <div className="m-field">
            <label htmlFor="adjust-value">New stock count</label>
            <input id="adjust-value" className="m-input" type="number" value={adjustValue} onChange={(event) => setAdjustValue(event.target.value)} />
          </div>
          <p className="m-note">Stock adjustments will be connected to the backend later. For now this is UI only.</p>
        </ManagerModal>
      )}

      {transferring && (
        <ManagerModal
          title={`Stock Transfer — ${transferring.name}`}
          onClose={() => setTransferring(null)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setTransferring(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveTransfer}>Transfer Stock</button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field">
              <label htmlFor="transfer-qty">Quantity</label>
              <input id="transfer-qty" className="m-input" type="number" min="1" value={transferQty} onChange={(event) => setTransferQty(event.target.value)} />
            </div>
            <div className="m-field">
              <label htmlFor="transfer-to">Destination</label>
              <select id="transfer-to" className="m-select-input" value={transferTo} onChange={(event) => setTransferTo(event.target.value)}>
                <option value="">Select location</option>
                <option value="Main Store">Main Store</option>
                <option value="Warehouse">Warehouse</option>
                <option value="Branch 2">Branch 2</option>
              </select>
            </div>
          </div>
          <p className="m-note">Stock transfers will be connected to the backend later. For now this is UI only.</p>
        </ManagerModal>
      )}

      {viewingMovements && (
        <ManagerModal
          title="Stock Movement History"
          onClose={() => setViewingMovements(false)}
          size="lg"
          footer={
            <button type="button" className="m-btn m-btn--primary" onClick={() => setViewingMovements(false)}>Close</button>
          }
        >
          <div className="m-table-scroll">
            <table className="m-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>User</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stockMovements.map((movement) => (
                  <tr key={movement.id}>
                    <td className="m-cell-strong">{movement.id}</td>
                    <td>{movement.product}</td>
                    <td>{movement.type}</td>
                    <td className={movement.quantity < 0 ? "movement-qty movement-qty--out" : "movement-qty"}>{movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}</td>
                    <td>{movement.user}</td>
                    <td className="m-cell-muted">{formatDate(movement.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ManagerModal>
      )}
    </>
  );
}
