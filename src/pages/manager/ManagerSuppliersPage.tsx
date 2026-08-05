import { useEffect, useMemo, useState } from "react";
import { Plus, Eye, Pencil, Trash2, Truck } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { formatCurrency, formatDate, type Supplier, type Purchase } from "./mockData";
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier, getPurchases } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerSuppliers.css";

type SupplierForm = {
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  status: "Active" | "Inactive";
};

const emptyForm: SupplierForm = { name: "", contactPerson: "", phone: "", email: "", status: "Active" };

export default function ManagerSuppliersPage() {
  const toast = useToast();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<Supplier | null>(null);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<SupplierForm>(emptyForm);
  const [deleting, setDeleting] = useState<Supplier | null>(null);
  const [supplierPurchases, setSupplierPurchases] = useState<Purchase[]>([]);
  const [purchasesLoading, setPurchasesLoading] = useState(false);
  const [purchasesError, setPurchasesError] = useState<string | null>(null);

  useEffect(() => {
    getSuppliers()
      .then(setSuppliers)
      .catch(() => setLoadError("Unable to load suppliers. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return suppliers.filter((supplier) => {
      if (query && !`${supplier.name} ${supplier.contactPerson} ${supplier.email} ${supplier.phone}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [suppliers, search]);

  const openView = async (supplier: Supplier) => {
    setViewing(supplier);
    setSupplierPurchases([]);
    setPurchasesError(null);
    setPurchasesLoading(true);
    try {
      const all = await getPurchases();
      setSupplierPurchases(all.filter((purchase) => purchase.supplier === supplier.name));
    } catch {
      setPurchasesError("Unable to load purchase history.");
    } finally {
      setPurchasesLoading(false);
    }
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (supplier: Supplier) => {
    setEditing(supplier);
    setForm({ name: supplier.name, contactPerson: supplier.contactPerson, phone: supplier.phone, email: supplier.email, status: supplier.status });
    setFormOpen(true);
  };

  const saveSupplier = async () => {
    if (!form.name.trim()) {
      toast.show("Supplier name is required.", "error");
      return;
    }
    if (!form.phone.trim()) {
      toast.show("Supplier phone is required.", "error");
      return;
    }
    const name = form.name.trim();
    const duplicate = suppliers.some(
      (supplier) => supplier.name.toLowerCase() === name.toLowerCase() && supplier.id !== editing?.id
    );
    if (duplicate) {
      toast.show(`A supplier named "${name}" already exists.`, "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateSupplier(editing.id, {
          name,
          contactPerson: form.contactPerson.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          status: form.status === "Active"
        });
        toast.show(`Supplier ${form.name} updated.`);
      } else {
        await createSupplier({
          name: form.name.trim(),
          contactPerson: form.contactPerson.trim(),
          phone: form.phone.trim(),
          email: form.email.trim()
        });
        toast.show(`Supplier ${form.name} added.`);
      }
      setFormOpen(false);
      const data = await getSuppliers();
      setSuppliers(data);
    } catch {
      toast.show("Failed to save supplier. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await deleteSupplier(deleting.id);
      toast.show(`Supplier ${deleting.name} deleted.`);
      setDeleting(null);
      const data = await getSuppliers();
      setSuppliers(data);
    } catch {
      toast.show("Failed to delete supplier. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Suppliers"
        subtitle="Manage supplier accounts, contact details and balances."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={openAdd}>
            <Plus size={16} />
            Add Supplier
          </button>
        }
      />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by supplier, contact or email..."
      />

      {loading && <div className="m-state">Loading suppliers...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Supplier Name</th>
                <th>Contact Person</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Total Purchases</th>
                <th>Outstanding Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            {!loading && (
              <tbody>
                {filtered.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>
                      <div className="m-user-cell">
                        <span className="m-avatar supplier-avatar"><Truck size={15} /></span>
                        <span className="m-user-cell-name">{supplier.name}</span>
                      </div>
                    </td>
                    <td>{supplier.contactPerson}</td>
                    <td>{supplier.phone}</td>
                    <td className="m-cell-muted">{supplier.email}</td>
                    <td>{supplier.totalPurchases}</td>
                    <td className="m-cell-money">{formatCurrency(supplier.outstandingAmount)}</td>
                    <td><ManagerStatusBadge status={supplier.status} /></td>
                    <td className="m-table-actions">
                      <div className="supplier-actions">
                        <button type="button" className="m-icon-btn" title="View" onClick={() => openView(supplier)}>
                          <Eye size={16} />
                        </button>
                        <button type="button" className="m-icon-btn" title="Edit" onClick={() => openEdit(supplier)}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="m-icon-btn m-icon-btn--danger" title="Delete" onClick={() => setDeleting(supplier)}>
                          <Trash2 size={16} />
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
            <p>No suppliers found matching your search.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{loading ? "Loading..." : `${filtered.length} supplier(s) shown`}</span>
        </div>
      </div>

      {viewing && (
        <ManagerModal
          title={`Supplier Details — ${viewing.name}`}
          onClose={() => setViewing(null)}
          footer={<button type="button" className="m-btn m-btn--primary" onClick={() => setViewing(null)}>Close</button>}
        >
          <div className="m-info-grid">
            <div className="m-info-item"><span>Supplier</span><strong>{viewing.name}</strong></div>
            <div className="m-info-item"><span>Contact Person</span><strong>{viewing.contactPerson}</strong></div>
            <div className="m-info-item"><span>Phone</span><strong>{viewing.phone}</strong></div>
            <div className="m-info-item"><span>Email</span><strong>{viewing.email}</strong></div>
            <div className="m-info-item"><span>Total Purchases</span><strong>{viewing.totalPurchases}</strong></div>
            <div className="m-info-item"><span>Outstanding Amount</span><strong>{formatCurrency(viewing.outstandingAmount)}</strong></div>
            <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={viewing.status} /></strong></div>
          </div>
          <h3 className="m-subsection-title">Purchase History</h3>
          {purchasesLoading ? (
            <div className="m-state">Loading purchase history...</div>
          ) : purchasesError ? (
            <div className="m-empty">{purchasesError}</div>
          ) : supplierPurchases.length === 0 ? (
            <div className="m-empty-state"><p>No purchases recorded for this supplier.</p></div>
          ) : (
            <div className="m-table-scroll">
              <table className="m-table">
                <thead>
                  <tr>
                    <th>Purchase</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {supplierPurchases.map((purchase) => (
                    <tr key={purchase.id}>
                      <td className="m-cell-strong">{purchase.id}</td>
                      <td>{purchase.items}</td>
                      <td className="m-cell-money">{formatCurrency(purchase.total)}</td>
                      <td><ManagerStatusBadge status={purchase.paymentStatus} /></td>
                      <td className="m-cell-muted">{formatDate(purchase.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title={editing ? `Edit Supplier — ${editing.id}` : "Add Supplier"}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveSupplier} disabled={saving}>
                {editing ? "Save Changes" : "Add Supplier"}
              </button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="supplier-name">Supplier name</label>
              <input id="supplier-name" className="m-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Supplier name" />
            </div>
            <div className="m-field">
              <label htmlFor="supplier-contact">Contact person</label>
              <input id="supplier-contact" className="m-input" value={form.contactPerson} onChange={(event) => setForm({ ...form, contactPerson: event.target.value })} placeholder="Contact person" />
            </div>
            <div className="m-field">
              <label htmlFor="supplier-status">Status</label>
              <select id="supplier-status" className="m-select-input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as "Active" | "Inactive" })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="m-field">
              <label htmlFor="supplier-phone">Phone</label>
              <input id="supplier-phone" className="m-input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone number" />
            </div>
            <div className="m-field">
              <label htmlFor="supplier-email">Email</label>
              <input id="supplier-email" className="m-input" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email address" />
            </div>
          </div>
        </ManagerModal>
      )}

      {deleting && (
        <ManagerModal
          title="Delete Supplier"
          onClose={() => setDeleting(null)}
          size="sm"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--danger" onClick={confirmDelete}>Delete Supplier</button>
            </>
          }
        >
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            Are you sure you want to delete the supplier <strong>{deleting.name}</strong>? This action cannot be undone.
          </p>
        </ManagerModal>
      )}
    </>
  );
}
