import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./css/ViewOrders.css";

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
                alert(`Order status updated to ${newStatus}`);
            } else {
                alert(response.data.message || "Failed to update order status.");
            }
        } catch (err: any) {
            console.error("Update order status error:", err);
            alert(err.response?.data?.message || "Unable to update order status.");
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

    const getStatusBadgeClass = (status: string) => {
        switch (status.toUpperCase()) {
            case 'PENDING':
                return 'status-badge pending';
            case 'IN_PROGRESS':
                return 'status-badge in-progress';
            case 'READY':
                return 'status-badge ready';
            case 'DELIVERED':
                return 'status-badge delivered';
            case 'CANCELLED':
                return 'status-badge cancelled';
            default:
                return 'status-badge';
        }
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

    return (
        <div className="view-orders-page">
            <div className="view-orders-container">
                <div className="view-header">
                    <div className="header-left">
                        <button className="back-btn" onClick={goBack}>
                            ← Back
                        </button>
                        <h2>Orders</h2>
                    </div>
                    <div className="header-right">
                        <button className="refresh-btn" onClick={loadOrders}>
                            🔄 Refresh
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="filters-section">
                    <div className="filter-group">
                        <label>Status:</label>
                        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                            {statusOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="filter-group">
                        <label>Search:</label>
                        <input
                            type="text"
                            placeholder="Search by customer or order number..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading-state">
                        <p>Loading orders...</p>
                    </div>
                ) : (
                    <div className="orders-table-container">
                        <table className="orders-table">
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
                                            <td className="order-cell">
                                                <strong>{order.orderNumber}</strong>
                                            </td>
                                            <td>
                                                {order.customer.firstName} {order.customer.lastName}
                                                <br />
                                                <small>{order.customer.phone}</small>
                                            </td>
                                            <td>{formatCurrency(order.total)}</td>
                                            <td>{formatCurrency(order.deposit)}</td>
                                            <td className="balance-cell">
                                                {formatCurrency(order.balance)}
                                            </td>
                                            <td>
                                                <span className={getStatusBadgeClass(order.status)}>
                                                    {order.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td>{formatDate(order.createdAt)}</td>
                                            <td>
                                                <button 
                                                    className="view-details-btn"
                                                    onClick={() => viewOrderDetails(order)}
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="empty-state">
                                            <p>No orders found.</p>
                                            <p className="empty-subtext">
                                                {orders.length === 0 
                                                    ? "Start by creating your first order."
                                                    : "No orders match your current filters."}
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Summary Stats */}
                {!loading && orders.length > 0 && (
                    <div className="summary-stats">
                        <div className="stat-item">
                            <span className="stat-label">Total Orders:</span>
                            <span className="stat-value">{orders.length}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Pending:</span>
                            <span className="stat-value pending-count">
                                {orders.filter(o => o.status === "PENDING").length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">In Progress:</span>
                            <span className="stat-value in-progress-count">
                                {orders.filter(o => o.status === "IN_PROGRESS").length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Ready:</span>
                            <span className="stat-value ready-count">
                                {orders.filter(o => o.status === "READY").length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Delivered:</span>
                            <span className="stat-value delivered-count">
                                {orders.filter(o => o.status === "DELIVERED").length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Cancelled:</span>
                            <span className="stat-value cancelled-count">
                                {orders.filter(o => o.status === "CANCELLED").length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Total Balance:</span>
                            <span className="stat-value">
                                {formatCurrency(orders.reduce((sum, o) => sum + Number(o.balance), 0))}
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal for Order Details */}
            {showModal && selectedOrder && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Order Details</h3>
                            <button className="modal-close-btn" onClick={closeModal}>✕</button>
                        </div>
                        
                        <div className="modal-body">
                            <div className="detail-grid">
                                <div className="detail-item">
                                    <label>Order Number:</label>
                                    <span>{selectedOrder.orderNumber}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Customer:</label>
                                    <span>
                                        {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <label>Phone:</label>
                                    <span>{selectedOrder.customer.phone}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Status:</label>
                                    <span className={getStatusBadgeClass(selectedOrder.status)}>
                                        {selectedOrder.status.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <label>Expected Completion:</label>
                                    <span>
                                        {selectedOrder.expectedCompletion 
                                            ? formatDate(selectedOrder.expectedCompletion)
                                            : "Not set"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <label>Created:</label>
                                    <span>{formatDate(selectedOrder.createdAt)}</span>
                                </div>
                            </div>

                            <div className="detail-totals">
                                <div className="detail-total-item">
                                    <label>Total:</label>
                                    <span>{formatCurrency(selectedOrder.total)}</span>
                                </div>
                                <div className="detail-total-item">
                                    <label>Deposit:</label>
                                    <span>{formatCurrency(selectedOrder.deposit)}</span>
                                </div>
                                <div className="detail-total-item balance">
                                    <label>Balance:</label>
                                    <span>{formatCurrency(selectedOrder.balance)}</span>
                                </div>
                            </div>

                            {selectedOrder.notes && (
                                <div className="detail-notes">
                                    <label>Notes:</label>
                                    <p>{selectedOrder.notes}</p>
                                </div>
                            )}

                            <div className="detail-items">
                                <h4>Items</h4>
                                <table className="detail-items-table">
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
                                                <td>{formatCurrency(item.unitPrice)}</td>
                                                <td>{formatCurrency(item.total)}</td>
                                            </tr>
                                        ))}
                                        {selectedOrder.items.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="empty-state">No items found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Status Update Section */}
                            {getStatusOptions(selectedOrder.status).length > 0 && (
                                <div className="status-update-section">
                                    <h4>Update Status</h4>
                                    <div className="status-buttons">
                                        {getStatusOptions(selectedOrder.status).map(status => {
                                            const option = statusOptions.find(s => s.value === status);
                                            return (
                                                <button
                                                    key={status}
                                                    className={`status-update-btn status-${status.toLowerCase()}`}
                                                    onClick={() => updateOrderStatus(selectedOrder.orderId, status)}
                                                    disabled={updating}
                                                >
                                                    {option?.label || status}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {selectedOrder.status === "CANCELLED" && (
                                <div className="status-note cancelled">
                                    <p>⚠️ This order has been cancelled. Inventory has been restored.</p>
                                </div>
                            )}

                            {selectedOrder.status === "DELIVERED" && (
                                <div className="status-note delivered">
                                    <p>✅ This order has been delivered.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}