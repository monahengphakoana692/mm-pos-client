import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, ArrowLeft, Wallet, Receipt, CircleCheck } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ManagerPageHeader from "../manager/components/ManagerPageHeader";
import ManagerStatusBadge from "../manager/components/ManagerStatusBadge";
import { useToast } from "../manager/components/ToastContext";
import "../manager/css/ManagerShared.css";

type Customer = {
    customerId: number;
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
};

type Order = {
    orderId: number;
    orderNumber: string;
    customerId: number;
    total: number;
    deposit: number;
    balance: number;
    status: string;
    createdAt: string;
    customer?: Customer;
};

type Layby = {
    laybyId: number;
    laybyNumber: string;
    customerId: number;
    totalAmount: number;
    deposit: number;
    balance: number;
    status: string;
    expiryDate: string;
    createdAt: string;
    customer?: Customer;
};

type PaymentType = "ORDER" | "LAYBY";

export default function PaymentPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [showResults, setShowResults] = useState(false);
    const [paymentType, setPaymentType] = useState<PaymentType>("ORDER");
    const [orders, setOrders] = useState<Order[]>([]);
    const [laybys, setLaybys] = useState<Layby[]>([]);
    const [selectedItem, setSelectedItem] = useState<Order | Layby | null>(null);
    const [paymentAmount, setPaymentAmount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [reference, setReference] = useState("");
    const [notes, setNotes] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const searchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadCustomers();
    }, []);

    useEffect(() => {
        if (selectedCustomer) {
            loadCustomerItems();
        } else {
            setOrders([]);
            setLaybys([]);
            setSelectedItem(null);
        }
    }, [selectedCustomer, paymentType]);

    const loadCustomers = async () => {
        try {
            const response = await api.get("/admin/customers");
            if (response.data.success) {
                setCustomers(response.data.data);
            }
        } catch (err) {
            console.error("Load customers error:", err);
            setError("Unable to load customers.");
        }
    };

    const loadCustomerItems = async () => {
        try {
            setLoading(true);
            setError("");

            if (paymentType === "ORDER") {
                // Fetch orders for this customer
                const response = await api.get(`/admin/customers/${selectedCustomer?.customerId}/orders`);
                if (response.data.success) {
                    // Filter orders:
                    // 1. Must have balance > 0
                    // 2. Status must NOT be CANCELLED or DELIVERED (if delivered with balance 0, it's already paid)
                    // 3. Status should be PENDING, IN_PROGRESS, or READY
                    const validStatuses = ["PENDING", "IN_PROGRESS", "READY"];
                    const ordersWithBalance = response.data.data.filter(
                        (order: Order) =>
                            Number(order.balance) > 0 &&
                            validStatuses.includes(order.status)
                    );
                    setOrders(ordersWithBalance);

                    // Log for debugging
                    console.log(`Found ${ordersWithBalance.length} orders with balance for customer`);
                }
            } else {
                // Fetch laybys for this customer
                const response = await api.get(`/admin/customers/${selectedCustomer?.customerId}/profile`);
                if (response.data.success) {
                    // Filter laybys:
                    // 1. Must have balance > 0
                    // 2. Status must be ACTIVE
                    const laybysWithBalance = response.data.data.laybys.filter(
                        (layby: Layby) =>
                            Number(layby.balance) > 0 &&
                            layby.status === "ACTIVE"
                    );
                    setLaybys(laybysWithBalance);
                }
            }
            setSelectedItem(null);
            setPaymentAmount(0);
        } catch (err: any) {
            console.error("Load items error:", err);
            setError(err.response?.data?.message || "Unable to load items.");
        } finally {
            setLoading(false);
        }
    };

    // Filter customers based on search
    const filteredCustomers = useMemo(() => {
        if (!searchTerm.trim()) return [];
        const keyword = searchTerm.toLowerCase();
        return customers.filter(customer =>
            `${customer.firstName} ${customer.lastName}`.toLowerCase().includes(keyword) ||
            customer.phone.includes(keyword) ||
            customer.email?.toLowerCase().includes(keyword)
        ).slice(0, 10);
    }, [customers, searchTerm]);

    const selectCustomer = (customer: Customer) => {
        setSelectedCustomer(customer);
        setSearchTerm(`${customer.firstName} ${customer.lastName} - ${customer.phone}`);
        setShowResults(false);
        setError("");
    };

    const clearCustomer = () => {
        setSelectedCustomer(null);
        setSearchTerm("");
        setShowResults(false);
        setOrders([]);
        setLaybys([]);
        setSelectedItem(null);
        setPaymentAmount(0);
    };

    const handleSelectItem = (item: Order | Layby) => {
        setSelectedItem(item);
        const balance = "balance" in item ? Number(item.balance) : Number((item as Order).balance);
        setPaymentAmount(balance);
    };

    const notifyError = (message: string) => toast.show(message, "error");

    const handlePayment = async () => {
        setError("");

        if (!user) {
            notifyError("You are not logged in.");
            return;
        }

        if (!selectedCustomer) {
            notifyError("Please select a customer.");
            return;
        }

        if (!selectedItem) {
            notifyError("Please select an item to pay for.");
            return;
        }

        if (paymentAmount <= 0) {
            notifyError("Payment amount must be greater than zero.");
            return;
        }

        const balance = "balance" in selectedItem ? Number(selectedItem.balance) : Number((selectedItem as Order).balance);
        if (paymentAmount > balance) {
            notifyError(`Payment amount (${paymentAmount}) exceeds balance (${balance}).`);
            return;
        }

        if (!paymentMethod) {
            notifyError("Please select a payment method.");
            return;
        }

        setSubmitting(true);

        try {
            let endpoint = "";
            const paymentData: any = {
                amount: paymentAmount,
                paymentMethod: paymentMethod,
                reference: reference || null,
                notes: notes || null,
                userId: user.userId
            };

            if (paymentType === "ORDER") {
                endpoint = `/admin/orders/${(selectedItem as Order).orderId}/payment`;
                paymentData.orderId = (selectedItem as Order).orderId;
            } else {
                endpoint = `/admin/laybys/${(selectedItem as Layby).laybyId}/payment`;
                paymentData.laybyId = (selectedItem as Layby).laybyId;
            }

            const response = await api.post(endpoint, paymentData);

            if (response.data.success) {
                toast.show(`${paymentType} payment processed successfully!`);
                await loadCustomerItems();
                setSelectedItem(null);
                setPaymentAmount(0);
                setReference("");
                setNotes("");
            } else {
                setError(response.data.message || "Payment failed.");
            }
        } catch (err: any) {
            console.error("Payment error:", err);
            setError(err.response?.data?.message || "Unable to process payment.");
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (amount: any): string => {
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        if (isNaN(numAmount) || numAmount === null || numAmount === undefined) {
            return 'M0.00';
        }
        return `M${numAmount.toFixed(2)}`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const goBack = () => {
        navigate("/cashier");
    };

    const selectedStyle = (isSelected: boolean): React.CSSProperties =>
        isSelected ? { borderColor: "#2563eb", boxShadow: "0 0 0 3px rgba(37, 99, 235, 0.15)" } : {};

    return (
        <>
            <ManagerPageHeader
                title="Process Payment"
                subtitle="Record a payment against a customer order or layby."
                actions={
                    <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={goBack}>
                        <ArrowLeft size={16} />
                        Dashboard
                    </button>
                }
            />

            {/* Customer Selection */}
            <div className="m-card">
                <h3 className="m-card-header">Customer & Payment Type</h3>
                <div className="m-form-grid">
                    <div className="m-field">
                        <label htmlFor="customerSearch">Customer *</label>
                        <div className="m-search" style={{ background: "#ffffff", gap: "0.5rem" }}>
                            <Search size={16} />
                            <input
                                id="customerSearch"
                                ref={searchInputRef}
                                type="text"
                                placeholder="Search by name, phone, or email..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setShowResults(true);
                                    if (!e.target.value) {
                                        clearCustomer();
                                    }
                                }}
                                onFocus={() => setShowResults(true)}
                                onBlur={() => {
                                    setTimeout(() => setShowResults(false), 200);
                                }}
                            />
                            {selectedCustomer && (
                                <button
                                    type="button"
                                    className="m-icon-btn"
                                    onClick={clearCustomer}
                                    aria-label="Clear customer"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                        {showResults && searchTerm && filteredCustomers.length > 0 && (
                            <div className="m-card" style={{ padding: "0.5rem", marginTop: "0.35rem" }}>
                                {filteredCustomers.map(customer => (
                                    <button
                                        key={customer.customerId}
                                        type="button"
                                        style={{ display: "block", width: "100%", textAlign: "left", padding: "0.5rem", background: "transparent", border: "none", cursor: "pointer", borderRadius: "8px" }}
                                        className="m-user-cell"
                                        onMouseDown={() => selectCustomer(customer)}
                                    >
                                        <span className="m-avatar">
                                            {(customer.firstName.charAt(0) + customer.lastName.charAt(0)).toUpperCase()}
                                        </span>
                                        <span>
                                            <span className="m-user-cell-name">{customer.firstName} {customer.lastName}</span>
                                            <span className="m-cell-muted"> {customer.phone}</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                        {showResults && searchTerm && filteredCustomers.length === 0 && (
                            <div className="m-card" style={{ padding: "0.75rem", marginTop: "0.35rem" }}>
                                <p className="m-cell-muted">No customers found.</p>
                            </div>
                        )}
                        {selectedCustomer && (
                            <div className="m-detail-rows">
                                <div className="m-detail-row"><span>Customer</span><span>{selectedCustomer.firstName} {selectedCustomer.lastName}</span></div>
                                <div className="m-detail-row"><span>Phone</span><span>{selectedCustomer.phone}</span></div>
                                {selectedCustomer.email && (
                                    <div className="m-detail-row"><span>Email</span><span>{selectedCustomer.email}</span></div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="m-field">
                        <label htmlFor="paymentType">Paying For *</label>
                        <select
                            id="paymentType"
                            className="m-select-input"
                            value={paymentType}
                            onChange={(e) => {
                                setPaymentType(e.target.value as PaymentType);
                                setSelectedItem(null);
                                setPaymentAmount(0);
                                if (selectedCustomer) {
                                    loadCustomerItems();
                                }
                            }}
                        >
                            <option value="ORDER">Order</option>
                            <option value="LAYBY">Layby</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Items List */}
            {selectedCustomer && (
                <div className="m-card">
                    <h3 className="m-card-header">
                        {paymentType === "ORDER" ? "Orders" : "Laybys"} with Balance
                    </h3>

                    {loading ? (
                        <div className="m-loading">
                            <span className="m-spinner" />
                            <p>Loading {paymentType === "ORDER" ? "orders" : "laybys"}...</p>
                        </div>
                    ) : (
                        <div style={{ display: "grid", gap: "0.75rem" }}>
                            {paymentType === "ORDER" ? (
                                orders.length === 0 ? (
                                    <div className="m-empty-state">
                                        <Receipt size={32} />
                                        <p>No orders with balance found for this customer.</p>
                                        <p className="m-cell-muted">Orders must have balance &gt; 0 and be in PENDING, IN_PROGRESS, or READY status.</p>
                                    </div>
                                ) : (
                                    orders.map(order => (
                                        <button
                                            key={order.orderId}
                                            type="button"
                                            className="m-card"
                                            style={{ textAlign: "left", cursor: "pointer", ...selectedStyle((selectedItem as Order | null)?.orderId === order.orderId) }}
                                            onClick={() => handleSelectItem(order)}
                                        >
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                                                <strong className="m-user-cell-name">{order.orderNumber}</strong>
                                                <ManagerStatusBadge status={order.status} />
                                            </div>
                                            <div className="m-detail-rows">
                                                <div className="m-detail-row"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
                                                <div className="m-detail-row"><span>Deposit</span><span>{formatCurrency(order.deposit)}</span></div>
                                                <div className="m-detail-row"><span>Balance</span><span>{formatCurrency(order.balance)}</span></div>
                                            </div>
                                            <div className="m-cell-muted" style={{ marginTop: "0.5rem" }}>{formatDate(order.createdAt)}</div>
                                        </button>
                                    ))
                                )
                            ) : (
                                laybys.length === 0 ? (
                                    <div className="m-empty-state">
                                        <Wallet size={32} />
                                        <p>No active laybys with balance found for this customer.</p>
                                        <p className="m-cell-muted">Laybys must have balance &gt; 0 and be in ACTIVE status.</p>
                                    </div>
                                ) : (
                                    laybys.map(layby => (
                                        <button
                                            key={layby.laybyId}
                                            type="button"
                                            className="m-card"
                                            style={{ textAlign: "left", cursor: "pointer", ...selectedStyle((selectedItem as Layby | null)?.laybyId === layby.laybyId) }}
                                            onClick={() => handleSelectItem(layby)}
                                        >
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                                                <strong className="m-user-cell-name">{layby.laybyNumber}</strong>
                                                <ManagerStatusBadge status={layby.status} />
                                            </div>
                                            <div className="m-detail-rows">
                                                <div className="m-detail-row"><span>Total</span><span>{formatCurrency(layby.totalAmount)}</span></div>
                                                <div className="m-detail-row"><span>Deposit</span><span>{formatCurrency(layby.deposit)}</span></div>
                                                <div className="m-detail-row"><span>Balance</span><span>{formatCurrency(layby.balance)}</span></div>
                                            </div>
                                            <div className="m-cell-muted" style={{ marginTop: "0.5rem" }}>Expires: {formatDate(layby.expiryDate)}</div>
                                        </button>
                                    ))
                                )
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Payment Details */}
            <div className="m-card">
                <h3 className="m-card-header">Payment Details</h3>

                {selectedItem ? (
                <>
                    <div className="m-detail-rows">
                        <div className="m-detail-row">
                            <span>Item</span>
                            <span>
                                {paymentType === "ORDER"
                                    ? (selectedItem as Order).orderNumber
                                    : (selectedItem as Layby).laybyNumber}
                            </span>
                        </div>
                        <div className="m-detail-row">
                            <span>Total Amount</span>
                            <span>
                                {paymentType === "ORDER"
                                    ? formatCurrency((selectedItem as Order).total)
                                    : formatCurrency((selectedItem as Layby).totalAmount)}
                            </span>
                        </div>
                        <div className="m-detail-row">
                            <span>Balance</span>
                            <span>
                                {paymentType === "ORDER"
                                    ? formatCurrency((selectedItem as Order).balance)
                                    : formatCurrency((selectedItem as Layby).balance)}
                            </span>
                        </div>
                    </div>

                    <div className="m-form-grid" style={{ marginTop: "1rem" }}>
                        <div className="m-field">
                            <label htmlFor="paymentAmount">Payment Amount *</label>
                            <input
                                id="paymentAmount"
                                className="m-input"
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                                placeholder="Enter amount"
                            />
                        </div>

                        <div className="m-field">
                            <label htmlFor="paymentMethod">Payment Method *</label>
                            <select
                                id="paymentMethod"
                                className="m-select-input"
                                value={paymentMethod}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                            >
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card</option>
                                <option value="MOBILE_MONEY">Mobile Money</option>
                                <option value="BANK_TRANSFER">Bank Transfer</option>
                            </select>
                        </div>
                    </div>

                    <div className="m-form-grid" style={{ marginTop: "1rem" }}>
                        <div className="m-field">
                            <label htmlFor="reference">Reference (Optional)</label>
                            <input
                                id="reference"
                                className="m-input"
                                type="text"
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                placeholder="Reference number"
                            />
                        </div>

                        <div className="m-field">
                            <label htmlFor="notes">Notes (Optional)</label>
                            <input
                                id="notes"
                                className="m-input"
                                type="text"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Payment notes"
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="m-note" style={{ marginTop: "1rem", color: "#dc2626" }}>{error}</p>
                    )}
                </>
                ) : (
                    <p className="m-note">Select an order or layby above to process a payment.</p>
                )}

                <button
                    type="button"
                    className="m-btn m-btn--primary"
                    style={{ marginTop: "1rem", width: "100%" }}
                    onClick={handlePayment}
                    disabled={submitting || !selectedItem || paymentAmount <= 0}
                >
                    <CircleCheck size={16} />
                    {submitting ? "Processing..." : "Process Payment"}
                </button>
            </div>
        </>
    );
}