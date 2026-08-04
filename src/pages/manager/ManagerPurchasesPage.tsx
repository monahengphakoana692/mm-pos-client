import { useMemo, useState } from "react";
import { Plus, Eye } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { purchases as initialPurchases, suppliers, purchaseStatuses, formatCurrency, formatDate, type Purchase } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerPurchases.css";

type PurchaseForm = {
  supplier: string;
  items: string;
  total: string;
  paymentStatus: string;
};

const emptyForm: PurchaseForm = { supplier: "", items: "1", total: "", paymentStatus: "Pending" };

export default function ManagerPurchasesPage() {
  const toast = useToast();
  const [purchases, setPurchases] = useState<Purchase[]>(initialPurchases);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PurchaseForm>(emptyForm);
  const [viewing, setViewing] = useState<Purchase | null>(null);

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

  const createPurchase = () => {
    if (!form.supplier) {
      toast.show("Please select a supplier.", "error");
      return;
    }
    const newPurchase: Purchase = {
      id: `PUR-2608-${String(purchases.length + 1).padStart(2, "0")}`,
      supplier: form.supplier,
      items: Number(form.items) || 1,
      total: Number(form.total) || 0,
      paymentStatus: form.paymentStatus as Purchase["paymentStatus"],
      receivedBy: "Manager",
      date: "2026-08-04"
    };
    setPurchases((current) => [...current, newPurchase]);
    toast.show(`Purchase ${newPurchase.id} created.`);
    setFormOpen(false);
    setForm(emptyForm);
  };

  return (
    <>
      <ManagerPageHeader
        title="Purchases"
        subtitle="Record stock purchases made from suppliers."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={() => setFormOpen(true)}>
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
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No purchases found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} purchase(s) shown</span>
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
          <p className="m-note">Purchase line items and payments will be connected to the backend later.</p>
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title="New Purchase"
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={createPurchase}>Create Purchase</button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="purchase-supplier">Supplier</label>
              <select id="purchase-supplier" className="m-select-input" value={form.supplier} onChange={(event) => setForm({ ...form, supplier: event.target.value })}>
                <option value="">Select a supplier</option>
                {suppliers.filter((supplier) => supplier.status === "Active").map((supplier) => (
                  <option key={supplier.id} value={supplier.name}>{supplier.name}</option>
                ))}
              </select>
            </div>
            <div className="m-field">
              <label htmlFor="purchase-items">Number of items</label>
              <input id="purchase-items" className="m-input" type="number" min="1" value={form.items} onChange={(event) => setForm({ ...form, items: event.target.value })} />
            </div>
            <div className="m-field">
              <label htmlFor="purchase-total">Total amount</label>
              <input id="purchase-total" className="m-input" type="number" value={form.total} onChange={(event) => setForm({ ...form, total: event.target.value })} placeholder="0.00" />
            </div>
            <div className="m-field m-field--full">
              <label htmlFor="purchase-status">Payment status</label>
              <select id="purchase-status" className="m-select-input" value={form.paymentStatus} onChange={(event) => setForm({ ...form, paymentStatus: event.target.value })}>
                {purchaseStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="m-note">This creates the purchase in frontend state only. Backend integration will follow.</p>
        </ManagerModal>
      )}
    </>
  );
}
