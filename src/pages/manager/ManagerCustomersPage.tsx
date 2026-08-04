import { useMemo, useState } from "react";
import { Plus, Pencil, ShoppingCart, Package, ReceiptText, User } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { customers as initialCustomers, formatCurrency, formatDate, type Customer } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerCustomers.css";

type CustomerForm = {
  name: string;
  phone: string;
  email: string;
  status: "Active" | "Inactive";
};

const emptyForm: CustomerForm = { name: "", phone: "", email: "", status: "Active" };

export default function ManagerCustomersPage() {
  const toast = useToast();
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CustomerForm>(emptyForm);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return customers.filter((customer) => {
      if (query && !`${customer.name} ${customer.phone} ${customer.email} ${customer.id}`.toLowerCase().includes(query)) return false;
      if (statusFilter !== "all" && customer.status !== statusFilter) return false;
      return true;
    });
  }, [customers, search, statusFilter]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setForm({ name: customer.name, phone: customer.phone, email: customer.email, status: customer.status });
    setFormOpen(true);
  };

  const saveCustomer = () => {
    if (!form.name.trim()) {
      toast.show("Customer name is required.", "error");
      return;
    }
    if (editing) {
      setCustomers((current) =>
        current.map((customer) => (customer.id === editing.id ? { ...customer, ...form } : customer))
      );
      toast.show(`Customer ${form.name} updated.`);
    } else {
      const newCustomer: Customer = {
        id: `CUS-${String(customers.length + 1).padStart(4, "0")}`,
        name: form.name,
        phone: form.phone,
        email: form.email,
        totalPurchases: 0,
        outstandingBalance: 0,
        status: form.status,
        registrationDate: "2026-08-04"
      };
      setCustomers((current) => [...current, newCustomer]);
      toast.show(`Customer ${form.name} registered.`);
    }
    setFormOpen(false);
  };

  const showCustomerData = (customer: Customer, kind: string) => {
    setViewing(customer);
    toast.show(`${kind} for ${customer.name} will be connected to the backend later.`, "info");
  };

  return (
    <>
      <ManagerPageHeader
        title="Customers"
        subtitle="Manage customer records, balances and purchase history."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={openAdd}>
            <Plus size={16} />
            Add Customer
          </button>
        }
      />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, phone, email or ID..."
        onReset={resetFilters}
      >
        <select className="m-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </ManagerFilterBar>

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Total Purchases</th>
                <th>Outstanding Balance</th>
                <th>Status</th>
                <th>Registration Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id}>
                  <td className="m-cell-strong">{customer.id}</td>
                  <td>
                    <div className="m-user-cell">
                      <span className="m-avatar">{customer.name.split(" ").map((part) => part.charAt(0)).slice(0, 2).join("")}</span>
                      <span className="m-user-cell-name">{customer.name}</span>
                    </div>
                  </td>
                  <td>{customer.phone}</td>
                  <td className="m-cell-muted">{customer.email}</td>
                  <td>{customer.totalPurchases}</td>
                  <td className="m-cell-money">{formatCurrency(customer.outstandingBalance)}</td>
                  <td><ManagerStatusBadge status={customer.status} /></td>
                  <td className="m-cell-muted">{formatDate(customer.registrationDate)}</td>
                  <td className="m-table-actions">
                    <div className="customer-actions">
                      <button type="button" className="m-icon-btn" title="View Profile" onClick={() => setViewing(customer)}>
                        <User size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="Edit" onClick={() => openEdit(customer)}>
                        <Pencil size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="View Orders" onClick={() => showCustomerData(customer, "Orders")}>
                        <ShoppingCart size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="View Laybys" onClick={() => showCustomerData(customer, "Laybys")}>
                        <Package size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="View Payments" onClick={() => showCustomerData(customer, "Payments")}>
                        <ReceiptText size={16} />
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
            <p>No customers found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} customer(s) shown</span>
        </div>
      </div>

      {viewing && (
        <ManagerModal
          title={`Customer Profile — ${viewing.id}`}
          onClose={() => setViewing(null)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setViewing(null)}>Close</button>
              <button type="button" className="m-btn m-btn--primary" onClick={() => openEdit(viewing)}>
                <Pencil size={14} />
                Edit
              </button>
            </>
          }
        >
          <div className="customer-profile-head">
            <span className="m-avatar customer-profile-avatar">{viewing.name.split(" ").map((part) => part.charAt(0)).slice(0, 2).join("")}</span>
            <div>
              <h3>{viewing.name}</h3>
              <p>{viewing.email}</p>
            </div>
          </div>
          <div className="m-info-grid">
            <div className="m-info-item"><span>Customer ID</span><strong>{viewing.id}</strong></div>
            <div className="m-info-item"><span>Phone</span><strong>{viewing.phone}</strong></div>
            <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={viewing.status} /></strong></div>
            <div className="m-info-item"><span>Registered</span><strong>{formatDate(viewing.registrationDate)}</strong></div>
            <div className="m-info-item"><span>Total Purchases</span><strong>{viewing.totalPurchases}</strong></div>
            <div className="m-info-item"><span>Outstanding Balance</span><strong>{formatCurrency(viewing.outstandingBalance)}</strong></div>
          </div>
          <p className="m-note">Full purchase, order, layby and payment history will be connected to the backend later.</p>
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title={editing ? `Edit Customer — ${editing.id}` : "Add Customer"}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveCustomer}>
                {editing ? "Save Changes" : "Add Customer"}
              </button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="customer-name">Full name</label>
              <input id="customer-name" className="m-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Customer full name" />
            </div>
            <div className="m-field">
              <label htmlFor="customer-phone">Phone</label>
              <input id="customer-phone" className="m-input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone number" />
            </div>
            <div className="m-field">
              <label htmlFor="customer-email">Email</label>
              <input id="customer-email" className="m-input" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email address" />
            </div>
            <div className="m-field m-field--full">
              <label htmlFor="customer-status">Status</label>
              <select id="customer-status" className="m-select-input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as "Active" | "Inactive" })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </ManagerModal>
      )}
    </>
  );
}
