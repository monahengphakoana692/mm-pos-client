import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, ShoppingCart, Package, ReceiptText, User } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { formatCurrency, formatDate, type Customer, type Order, type Layby, type Payment } from "./mockData";
import { getCustomers, createCustomer, updateCustomer, getCustomerOrders, getLaybys, getPayments } from "../../services/managerApi";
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
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [viewingOrders, setViewingOrders] = useState<Customer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [viewingLaybys, setViewingLaybys] = useState<Customer | null>(null);
  const [customerLaybys, setCustomerLaybys] = useState<Layby[]>([]);
  const [laybysLoading, setLaybysLoading] = useState(false);
  const [viewingPayments, setViewingPayments] = useState<Customer | null>(null);
  const [customerPayments, setCustomerPayments] = useState<Payment[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CustomerForm>(emptyForm);

  useEffect(() => {
    getCustomers()
      .then(setCustomers)
      .catch(() => setLoadError("Unable to load customers. Please try again."))
      .finally(() => setLoading(false));
  }, []);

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

  const saveCustomer = async () => {
    if (!form.name.trim()) {
      toast.show("Customer name is required.", "error");
      return;
    }
    const nameParts = form.name.trim().split(/\s+/);
    const firstName = nameParts[0] ?? "";
    const lastName = nameParts.slice(1).join(" ") || "";
    setSaving(true);
    try {
      if (editing) {
        await updateCustomer(editing.id, {
          firstName,
          lastName,
          phone: form.phone,
          email: form.email,
          status: form.status === "Active"
        });
        toast.show(`Customer ${form.name} updated.`);
      } else {
        await createCustomer({
          firstName,
          lastName,
          phone: form.phone,
          email: form.email
        });
        toast.show(`Customer ${form.name} registered.`);
      }
      const refreshed = await getCustomers();
      setCustomers(refreshed);
      setFormOpen(false);
    } catch (error) {
      toast.show("Unable to save customer. Please check the details and try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const showLaybys = async (customer: Customer) => {
    setViewingLaybys(customer);
    setCustomerLaybys([]);
    setLaybysLoading(true);
    try {
      const all = await getLaybys();
      setCustomerLaybys(all.filter((layby) => layby.customer === customer.name));
    } catch {
      toast.show("Unable to load laybys for this customer.", "error");
    } finally {
      setLaybysLoading(false);
    }
  };

  const showPayments = async (customer: Customer) => {
    setViewingPayments(customer);
    setCustomerPayments([]);
    setPaymentsLoading(true);
    try {
      const all = await getPayments();
      setCustomerPayments(all.filter((payment) => payment.customer === customer.name));
    } catch {
      toast.show("Unable to load payments for this customer.", "error");
    } finally {
      setPaymentsLoading(false);
    }
  };

  const showOrders = async (customer: Customer) => {
    setViewingOrders(customer);
    setCustomerOrders([]);
    setOrdersLoading(true);
    try {
      const orders = await getCustomerOrders(customer.id);
      setCustomerOrders(orders);
    } catch {
      toast.show("Unable to load orders for this customer.", "error");
    } finally {
      setOrdersLoading(false);
    }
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

      {loading && <div className="m-state">Loading customers...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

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
                      <button type="button" className="m-icon-btn" title="View Orders" onClick={() => showOrders(customer)}>
                        <ShoppingCart size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="View Laybys" onClick={() => showLaybys(customer)}>
                        <Package size={16} />
                      </button>
                      <button type="button" className="m-icon-btn" title="View Payments" onClick={() => showPayments(customer)}>
                        <ReceiptText size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && (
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
          <p className="m-note">Customer purchase history can be viewed via the orders icon on each customer row.</p>
        </ManagerModal>
      )}

      {viewingOrders && (
        <ManagerModal
          title={`Orders — ${viewingOrders.name}`}
          onClose={() => setViewingOrders(null)}
          size="lg"
          footer={
            <button type="button" className="m-btn m-btn--primary" onClick={() => setViewingOrders(null)}>Close</button>
          }
        >
          {ordersLoading ? (
            <div className="m-state">Loading orders...</div>
          ) : customerOrders.length === 0 ? (
            <div className="m-empty-state">
              <p>No orders found for this customer.</p>
            </div>
          ) : (
            <div className="m-table-scroll">
              <table className="m-table">
                <thead>
                  <tr>
                    <th>Order Number</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Created By</th>
                  </tr>
                </thead>
                <tbody>
                  {customerOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="m-cell-strong">{order.id}</td>
                      <td className="m-cell-muted">{formatDate(order.date)}</td>
                      <td>{order.items}</td>
                      <td className="m-cell-money">{formatCurrency(order.total)}</td>
                      <td><ManagerStatusBadge status={order.status} /></td>
                      <td>{order.createdBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ManagerModal>
      )}

      {viewingLaybys && (
        <ManagerModal
          title={`Laybys — ${viewingLaybys.name}`}
          onClose={() => setViewingLaybys(null)}
          size="lg"
          footer={
            <button type="button" className="m-btn m-btn--primary" onClick={() => setViewingLaybys(null)}>Close</button>
          }
        >
          {laybysLoading ? (
            <div className="m-state">Loading laybys...</div>
          ) : customerLaybys.length === 0 ? (
            <div className="m-empty-state">
              <p>No laybys found for this customer.</p>
            </div>
          ) : (
            <div className="m-table-scroll">
              <table className="m-table">
                <thead>
                  <tr>
                    <th>Layby ID</th>
                    <th>Total</th>
                    <th>Deposit</th>
                    <th>Balance</th>
                    <th>Expiry</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {customerLaybys.map((layby) => (
                    <tr key={layby.id}>
                      <td className="m-cell-strong">{layby.id}</td>
                      <td className="m-cell-money">{formatCurrency(layby.totalAmount)}</td>
                      <td className="m-cell-money">{formatCurrency(layby.deposit)}</td>
                      <td className="m-cell-money">{formatCurrency(layby.balance)}</td>
                      <td className="m-cell-muted">{formatDate(layby.expiryDate)}</td>
                      <td><ManagerStatusBadge status={layby.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ManagerModal>
      )}

      {viewingPayments && (
        <ManagerModal
          title={`Payments — ${viewingPayments.name}`}
          onClose={() => setViewingPayments(null)}
          size="lg"
          footer={
            <button type="button" className="m-btn m-btn--primary" onClick={() => setViewingPayments(null)}>Close</button>
          }
        >
          {paymentsLoading ? (
            <div className="m-state">Loading payments...</div>
          ) : customerPayments.length === 0 ? (
            <div className="m-empty-state">
              <p>No payments found for this customer.</p>
            </div>
          ) : (
            <div className="m-table-scroll">
              <table className="m-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Reference</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {customerPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td className="m-cell-strong">{payment.id}</td>
                      <td>{payment.reference}</td>
                      <td className="m-cell-money">{formatCurrency(payment.amount)}</td>
                      <td>{payment.method}</td>
                      <td>{payment.type}</td>
                      <td className="m-cell-muted">{formatDate(payment.date)}</td>
                      <td><ManagerStatusBadge status={payment.status} /></td>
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
          title={editing ? `Edit Customer — ${editing.id}` : "Add Customer"}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveCustomer} disabled={saving}>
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
