import { useEffect, useMemo, useState } from "react";
import { Eye, RefreshCcw } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { orderStatuses, formatCurrency, formatDate, type Order, type OrderStatus } from "./mockData";
import { getOrders, updateOrderStatus } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerOrders.css";

export default function ManagerOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>("Pending");

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch(() => setLoadError("Unable to load orders. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const today = new Date();
    const toDateStr = (d: Date): string =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return orders.filter((order) => {
      if (query && !`${order.id} ${order.customer} ${order.createdBy}`.toLowerCase().includes(query)) return false;
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (dateFilter === "today" && order.date !== toDateStr(today)) return false;
      if (dateFilter === "month" && !order.date.startsWith(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`)) return false;
      return true;
    });
  }, [orders, search, statusFilter, dateFilter]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setDateFilter("all");
  };

  const openStatusModal = (order: Order) => {
    setEditingOrder(order);
    setNextStatus(order.status);
  };

  const saveStatus = async () => {
    if (!editingOrder) return;
    const original = editingOrder;
    setEditingOrder(null);
    try {
      await updateOrderStatus(original.id, nextStatus);
      setOrders((current) =>
        current.map((order) => (order.id === original.id ? { ...order, status: nextStatus } : order))
      );
      toast.show(`Status updated for ${original.id} to ${nextStatus}.`);
    } catch (error) {
      toast.show("Unable to update order status. Please try again.", "error");
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Customer Orders"
        subtitle="Track customer orders from creation through to completion."
      />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by order number, customer or staff..."
        onReset={resetFilters}
      >
        <select className="m-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All statuses</option>
          {orderStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select className="m-select" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}>
          <option value="all">All dates</option>
          <option value="today">Today</option>
          <option value="month">This month</option>
        </select>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading orders...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td className="m-cell-strong">{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.items}</td>
                  <td className="m-cell-money">{formatCurrency(order.total)}</td>
                  <td><ManagerStatusBadge status={order.status} /></td>
                  <td>{order.createdBy}</td>
                  <td className="m-cell-muted">{formatDate(order.date)}</td>
                  <td className="m-table-actions">
                    <div className="orders-actions">
                      <button type="button" className="m-icon-btn" title="View" onClick={() => setSelectedOrder(order)}>
                        <Eye size={16} />
                      </button>
                      <button type="button" className="m-btn m-btn--outline m-btn--sm" title="Update status" onClick={() => openStatusModal(order)}>
                        <RefreshCcw size={14} />
                        Update Status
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
            <p>No orders found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} order(s) shown</span>
        </div>
      </div>

      {selectedOrder && (
        <ManagerModal
          title={`Order Details — ${selectedOrder.id}`}
          onClose={() => setSelectedOrder(null)}
          footer={
            <button type="button" className="m-btn m-btn--primary" onClick={() => setSelectedOrder(null)}>
              Close
            </button>
          }
        >
          <div className="m-info-grid">
            <div className="m-info-item"><span>Order Number</span><strong>{selectedOrder.id}</strong></div>
            <div className="m-info-item"><span>Customer</span><strong>{selectedOrder.customer}</strong></div>
            <div className="m-info-item"><span>Items</span><strong>{selectedOrder.items}</strong></div>
            <div className="m-info-item"><span>Total</span><strong>{formatCurrency(selectedOrder.total)}</strong></div>
            <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={selectedOrder.status} /></strong></div>
            <div className="m-info-item"><span>Created By</span><strong>{selectedOrder.createdBy}</strong></div>
            <div className="m-info-item m-info-item--full"><span>Date</span><strong>{formatDate(selectedOrder.date)}</strong></div>
          </div>
        </ManagerModal>
      )}

      {editingOrder && (
        <ManagerModal
          title={`Update Status — ${editingOrder.id}`}
          onClose={() => setEditingOrder(null)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setEditingOrder(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveStatus}>Save Status</button>
            </>
          }
        >
          <p className="m-detail-rows" style={{ display: "grid", gap: "0.6rem", marginBottom: "1rem" }}>
            <span>Customer: <strong>{editingOrder.customer}</strong></span>
            <span>Total: <strong>{formatCurrency(editingOrder.total)}</strong></span>
          </p>
          <div className="m-field">
            <label htmlFor="order-status">Order status</label>
            <select id="order-status" className="m-select-input" value={nextStatus} onChange={(event) => setNextStatus(event.target.value as OrderStatus)}>
              {orderStatuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <p className="m-note">The updated status is saved to the server.</p>
        </ManagerModal>
      )}
    </>
  );
}
