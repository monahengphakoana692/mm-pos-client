import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, RefreshCw, ArrowLeft, Package } from "lucide-react";
import api from "../../services/api";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerFilterBar from "../manager/components/ManagerFilterBar";
import ManagerStatusBadge from "../manager/components/ManagerStatusBadge";
import ManagerModal from "../manager/components/ManagerModal";
import "../manager/css/ManagerShared.css";

type Layby = {
    laybyId: number;
    laybyNumber: string;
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
    laybyItems?: LaybyItem[];
};

type LaybyItem = {
    laybyItemId: number;
    productId: number;
    quantity: number;
    unitPrice: number;
    product?: {
        productName: string;
        sku: string;
        sellingPrice: number;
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
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadLaybys();
    }, []);

    const loadLaybys = async () => {
        try {
            setLoading(true);
            const response = await api.get("/admin/models/laybys");
            console.log("Laybys response:", response.data);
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

    const viewLaybyDetails = (layby: Layby) => {
        setSelectedLayby(layby);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedLayby(null);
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
            const laybyNumber = layby.laybyNumber.toLowerCase();
            return customerName.includes(search) || laybyNumber.includes(search);
        }

        return true;
    });

    const summary = [
        { label: "Total Laybys", value: String(laybys.length), icon: Package },
        { label: "Active", value: String(laybys.filter(l => l.status === "ACTIVE").length), icon: Package },
        { label: "Completed", value: String(laybys.filter(l => l.status === "COMPLETED").length), icon: Package },
        { label: "Total Balance", value: formatCurrency(laybys.reduce((sum, l) => sum + Number(l.balance), 0)), icon: Package }
    ];

    return (
        <>
            <ManagerPageHeader
                title="Laybys"
                subtitle="Monitor all layby agreements."
                actions={
                    <>
                        <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={goBack}>
                            <ArrowLeft size={16} />
                            New Layby
                        </button>
                        <button type="button" className="m-btn m-btn--ghost m-btn--sm" onClick={loadLaybys}>
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </>
                }
            />

            <ManagerFilterBar
                search={searchTerm}
                onSearchChange={setSearchTerm}
                searchPlaceholder="Search by customer or layby number..."
            >
                <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status" className="m-select">
                    <option value="ALL">All</option>
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="EXPIRED">Expired</option>
                </select>
            </ManagerFilterBar>

            {!loading && laybys.length > 0 && (
                <div className="m-grid m-grid--4">
                    {summary.map((card) => (
                        <article className="m-stat-card" key={card.label}>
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
                    <p>Loading laybys...</p>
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
                                    <th>Layby #</th>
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
                                            <td className="m-cell-strong">{layby.laybyNumber}</td>
                                            <td>
                                                <div className="m-user-cell">
                                                    <span className="m-avatar">
                                                        {(layby.customer.firstName.charAt(0) + layby.customer.lastName.charAt(0)).toUpperCase()}
                                                    </span>
                                                    <div>
                                                        <span className="m-user-cell-name">
                                                            {layby.customer.firstName} {layby.customer.lastName}
                                                        </span>
                                                        <div className="m-cell-muted">{layby.customer.phone}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="m-cell-money">{formatCurrency(layby.totalAmount)}</td>
                                            <td className="m-cell-money">{formatCurrency(layby.deposit)}</td>
                                            <td className="m-cell-money">{formatCurrency(layby.balance)}</td>
                                            <td>
                                                <ManagerStatusBadge status={layby.status} />
                                            </td>
                                            <td className="m-cell-muted">{formatDate(layby.expiryDate)}</td>
                                            <td className="m-table-actions">
                                                <button
                                                    type="button"
                                                    className="m-icon-btn"
                                                    title="View Details"
                                                    aria-label={`View details for layby ${layby.laybyNumber}`}
                                                    onClick={() => viewLaybyDetails(layby)}
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="m-empty-state">
                                            <p>{laybys.length === 0 ? "No laybys found. Start by creating your first layby." : "No laybys match your current filters."}</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="m-table-footer">
                        <span>{filteredLaybys.length} layby(s) shown</span>
                    </div>
                </div>
            )}

            {/* Modal for Layby Details */}
            {showModal && selectedLayby && (
                <ManagerModal
                    title={`Layby Details — ${selectedLayby.laybyNumber}`}
                    onClose={closeModal}
                    size="lg"
                    footer={<button type="button" className="m-btn m-btn--primary" onClick={closeModal}>Close</button>}
                >
                    <div className="m-info-grid">
                        <div className="m-info-item"><span>Layby Number</span><strong>{selectedLayby.laybyNumber}</strong></div>
                        <div className="m-info-item"><span>Customer</span><strong>{selectedLayby.customer.firstName} {selectedLayby.customer.lastName}</strong></div>
                        <div className="m-info-item"><span>Phone</span><strong>{selectedLayby.customer.phone}</strong></div>
                        <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={selectedLayby.status} /></strong></div>
                        <div className="m-info-item"><span>Expiry Date</span><strong>{formatDate(selectedLayby.expiryDate)}</strong></div>
                        <div className="m-info-item"><span>Created</span><strong>{formatDate(selectedLayby.createdAt)}</strong></div>
                        <div className="m-info-item"><span>Total</span><strong>{formatCurrency(selectedLayby.totalAmount)}</strong></div>
                        <div className="m-info-item"><span>Deposit</span><strong>{formatCurrency(selectedLayby.deposit)}</strong></div>
                        <div className="m-info-item"><span>Balance</span><strong>{formatCurrency(selectedLayby.balance)}</strong></div>
                        <div className="m-info-item m-info-item--full"><span>Notes</span><strong>{selectedLayby.notes || "-"}</strong></div>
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
                                {selectedLayby.laybyItems && selectedLayby.laybyItems.length > 0 ? (
                                    selectedLayby.laybyItems.map((item: LaybyItem) => (
                                        <tr key={item.laybyItemId}>
                                            <td>{item.product?.productName || `Product ID: ${item.productId}`}</td>
                                            <td>{item.quantity}</td>
                                            <td className="m-cell-money">{formatCurrency(item.unitPrice)}</td>
                                            <td className="m-cell-money">{formatCurrency(item.quantity * item.unitPrice)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="m-empty-state"><p>No items found</p></td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </ManagerModal>
            )}
        </>
    );
}