import { useEffect, useMemo, useState } from "react";
import { Boxes, TriangleAlert, CircleX, Wallet, SlidersHorizontal, History } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { formatCurrency, formatDate, type InventoryItem, type Category } from "./mockData";
import { getInventory, getCategories, getStockMovements, adjustStock, type StockMovementEntry } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerInventory.css";

export default function ManagerInventoryPage() {
  const toast = useToast();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [movements, setMovements] = useState<StockMovementEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [adjusting, setAdjusting] = useState<InventoryItem | null>(null);
  const [viewingMovements, setViewingMovements] = useState(false);
  const [adjustValue, setAdjustValue] = useState("");
  const [adjustReason, setAdjustReason] = useState("");

  useEffect(() => {
    Promise.all([getInventory(), getCategories()])
      .then(([inventoryData, categoryData]) => {
        setInventory(inventoryData);
        setCategoriesList(categoryData);
      })
      .catch(() => setLoadError("Unable to load inventory. Please try again."))
      .finally(() => setLoading(false));
  }, []);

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
    setAdjustReason("");
  };

  const openMovements = async () => {
    setViewingMovements(true);
    setMovements([]);
    try {
      const data = await getStockMovements();
      setMovements(data);
    } catch {
      toast.show("Unable to load stock movements.", "error");
    }
  };

  const saveAdjustment = async () => {
    const value = Number(adjustValue);
    if (!adjusting || Number.isNaN(value)) {
      toast.show("Enter a valid stock count.", "error");
      return;
    }
    const delta = value - adjusting.stock;
    if (delta === 0) {
      toast.show("No change to stock count.", "info");
      return;
    }
    setSaving(true);
    try {
      await adjustStock(adjusting.id, delta, adjustReason.trim() || undefined);
      toast.show(`Stock adjustment saved for ${adjusting.name}. New count: ${value}.`);
      setAdjusting(null);
      const data = await getInventory();
      setInventory(data);
    } catch {
      toast.show("Failed to save stock adjustment. Please try again.", "error");
    } finally {
      setSaving(false);
    }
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
          {categoriesList.map((category) => (
            <option key={category.id} value={category.name}>{category.name}</option>
          ))}
        </select>
        <select className="m-select" value={stockFilter} onChange={(event) => setStockFilter(event.target.value)}>
          <option value="all">All stock statuses</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
        <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={openMovements}>
          <History size={14} />
          View Movement History
        </button>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading inventory...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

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
            {!loading && (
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
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        {!loading && filtered.length === 0 && (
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
              <button type="button" className="m-btn m-btn--primary" onClick={saveAdjustment} disabled={saving}>Save Adjustment</button>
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
          <div className="m-field">
            <label htmlFor="adjust-reason">Reason (optional)</label>
            <input id="adjust-reason" className="m-input" value={adjustReason} onChange={(event) => setAdjustReason(event.target.value)} placeholder="e.g. Stock take, damaged goods" />
          </div>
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
              {movements.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={6} className="m-empty">Loading movement history...</td>
                  </tr>
                </tbody>
              ) : (
                <tbody>
                  {movements.map((movement) => (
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
              )}
            </table>
          </div>
        </ManagerModal>
      )}
    </>
  );
}
