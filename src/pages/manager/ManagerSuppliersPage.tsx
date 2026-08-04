import { useMemo, useState } from "react";
import { Plus, Eye, Pencil, Trash2, Truck } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { suppliers as initialSuppliers, formatCurrency, type Supplier } from "./mockData";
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
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<Supplier | null>(null);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<SupplierForm>(emptyForm);
  const [deleting, setDeleting] = useState<Supplier | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return suppliers.filter((supplier) => {
      if (query && !`${supplier.name} ${supplier.contactPerson} ${supplier.email} ${supplier.phone}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [suppliers, search]);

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

  const saveSupplier = () => {
    if (!form.name.trim()) {
      toast.show("Supplier name is required.", "error");
      return;
    }
    if (editing) {
      setSuppliers((current) =>
        current.map((supplier) => (supplier.id === editing.id ? { ...supplier, ...form } : supplier))
      );
      toast.show(`Supplier ${form.name} updated.`);
    } else {
      const newSupplier: Supplier = {
        id: `SUP-${String(suppliers.length + 1).padStart(4, "0")}`,
        name: form.name,
        contactPerson: form.contactPerson,
        phone: form.phone,
        email: form.email,
        totalPurchases: 0,
        outstandingAmount: 0,
        status: form.status
      };
      setSuppliers((current) => [...current, newSupplier]);
      toast.show(`Supplier ${form.name} added.`);
    }
    setFormOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setSuppliers((current) => current.filter((supplier) => supplier.id !== deleting.id));
    toast.show(`Supplier ${deleting.name} deleted.`);
    setDeleting(null);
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
                      <button type="button" className="m-icon-btn" title="View" onClick={() => setViewing(supplier)}>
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
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No suppliers found matching your search.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} supplier(s) shown</span>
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
          <p className="m-note">Purchase history for this supplier will be connected to the backend later.</p>
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title={editing ? `Edit Supplier — ${editing.id}` : "Add Supplier"}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveSupplier}>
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
