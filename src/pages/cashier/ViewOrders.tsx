import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, RefreshCw, ArrowLeft, Package, TriangleAlert, CircleCheck } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerFilterBar from "../manager/components/ManagerFilterBar";
import ManagerStatusBadge from "../manager/components/ManagerStatusBadge";
import ManagerModal from "../manager/components/ManagerModal";
import { useToast } from "../manager/components/ToastContext";
import "../manager/css/ManagerShared.css";

type OrderItem = {
    orderItemId: number;
    productId: number;
    quantity: number;
    unitPrice: number;
    total: number;
    product?: {
        productName: string;
        sku: string;
        sellingPrice: number;
    };
};

type Payment = {
    paymentId: number;
    amount: number;
    paymentMethod: string;
    paymentDate: string;
    paymentReference: string;
};

type Order = {
    orderId: number;
    orderNumber: string;
    customer: {
        firstName: string;
        lastName: string;
        phone: string;
        email: string;
    };
    user: {
        firstName: string;
        lastName: string;
        username: string;
    };
    total: number;
    deposit: number;
    balance: number;
    notes: string | null;
    status: string;
    expectedCompletion: string | null;
    createdAt: string;
    updatedAt: string;
    items: OrderItem[];
    payments: Payment[];
};

type StatusOption = {
    value: string;
    label: string;
    color: string;
};

const statusOptions: StatusOption[] = [
    { value: "ALL", label: "All Orders", color: "#64748b" },
    { value: "PENDING", label: "Pending", color: "#f59e0b" },
    { value: "IN_PROGRESS", label: "In Progress", color: "#3b82f6" },
    { value: "READY", label: "Ready", color: "#10b981" },
    { value: "DELIVERED", label: "Delivered", color: "#8b5cf6" },
    { value: "CANCELLED", label: "Cancelled", color: "#ef4444" }
];

export default function ViewOrders() {
    const navigate = useNavigate();
    const toast = useToast();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get("/admin/orders");
            console.log("Orders response:", response.data);
            if (response.data.success) {
                setOrders(response.data.data);
            } else {
                setError("Failed to load orders.");
            }
        } catch (err: any) {
            console.error("Load orders error:", err);
            setError(err.response?.data?.message || "Unable to load orders.");
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (orderId: number, newStatus: string) => {
        if (updating) return;

        try {
            setUpdating(true);
            const response = await api.put(`/admin/orders/${orderId}/status`, {
                status: newStatus
            });

            if (response.data.success) {
                // Reload orders to get updated data
                await loadOrders();
                // Close modal if open
                if (showModal) {
                    closeModal();
                }
                // Show success message
                toast.show(`Order status updated to ${newStatus}`);
            } else {
                toast.show(response.data.message || "Failed to update order status.", "error");
            }
        } catch (err: any) {
            console.error("Update order status error:", err);
            toast.show(err.response?.data?.message || "Unable to update order status.", "error");
        } finally {
            setUpdating(false);
        }
    };

    const viewOrderDetails = (order: Order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
    };

    const goBack = () => {
        navigate("/cashier/orders");
    };

    const formatCurrency = (amount: any): string => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        if (isNaN(numAmount) || numAmount === null || numAmount === undefined) {
            return 'M0.00';
        }
        return `M${numAmount.toFixed(2)}`;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusOptions = (currentStatus: string) => {
        const allStatuses = ["PENDING", "IN_PROGRESS", "READY", "DELIVERED", "CANCELLED"];
        // Don't allow changing from CANCELLED or DELIVERED
        if (currentStatus === "CANCELLED" || currentStatus === "DELIVERED") {
            return [];
        }
        // Don't allow going back from certain statuses
        const allowedTransitions: Record<string, string[]> = {
            "PENDING": ["IN_PROGRESS", "CANCELLED"],
            "IN_PROGRESS": ["READY", "CANCELLED"],
            "READY": ["DELIVERED", "CANCELLED"]
        };
        return allowedTransitions[currentStatus] || [];
    };

    // Filter orders
    const filteredOrders = orders.filter(order => {
        // Status filter
        if (filter !== "ALL" && order.status !== filter) {
            return false;
        }

        // Search filter
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            const customerName = `${order.customer.firstName} ${order.customer.lastName}`.toLowerCase();
            const orderNumber = order.orderNumber.toLowerCase();
            return customerName.includes(search) || orderNumber.includes(search);
        }

        return true;
    });

    const summary = [
        { label: "Total Orders", value: String(orders.length), icon: Package },
        { label: "Pending", value: String(orders.filter(o => o.status === "PENDING").length), icon: Package },
        { label: "In Progress", value: String(orders.filter(o => o.status === "IN_PROGRESS").length), icon: Package },
        { label: "Ready", value: String(orders.filter(o => o.status === "READY").length), icon: Package },
        { label: "Delivered", value: String(orders.filter(o => o.status === "DELIVERED").length), icon: Package },
        { label: "Cancelled", value: String(orders.filter(o => o.status === "CANCELLED").length), icon: Package },
        { label: "Total Balance", value: formatCurrency(orders.reduce((sum, o) => sum + Number(o.balance), 0)), icon: Package }
    ];

    return (
        <>
            <ManagerPageHeader
                title="Orders"
                subtitle="Review all customer orders."
                actions={
                    <>
                        <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={goBack}>
                            <ArrowLeft size={16} />
                            New Order
                        </button>
                        <button type="button" className="m-btn m-btn--ghost m-btn--sm" onClick={loadOrders}>
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </>
                }
            />

            <ManagerFilterBar
                search={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Search by customer or order number..."
            >
                <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status" className="m-select">
                    {statusOptions.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </ManagerFilterBar>

            {!loading && orders.length > 0 && (
                <div className="m-grid m-grid--stats">
                    {summary.map((card) => (
                        <article className="m-stat-card m-stat-card--accent m-stat-card--blue" key={card.label}>
                            <div className="m-stat-top">
                                <span className="m-stat-label">{card.label}</span>
                                <span className="m-stat-icon" style={{ backgroundColor: "#eff6ff", color: "#2563eb" }}>
                                    <card.icon size={20} />
                                </span>
                            </div>
                            <div className="m-stat-value">{card.value}</div>
                        </article>
                    ))}
                </div>
            )}

            {loading && (
                <div className="m-loading">
                    <span className="m-spinner" />
                    <p>Loading orders...</p>
                </div>
            )}
            {error && (
                <div className="m-empty-state">
                    <p>{error}</p>
                </div>
            )}

            {!loading && !error && (
                <div className="m-table-wrap">
                    <div className="m-table-scroll">
                        <table className="m-table">
                            <thead>
                                <tr>
                                    <th>Order #</th>
                                    <th>Customer</th>
                                    <th>Total</th>
                                    <th>Deposit</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.length > 0 ? (
                                    filteredOrders.map(order => (
                                        <tr key={order.orderId}>
                                            <td className="m-cell-strong">{order.orderNumber}</td>
                                            <td>
                                                <div className="m-user-cell">
                                                    <span className="m-avatar">
                                                        {(order.customer.firstName.charAt(0) + order.customer.lastName.charAt(0)).toUpperCase()}
                                                    </span>
                                                    <div>
                                                        <span className="m-user-cell-name">
                                                            {order.customer.firstName} {order.customer.lastName}
                                                        </span>
                                                        <div className="m-cell-muted">{order.customer.phone}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="m-cell-money">{formatCurrency(order.total)}</td>
                                            <td className="m-cell-money">{formatCurrency(order.deposit)}</td>
                                            <td className="m-cell-money">{formatCurrency(order.balance)}</td>
                                            <td>
                                                <ManagerStatusBadge status={order.status} />
                                            </td>
                                            <td className="m-cell-muted">{formatDate(order.createdAt)}</td>
                                            <td className="m-table-actions">
                                                <button
                                                    type="button"
                                                    className="m-icon-btn"
                                                    title="View Details"
                                                    aria-label={`View details for order ${order.orderNumber}`}
                                                    onClick={() => viewOrderDetails(order)}
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="m-empty-state">
                                            <p>{orders.length === 0 ? "No orders found. Start by creating your first order." : "No orders match your current filters."}</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="m-table-footer">
                        <span>{filteredOrders.length} order(s) shown</span>
                    </div>
                </div>
            )}

            {/* Modal for Order Details */}
            {showModal && selectedOrder && (
                <ManagerModal
                    title={`Order Details — ${selectedOrder.orderNumber}`}
                    onClose={closeModal}
                    size="lg"
                    footer={<button type="button" className="m-btn m-btn--primary" onClick={closeModal}>Close</button>}
                >
                    <div className="m-info-grid">
                        <div className="m-info-item"><span>Order Number</span><strong>{selectedOrder.orderNumber}</strong></div>
                        <div className="m-info-item"><span>Customer</span><strong>{selectedOrder.customer.firstName} {selectedOrder.customer.lastName}</strong></div>
                        <div className="m-info-item"><span>Phone</span><strong>{selectedOrder.customer.phone}</strong></div>
                        <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={selectedOrder.status} /></strong></div>
                        <div className="m-info-item"><span>Expected Completion</span><strong>{selectedOrder.expectedCompletion ? formatDate(selectedOrder.expectedCompletion) : "Not set"}</strong></div>
                        <div className="m-info-item"><span>Created</span><strong>{formatDate(selectedOrder.createdAt)}</strong></div>
                        <div className="m-info-item"><span>Total</span><strong>{formatCurrency(selectedOrder.total)}</strong></div>
                        <div className="m-info-item"><span>Deposit</span><strong>{formatCurrency(selectedOrder.deposit)}</strong></div>
                        <div className="m-info-item"><span>Balance</span><strong>{formatCurrency(selectedOrder.balance)}</strong></div>
                        <div className="m-info-item m-info-item--full"><span>Notes</span><strong>{selectedOrder.notes || "-"}</strong></div>
                    </div>

                    <h4 className="m-subsection-title">Items</h4>
                    <div className="m-table-scroll">
                        <table className="m-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Qty</th>
                                    <th>Unit Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedOrder.items.map(item => (
                                    <tr key={item.orderItemId}>
                                        <td>{item.product?.productName || `Product ID: ${item.productId}`}</td>
                                        <td>{item.quantity}</td>
                                        <td className="m-cell-money">{formatCurrency(item.unitPrice)}</td>
                                        <td className="m-cell-money">{formatCurrency(item.total)}</td>
                                    </tr>
                                ))}
                                {selectedOrder.items.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="m-empty-state"><p>No items found</p></td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Status Update Section */}
                    {getStatusOptions(selectedOrder.status).length > 0 && (
                        <>
                            <h4 className="m-subsection-title">Update Status</h4>
                            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                                {getStatusOptions(selectedOrder.status).map(status => {
                                    const option = statusOptions.find(s => s.value === status);
                                    return (
                                        <button
                                            key={status}
                                            type="button"
                                            className="m-btn m-btn--outline m-btn--sm"
                                            onClick={() => updateOrderStatus(selectedOrder.orderId, status)}
                                            disabled={updating}
                                        >
                                            {option?.label || status}
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {selectedOrder.status === "CANCELLED" && (
                        <p className="m-note" style={{ marginTop: "1rem" }}>
                            <TriangleAlert size={16} /> This order has been cancelled. Inventory has been restored.
                        </p>
                    )}

                    {selectedOrder.status === "DELIVERED" && (
                        <p className="m-note" style={{ marginTop: "1rem" }}>
                            <CircleCheck size={16} /> This order has been delivered.
                        </p>
                    )}
                </ManagerModal>
            )}
        </>
    );
}