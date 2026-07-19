import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./css/ViewLaybys.css";

type Layby = {
    laybyId: number;
    invoiceNumber: string;
    customer: {
        firstName: string;
        lastName: string;
        phone: string;
    };
    totalAmount: number;
    deposit: number;
    balance: number;
    status: string;
    expiryDate: string;
    createdAt: string;
    notes?: string;
};

type LaybyItem = {
    laybyItemId: number;
    productId: number;
    quantity: number;
    unitPrice: number;
    product?: {
        productName: string;
        sku: string;
    };
};

export default function ViewLaybys() {
    const navigate = useNavigate();
    const [laybys, setLaybys] = useState<Layby[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedLayby, setSelectedLayby] = useState<Layby | null>(null);
    const [laybyItems, setLaybyItems] = useState<LaybyItem[]>([]);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadLaybys();
    }, []);

    const loadLaybys = async () => {
        try {
            setLoading(true);
            const response = await api.get("/admin/models/laybys");
            if (response.data.success) {
                setLaybys(response.data.data);
            } else {
                setError("Failed to load laybys.");
            }
        } catch (err: any) {
            console.error("Load laybys error:", err);
            setError(err.response?.data?.message || "Unable to load laybys.");
        } finally {
            setLoading(false);
        }
    };

    const loadLaybyItems = async (laybyId: number) => {
        try {
            const response = await api.get(`/admin/models/laybys/${laybyId}/items`);
            if (response.data.success) {
                setLaybyItems(response.data.data);
            }
        } catch (err) {
            console.error("Load layby items error:", err);
        }
    };

    const viewLaybyDetails = async (layby: Layby) => {
        setSelectedLayby(layby);
        await loadLaybyItems(layby.laybyId);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedLayby(null);
        setLaybyItems([]);
    };

    const goBack = () => {
        navigate("/cashier/layby");
    };

    // Format currency
    const formatCurrency = (amount: any): string => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        if (isNaN(numAmount) || numAmount === null || numAmount === undefined) {
            return 'M0.00';
        }
        return `M${numAmount.toFixed(2)}`;
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Get status badge class
    const getStatusBadgeClass = (status: string) => {
        switch (status.toUpperCase()) {
            case 'ACTIVE':
                return 'status-badge active';
            case 'COMPLETED':
                return 'status-badge completed';
            case 'CANCELLED':
                return 'status-badge cancelled';
            case 'EXPIRED':
                return 'status-badge expired';
            default:
                return 'status-badge';
        }
    };

    // Filter laybys
    const filteredLaybys = laybys.filter(layby => {
        // Status filter
        if (filter !== "ALL" && layby.status !== filter) {
            return false;
        }
        
        // Search filter
        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            const customerName = `${layby.customer.firstName} ${layby.customer.lastName}`.toLowerCase();
            const invoice = layby.invoiceNumber.toLowerCase();
            return customerName.includes(search) || invoice.includes(search);
        }
        
        return true;
    });

    return (
        <div className="view-laybys-page">
            <div className="view-laybys-container">
                <div className="view-header">
                    <div className="header-left">
                        <button className="back-btn" onClick={goBack}>
                            ← Back
                        </button>
                        <h2>Laybys</h2>
                    </div>
                    <div className="header-right">
                        <button className="refresh-btn" onClick={loadLaybys}>
                            🔄 Refresh
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="filters-section">
                    <div className="filter-group">
                        <label>Status:</label>
                        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="ALL">All</option>
                            <option value="ACTIVE">Active</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                            <option value="EXPIRED">Expired</option>
                        </select>
                    </div>
                    <div className="filter-group">
                        <label>Search:</label>
                        <input
                            type="text"
                            placeholder="Search by customer or invoice..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading-state">
                        <p>Loading laybys...</p>
                    </div>
                ) : (
                    <div className="layby-table-container">
                        <table className="layby-table">
                            <thead>
                                <tr>
                                    <th>Invoice</th>
                                    <th>Customer</th>
                                    <th>Total</th>
                                    <th>Deposit</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Expiry Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLaybys.length > 0 ? (
                                    filteredLaybys.map(layby => (
                                        <tr key={layby.laybyId}>
                                            <td className="invoice-cell">
                                                <strong>{layby.invoiceNumber}</strong>
                                            </td>
                                            <td>
                                                {layby.customer.firstName} {layby.customer.lastName}
                                                <br />
                                                <small>{layby.customer.phone}</small>
                                            </td>
                                            <td>{formatCurrency(layby.totalAmount)}</td>
                                            <td>{formatCurrency(layby.deposit)}</td>
                                            <td className="balance-cell">
                                                {formatCurrency(layby.balance)}
                                            </td>
                                            <td>
                                                <span className={getStatusBadgeClass(layby.status)}>
                                                    {layby.status}
                                                </span>
                                            </td>
                                            <td>{formatDate(layby.expiryDate)}</td>
                                            <td>
                                                <button 
                                                    className="view-details-btn"
                                                    onClick={() => viewLaybyDetails(layby)}
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="empty-state">
                                            <p>No laybys found.</p>
                                            <p className="empty-subtext">
                                                {laybys.length === 0 
                                                    ? "Start by creating your first layby."
                                                    : "No laybys match your current filters."}
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Summary Stats */}
                {!loading && laybys.length > 0 && (
                    <div className="summary-stats">
                        <div className="stat-item">
                            <span className="stat-label">Total Laybys:</span>
                            <span className="stat-value">{laybys.length}</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Active:</span>
                            <span className="stat-value active-count">
                                {laybys.filter(l => l.status === "ACTIVE").length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Completed:</span>
                            <span className="stat-value completed-count">
                                {laybys.filter(l => l.status === "COMPLETED").length}
                            </span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-label">Total Balance:</span>
                            <span className="stat-value">
                                {formatCurrency(laybys.reduce((sum, l) => sum + Number(l.balance), 0))}
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal for Layby Details */}
            {showModal && selectedLayby && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Layby Details</h3>
                            <button className="modal-close-btn" onClick={closeModal}>✕</button>
                        </div>
                        
                        <div className="modal-body">
                            <div className="detail-grid">
                                <div className="detail-item">
                                    <label>Invoice:</label>
                                    <span>{selectedLayby.invoiceNumber}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Customer:</label>
                                    <span>
                                        {selectedLayby.customer.firstName} {selectedLayby.customer.lastName}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <label>Phone:</label>
                                    <span>{selectedLayby.customer.phone}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Status:</label>
                                    <span className={getStatusBadgeClass(selectedLayby.status)}>
                                        {selectedLayby.status}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <label>Expiry Date:</label>
                                    <span>{formatDate(selectedLayby.expiryDate)}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Created:</label>
                                    <span>{formatDate(selectedLayby.createdAt)}</span>
                                </div>
                            </div>

                            <div className="detail-totals">
                                <div className="detail-total-item">
                                    <label>Total:</label>
                                    <span>{formatCurrency(selectedLayby.totalAmount)}</span>
                                </div>
                                <div className="detail-total-item">
                                    <label>Deposit:</label>
                                    <span>{formatCurrency(selectedLayby.deposit)}</span>
                                </div>
                                <div className="detail-total-item balance">
                                    <label>Balance:</label>
                                    <span>{formatCurrency(selectedLayby.balance)}</span>
                                </div>
                            </div>

                            {selectedLayby.notes && (
                                <div className="detail-notes">
                                    <label>Notes:</label>
                                    <p>{selectedLayby.notes}</p>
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
                                        {laybyItems.map(item => (
                                            <tr key={item.laybyItemId}>
                                                <td>{item.product?.productName || `Product ID: ${item.productId}`}</td>
                                                <td>{item.quantity}</td>
                                                <td>{formatCurrency(item.unitPrice)}</td>
                                                <td>{formatCurrency(item.quantity * item.unitPrice)}</td>
                                            </tr>
                                        ))}
                                        {laybyItems.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="empty-state">No items found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}