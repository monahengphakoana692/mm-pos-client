import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./css/PaymentPage.css";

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

    const [message, setMessage] = useState("");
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

    const handlePayment = async () => {
        setMessage("");
        setError("");

        if (!user) {
            setError("You are not logged in.");
            return;
        }

        if (!selectedCustomer) {
            setError("Please select a customer.");
            return;
        }

        if (!selectedItem) {
            setError("Please select an item to pay for.");
            return;
        }

        if (paymentAmount <= 0) {
            setError("Payment amount must be greater than zero.");
            return;
        }

        const balance = "balance" in selectedItem ? Number(selectedItem.balance) : Number((selectedItem as Order).balance);
        if (paymentAmount > balance) {
            setError(`Payment amount (${paymentAmount}) exceeds balance (${balance}).`);
            return;
        }

        if (!paymentMethod) {
            setError("Please select a payment method.");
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
                setMessage(`${paymentType} payment processed successfully!`);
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
            case 'ACTIVE':
                return 'status-badge active';
            case 'COMPLETED':
                return 'status-badge completed';
            case 'EXPIRED':
                return 'status-badge expired';
            default:
                return 'status-badge';
        }
    };

    const goBack = () => {
        navigate("/cashier");
    };

    return (
        <div className="payment-page">
            <div className="payment-container">
                <div className="payment-header">
                    <div className="header-left">
                        <button className="back-btn" onClick={goBack}>
                            ← Back
                        </button>
                        <h2>Process Payment</h2>
                    </div>
                </div>

                {message && <div className="success-message">{message}</div>}
                {error && <div className="error-message">{error}</div>}

                {/* Customer Selection with Search */}
                <div className="payment-form">
                    <div className="form-row">
                        <div className="form-group customer-search-group">
                            <label>Customer *</label>
                            <div className="search-wrapper">
                                <input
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
                                    className="customer-search-input"
                                />
                                {selectedCustomer && (
                                    <button 
                                        className="clear-customer-btn"
                                        onClick={clearCustomer}
                                        type="button"
                                    >
                                        ✕
                                    </button>
                                )}
                                {showResults && searchTerm && filteredCustomers.length > 0 && (
                                    <div className="search-results">
                                        {filteredCustomers.map(customer => (
                                            <div
                                                key={customer.customerId}
                                                className="search-item"
                                                onMouseDown={() => selectCustomer(customer)}
                                            >
                                                <strong>{customer.firstName} {customer.lastName}</strong>
                                                <br />
                                                <span className="customer-phone">📞 {customer.phone}</span>
                                                {customer.email && (
                                                    <span className="customer-email">✉️ {customer.email}</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {showResults && searchTerm && filteredCustomers.length === 0 && (
                                    <div className="search-results no-results">
                                        <p>No customers found.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Paying For *</label>
                            <select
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

                    {/* Selected Customer Info */}
                    {selectedCustomer && (
                        <div className="selected-customer-info">
                            <span className="customer-name">
                                {selectedCustomer.firstName} {selectedCustomer.lastName}
                            </span>
                            <span className="customer-phone">📞 {selectedCustomer.phone}</span>
                            {selectedCustomer.email && (
                                <span className="customer-email">✉️ {selectedCustomer.email}</span>
                            )}
                        </div>
                    )}
                </div>

                {/* Items List */}
                {selectedCustomer && (
                    <div className="items-section">
                        <h3>
                            {paymentType === "ORDER" ? "Orders" : "Laybys"} with Balance
                        </h3>

                        {loading ? (
                            <div className="loading-state">
                                <p>Loading {paymentType === "ORDER" ? "orders" : "laybys"}...</p>
                            </div>
                        ) : (
                            <div className="items-list">
                                {paymentType === "ORDER" ? (
                                    orders.length === 0 ? (
                                        <p className="empty-state">
                                            No orders with balance 9 found for this customer.
                                            <br />
                                            <small>Orders must have balance &gt; 0 and be in PENDING, IN_PROGRESS, or READY status.</small>
                                        </p>
                                    ) : (
                                        orders.map(order => (
                                            <div
                                                key={order.orderId}
                                                className={`item-card ${selectedItem?.orderId === order.orderId ? 'selected' : ''}`}
                                                onClick={() => handleSelectItem(order)}
                                            >
                                                <div className="item-header">
                                                    <strong>{order.orderNumber}</strong>
                                                    <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                                <div className="item-details">
                                                    <span>Total: {formatCurrency(order.total)}</span>
                                                    <span>Deposit: {formatCurrency(order.deposit)}</span>
                                                    <span className="balance">Balance: {formatCurrency(order.balance)}</span>
                                                </div>
                                                <div className="item-date">
                                                    {formatDate(order.createdAt)}
                                                </div>
                                            </div>
                                        ))
                                    )
                                ) : (
                                    laybys.length === 0 ? (
                                        <p className="empty-state">
                                            No active laybys with balance found for this customer.
                                            <br />
                                            <small>Laybys must have balance &gt; 0 and be in ACTIVE status.</small>
                                        </p>
                                    ) : (
                                        laybys.map(layby => (
                                            <div
                                                key={layby.laybyId}
                                                className={`item-card ${selectedItem?.laybyId === layby.laybyId ? 'selected' : ''}`}
                                                onClick={() => handleSelectItem(layby)}
                                            >
                                                <div className="item-header">
                                                    <strong>{layby.laybyNumber}</strong>
                                                    <span className={`status-badge ${getStatusBadgeClass(layby.status)}`}>
                                                        {layby.status}
                                                    </span>
                                                </div>
                                                <div className="item-details">
                                                    <span>Total: {formatCurrency(layby.totalAmount)}</span>
                                                    <span>Deposit: {formatCurrency(layby.deposit)}</span>
                                                    <span className="balance">Balance: {formatCurrency(layby.balance)}</span>
                                                </div>
                                                <div className="item-date">
                                                    Expires: {formatDate(layby.expiryDate)}
                                                </div>
                                            </div>
                                        ))
                                    )
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Payment Details */}
                {selectedItem && (
                    <div className="payment-details">
                        <h3>Payment Details</h3>
                        
                        <div className="payment-info">
                            <div className="info-row">
                                <span className="label">Item:</span>
                                <span className="value">
                                    {paymentType === "ORDER" 
                                        ? (selectedItem as Order).orderNumber 
                                        : (selectedItem as Layby).laybyNumber}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="label">Total Amount:</span>
                                <span className="value">
                                    {paymentType === "ORDER" 
                                        ? formatCurrency((selectedItem as Order).total)
                                        : formatCurrency((selectedItem as Layby).totalAmount)}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="label">Balance:</span>
                                <span className="value balance-amount">
                                    {paymentType === "ORDER" 
                                        ? formatCurrency((selectedItem as Order).balance)
                                        : formatCurrency((selectedItem as Layby).balance)}
                                </span>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Payment Amount *</label>
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={paymentAmount}
                                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                                    placeholder="Enter amount"
                                />
                            </div>

                            <div className="form-group">
                                <label>Payment Method *</label>
                                <select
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

                        <div className="form-row">
                            <div className="form-group">
                                <label>Reference (Optional)</label>
                                <input
                                    type="text"
                                    value={reference}
                                    onChange={(e) => setReference(e.target.value)}
                                    placeholder="Reference number"
                                />
                            </div>

                            <div className="form-group">
                                <label>Notes (Optional)</label>
                                <input
                                    type="text"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Payment notes"
                                />
                            </div>
                        </div>

                        <button
                            className="process-btn"
                            onClick={handlePayment}
                            disabled={submitting || !selectedItem || paymentAmount <= 0}
                        >
                            {submitting ? "Processing..." : "Process Payment"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}