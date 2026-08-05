import { useEffect, useMemo, useState } from "react";
import { Plus, Eye, Trash2 } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { purchaseStatuses, formatCurrency, formatDate, type Purchase, type Supplier, type Product } from "./mockData";
import { getPurchases, createPurchase, getSuppliers, getProducts } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerPurchases.css";

type PurchaseLine = { productId: string; quantity: string; unitPrice: string };

type PurchaseForm = {
  supplierId: string;
  paymentStatus: string;
  notes: string;
  items: PurchaseLine[];
};

const emptyForm: PurchaseForm = {
  supplierId: "",
  paymentStatus: "Pending",
  notes: "",
  items: [{ productId: "", quantity: "1", unitPrice: "" }]
};

const numericId = (value: string): number => Number(value.replace(/\D/g, "")) || 0;

export default function ManagerPurchasesPage() {
  const toast = useToast();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliersList, setSuppliersList] = useState<Supplier[]>([]);
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PurchaseForm>(emptyForm);
  const [viewing, setViewing] = useState<Purchase | null>(null);

  useEffect(() => {
    Promise.all([getPurchases(), getSuppliers(), getProducts()])
      .then(([purchaseData, supplierData, productData]) => {
        setPurchases(purchaseData);
        setSuppliersList(supplierData);
        setProductsList(productData);
      })
      .catch(() => setLoadError("Unable to load purchases. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return purchases.filter((purchase) => {
      if (query && !`${purchase.id} ${purchase.supplier} ${purchase.receivedBy}`.toLowerCase().includes(query)) return false;
      if (statusFilter !== "all" && purchase.paymentStatus !== statusFilter) return false;
      return true;
    });
  }, [purchases, search, statusFilter]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  const openCreate = () => {
    setForm(emptyForm);
    setFormOpen(true);
  };

  const updateLine = (index: number, patch: Partial<PurchaseLine>) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    }));
  };

  const addLine = () => {
    setForm((current) => ({ ...current, items: [...current.items, { productId: "", quantity: "1", unitPrice: "" }] }));
  };

  const removeLine = (index: number) => {
    setForm((current) => ({ ...current, items: current.items.filter((_, i) => i !== index) }));
  };

  const lineTotal = (line: PurchaseLine): number => (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);

  const formTotal = form.items.reduce((sum, line) => sum + lineTotal(line), 0);

  const savePurchase = async () => {
    const supplierId = numericId(form.supplierId);
    if (!form.supplierId) {
      toast.show("Please select a supplier.", "error");
      return;
    }
    if (form.items.length === 0 || form.items.some((item) => !item.productId)) {
      toast.show("Add at least one item with a product selected.", "error");
      return;
    }
    if (form.items.some((item) => Number(item.quantity) <= 0 || Number(item.unitPrice) < 0)) {
      toast.show("Enter a valid quantity and unit price for each item.", "error");
      return;
    }
    setSaving(true);
    try {
      await createPurchase({
        supplierId,
        paymentStatus: form.paymentStatus === "Paid" ? "PAID" : form.paymentStatus === "Partially Paid" ? "PARTIAL" : form.paymentStatus === "Cancelled" ? "CANCELLED" : "PENDING",
        notes: form.notes.trim() || undefined,
        items: form.items.map((item) => ({
          productId: numericId(item.productId),
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice)
        }))
      });
      toast.show("Purchase recorded successfully.");
      setFormOpen(false);
      const data = await getPurchases();
      setPurchases(data);
    } catch {
      toast.show("Failed to record purchase. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Purchases"
        subtitle="Record stock purchases made from suppliers."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={openCreate}>
            <Plus size={16} />
            New Purchase
          </button>
        }
      />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by purchase number, supplier or staff..."
        onReset={resetFilters}
      >
        <select className="m-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All payment statuses</option>
          {purchaseStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading purchases...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Purchase Number</th>
                <th>Supplier</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment Status</th>
                <th>Received By</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            {!loading && (
              <tbody>
                {filtered.map((purchase) => (
                  <tr key={purchase.id}>
                    <td className="m-cell-strong">{purchase.id}</td>
                    <td>{purchase.supplier}</td>
                    <td>{purchase.items}</td>
                    <td className="m-cell-money">{formatCurrency(purchase.total)}</td>
                    <td><ManagerStatusBadge status={purchase.paymentStatus} /></td>
                    <td>{purchase.receivedBy}</td>
                    <td className="m-cell-muted">{formatDate(purchase.date)}</td>
                    <td className="m-table-actions">
                      <button type="button" className="m-icon-btn" title="View" onClick={() => setViewing(purchase)}>
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No purchases found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{loading ? "Loading..." : `${filtered.length} purchase(s) shown`}</span>
        </div>
      </div>

      {viewing && (
        <ManagerModal
          title={`Purchase Details — ${viewing.id}`}
          onClose={() => setViewing(null)}
          footer={<button type="button" className="m-btn m-btn--primary" onClick={() => setViewing(null)}>Close</button>}
        >
          <div className="m-info-grid">
            <div className="m-info-item"><span>Purchase Number</span><strong>{viewing.id}</strong></div>
            <div className="m-info-item"><span>Supplier</span><strong>{viewing.supplier}</strong></div>
            <div className="m-info-item"><span>Items</span><strong>{viewing.items}</strong></div>
            <div className="m-info-item"><span>Total</span><strong>{formatCurrency(viewing.total)}</strong></div>
            <div className="m-info-item"><span>Payment Status</span><strong><ManagerStatusBadge status={viewing.paymentStatus} /></strong></div>
            <div className="m-info-item"><span>Received By</span><strong>{viewing.receivedBy}</strong></div>
            <div className="m-info-item m-info-item--full"><span>Date</span><strong>{formatDate(viewing.date)}</strong></div>
          </div>
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title="New Purchase"
          onClose={() => setFormOpen(false)}
          size="lg"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={savePurchase} disabled={saving}>Record Purchase</button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="purchase-supplier">Supplier</label>
              <select id="purchase-supplier" className="m-select-input" value={form.supplierId} onChange={(event) => setForm({ ...form, supplierId: event.target.value })}>
                <option value="">Select a supplier</option>
                {suppliersList.filter((supplier) => supplier.status === "Active").map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                ))}
              </select>
            </div>
            <div className="m-field m-field--full">
              <label>Items</label>
              {form.items.map((item, index) => (
                <div key={index} className="purchase-line">
                  <select
                    className="m-select-input"
                    value={item.productId}
                    onChange={(event) => updateLine(index, { productId: event.target.value })}
                  >
                    <option value="">Select a product</option>
                    {productsList.map((product) => (
                      <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                    ))}
                  </select>
                  <input
                    className="m-input"
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) => updateLine(index, { quantity: event.target.value })}
                    placeholder="Qty"
                  />
                  <input
                    className="m-input"
                    type="number"
                    min="0"
                    value={item.unitPrice}
                    onChange={(event) => updateLine(index, { unitPrice: event.target.value })}
                    placeholder="Unit price"
                  />
                  <span className="purchase-line-total">{formatCurrency(lineTotal(item))}</span>
                  <button type="button" className="m-icon-btn m-icon-btn--danger" title="Remove item" onClick={() => removeLine(index)} disabled={form.items.length === 1}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={addLine}>
                <Plus size={14} />
                Add Item
              </button>
            </div>
            <div className="m-field">
              <label htmlFor="purchase-status">Payment status</label>
              <select id="purchase-status" className="m-select-input" value={form.paymentStatus} onChange={(event) => setForm({ ...form, paymentStatus: event.target.value })}>
                {purchaseStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div className="m-field">
              <label>Total amount</label>
              <div className="m-input m-input--static">{formatCurrency(formTotal)}</div>
            </div>
            <div className="m-field m-field--full">
              <label htmlFor="purchase-notes">Notes (optional)</label>
              <textarea id="purchase-notes" className="m-textarea" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Delivery note, reference number..." />
            </div>
          </div>
        </ManagerModal>
      )}
    </>
  );
}
